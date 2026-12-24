#!/usr/bin/env python3
"""explorer.py - Vault Explorer: a searchable database of your vault, in your browser.

Indexes every note into SQLite (full-text search, tags, properties, links),
then serves a local web interface: dashboard, search, a sortable table view
of note properties, a link graph, vault health checks, quick capture to
today's daily note, and a cheat sheet of the vault's Claude commands.

Runs on your machine only (127.0.0.1). Standard library only.

Usage (from the vault folder):
    python3 _system/scripts/explorer.py               # opens http://127.0.0.1:8765
    python3 _system/scripts/explorer.py --vault ~/CultBrain --port 9000
    python3 _system/scripts/explorer.py --db vault.db  # also save the database to a file
"""

from __future__ import annotations

import argparse
import csv
import datetime as dt
import io
import json
import os
import re
import sqlite3
import sys
import threading
import webbrowser
from collections import Counter
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
from urllib.parse import parse_qs, quote, urlparse

sys.dont_write_bytecode = True  # keep __pycache__ out of the vault
sys.path.insert(0, str(Path(__file__).resolve().parent))
import vault as vaultlib  # noqa: E402  (vault.py sits next to this file)

UI_FILE = Path(__file__).resolve().parent / "explorer.html"
AGENT_DIR = "_agent"
SCHEMA = """
CREATE TABLE notes (
  id INTEGER PRIMARY KEY, rel TEXT UNIQUE, name TEXT, folder TEXT, date TEXT,
  mtime REAL, words INTEGER, is_daily INTEGER, is_agent INTEGER, body TEXT);
CREATE TABLE tags (note_id INTEGER, tag TEXT);
CREATE TABLE props (note_id INTEGER, key TEXT, value TEXT);
CREATE TABLE aliases (note_id INTEGER, alias TEXT);
CREATE TABLE links (src INTEGER, dst INTEGER);
CREATE TABLE unresolved (src INTEGER, target TEXT);
CREATE VIRTUAL TABLE fts USING fts5(name, body, content='notes', content_rowid='id',
  tokenize='porter unicode61');
CREATE INDEX tags_tag ON tags(tag);
CREATE INDEX props_key ON props(key);
CREATE INDEX links_src ON links(src);
CREATE INDEX links_dst ON links(dst);
"""


def top_folder(rel: str) -> str:
    return rel.split("/")[0] if "/" in rel else "(root)"


class Index:
    """The vault as a SQLite database, rebuilt from disk on demand."""

    def __init__(self, root: Path, db_path: str | None):
        self.root = root
        self.db_path = db_path
        self.lock = threading.Lock()
        self.db: sqlite3.Connection | None = None
        self.built_at = ""
        self.build()

    def build(self) -> None:
        v = vaultlib.Vault(self.root, include_agent=True)
        notes = [n for n in v.notes if not n.rel.startswith("_system/")
                 and n.path.name not in vaultlib.EXCLUDED_FILES]
        db = sqlite3.connect(":memory:", check_same_thread=False)
        db.row_factory = sqlite3.Row
        db.executescript(SCHEMA)
        ids: dict[str, int] = {}
        for i, n in enumerate(notes, start=1):
            ids[n.rel] = i
            db.execute("INSERT INTO notes VALUES (?,?,?,?,?,?,?,?,?,?)", (
                i, n.rel, n.name, top_folder(n.rel), n.date.isoformat(), n.path.stat().st_mtime,
                len(n.body.split()), int(n.is_daily), int(n.rel.startswith(AGENT_DIR + "/")), n.body))
            db.executemany("INSERT INTO tags VALUES (?,?)", [(i, t) for t in n.tags])
            db.executemany("INSERT INTO aliases VALUES (?,?)", [(i, a) for a in n.aliases])
            for key, value in n.props.items():
                if key in ("tags", "tag", "aliases", "alias"):
                    continue
                text = ", ".join(value) if isinstance(value, list) else value
                db.execute("INSERT INTO props VALUES (?,?,?)", (i, key, text))
        for src, dsts in v.out.items():
            if src in ids:
                db.executemany("INSERT INTO links VALUES (?,?)",
                               [(ids[src], ids[d]) for d in dsts if d in ids])
        for target, srcs in v.unresolved.items():
            db.executemany("INSERT INTO unresolved VALUES (?,?)",
                           [(ids[s], target) for s in srcs if s in ids])
        db.execute("INSERT INTO fts(fts) VALUES ('rebuild')")
        db.commit()
        if self.db_path:
            disk = sqlite3.connect(self.db_path)
            db.backup(disk)
            disk.close()
        with self.lock:
            old, self.db = self.db, db
            self.built_at = dt.datetime.now().strftime("%H:%M:%S")
        if old:
            old.close()

    def q(self, sql: str, args: tuple = ()) -> list[dict]:
        with self.lock:
            return [dict(r) for r in self.db.execute(sql, args).fetchall()]


def fts_query(text: str) -> str:
    """Turn what a person types into a safe FTS5 query: every word must match, last one as a prefix."""
    words = re.findall(r"[\w'-]+", text)
    if not words:
        return ""
    parts = ['"' + w.replace('"', "") + '"' for w in words]
    parts[-1] += "*"
    return " ".join(parts)


def daily_settings(root: Path) -> tuple[str, str, str]:
    """Daily-note folder, filename format and template from Obsidian's settings, with the kit's defaults."""
    try:
        cfg = json.loads((root / ".obsidian" / "daily-notes.json").read_text())
    except (OSError, ValueError):
        cfg = {}
    return (cfg.get("folder") or "Daily", cfg.get("format") or "YYYY-MM-DD",
            cfg.get("template") or "_system/templates/Daily Note")


def moment_format(spec: str, day: dt.date) -> str:
    """Format a date with the Moment.js tokens Obsidian uses (YYYY, MM, Do, dddd, [literal] …)."""
    suffix = "th" if 10 <= day.day % 100 <= 20 else {1: "st", 2: "nd", 3: "rd"}.get(day.day % 10, "th")
    tokens = {"dddd": day.strftime("%A"), "ddd": day.strftime("%a"), "MMMM": day.strftime("%B"),
              "MMM": day.strftime("%b"), "YYYY": day.strftime("%Y"), "YY": day.strftime("%y"),
              "MM": day.strftime("%m"), "M": str(day.month), "Do": f"{day.day}{suffix}",
              "DD": day.strftime("%d"), "D": str(day.day)}
    # one pass, so "D" never rewrites the D in "December"; [text] is copied as-is
    token_re = re.compile(r"\[([^\]]*)\]|" + "|".join(sorted(tokens, key=len, reverse=True)))
    return token_re.sub(lambda t: t.group(1) if t.group(1) is not None else tokens[t.group(0)], spec)


def render_template(text: str, today: dt.date, title: str | None = None) -> str:
    text = re.sub(r"\{\{date(?::([^}]*))?\}\}", lambda m: moment_format(m.group(1) or "YYYY-MM-DD", today), text)
    return text.replace("{{title}}", title or today.isoformat())


class Api:
    def __init__(self, index: Index, read_only: bool = False):
        self.ix = index
        self.root = index.root
        self.read_only = read_only

    # -- reads ---------------------------------------------------------
    def overview(self, _p) -> dict:
        q = self.ix.q
        today = dt.date.today()
        months = [(today.replace(day=1) - dt.timedelta(days=31 * k)).strftime("%Y-%m") for k in range(11, -1, -1)]
        per_month = {r["m"]: r["c"] for r in q(
            "SELECT substr(date,1,7) m, count(*) c FROM notes WHERE is_agent=0 GROUP BY m")}
        days = {r["date"] for r in q("SELECT date FROM notes WHERE is_daily=1")}
        streak, d = 0, today
        if d.isoformat() not in days:
            d -= dt.timedelta(days=1)  # today's note not written yet doesn't break the streak
        while d.isoformat() in days:
            streak, d = streak + 1, d - dt.timedelta(days=1)
        return {
            "vault": self.root.name, "built_at": self.ix.built_at, "read_only": self.read_only,
            "counts": q("""SELECT count(*) notes, sum(is_daily) daily, sum(is_agent) agent,
                           coalesce(sum(words),0) words FROM notes""")[0]
            | q("SELECT count(*) links FROM links")[0]
            | q("SELECT count(DISTINCT target) unresolved FROM unresolved")[0],
            "streak": streak,
            "has_today": today.isoformat() in days,
            "folders": q("SELECT folder, count(*) c FROM notes GROUP BY folder ORDER BY c DESC"),
            "tags": q("SELECT tag, count(*) c FROM tags GROUP BY tag ORDER BY c DESC LIMIT 30"),
            "recent": q("SELECT rel, name, folder, date, words FROM notes ORDER BY mtime DESC LIMIT 12"),
            "hubs": q("""SELECT n.rel, n.name, n.folder,
                           (SELECT count(*) FROM links WHERE dst=n.id) inc,
                           (SELECT count(*) FROM links WHERE src=n.id) outc
                         FROM notes n WHERE n.is_daily=0 ORDER BY inc+outc DESC LIMIT 10"""),
            "months": [{"m": m, "c": per_month.get(m, 0)} for m in months],
            "props": q("SELECT key, count(*) c FROM props GROUP BY key ORDER BY c DESC LIMIT 20"),
        }

    def search(self, p) -> dict:
        text, folder, tag = p.get("q", ""), p.get("folder", ""), p.get("tag", "")
        limit = min(int(p.get("limit", 50) or 50), 500)
        where, args = ["1=1"], []
        if folder:
            where.append("n.folder = ?")
            args.append(folder)
        if tag:
            where.append("n.id IN (SELECT note_id FROM tags WHERE tag = ? OR tag LIKE ?)")
            args += [tag.lower(), tag.lower() + "/%"]
        match = fts_query(text)
        if match:
            sql = f"""SELECT n.rel, n.name, n.folder, n.date, n.words,
                        snippet(fts, 1, char(1), char(2), ' … ', 18) snip
                      FROM fts JOIN notes n ON n.id = fts.rowid
                      WHERE fts MATCH ? AND {' AND '.join(where)}
                      ORDER BY bm25(fts, 8.0, 1.0) LIMIT ?"""
            rows = self.ix.q(sql, (match, *args, limit))
            for r in rows:  # escape the note text, then turn the match markers into <mark>
                r["snip"] = html_escape(r["snip"]).replace("\x01", "<mark>").replace("\x02", "</mark>")
        else:
            sql = f"""SELECT n.rel, n.name, n.folder, n.date, n.words, substr(n.body,1,160) snip
                      FROM notes n WHERE {' AND '.join(where)} ORDER BY n.date DESC LIMIT ?"""
            rows = self.ix.q(sql, (*args, limit))
            for r in rows:
                r["snip"] = html_escape(r["snip"])
        return {"results": rows, "query": text}

    def note(self, p) -> dict:
        rows = self.ix.q("SELECT * FROM notes WHERE rel = ?", (p.get("rel", ""),))
        if not rows:
            raise LookupError("No such note")
        n = rows[0]
        nid = n["id"]
        backlinks = self.ix.q("""SELECT s.rel, s.name, s.folder, s.date, s.body FROM links l
                                 JOIN notes s ON s.id = l.src WHERE l.dst = ? ORDER BY s.date DESC""", (nid,))
        names = [n["name"], n["rel"][:-3]] + [a["alias"] for a in self.ix.q(
            "SELECT alias FROM aliases WHERE note_id = ?", (nid,))]
        pat = re.compile(r"\[\[(?:" + "|".join(re.escape(x) for x in names) + r")([#^|][^\]]*)?\]\]", re.I)
        for b in backlinks:
            b["lines"] = [ln.strip()[:240] for ln in b.pop("body").splitlines() if pat.search(ln)][:3]
        return {
            "rel": n["rel"], "name": n["name"], "folder": n["folder"], "date": n["date"],
            "words": n["words"], "is_agent": bool(n["is_agent"]), "body": n["body"],
            "tags": [r["tag"] for r in self.ix.q("SELECT tag FROM tags WHERE note_id=? ORDER BY tag", (nid,))],
            "props": self.ix.q("SELECT key, value FROM props WHERE note_id=?", (nid,)),
            "aliases": names[2:],
            "outgoing": self.ix.q("""SELECT d.rel, d.name, d.folder FROM links l JOIN notes d ON d.id = l.dst
                                     WHERE l.src = ? ORDER BY d.name""", (nid,)),
            "missing": [r["target"] for r in self.ix.q(
                "SELECT target FROM unresolved WHERE src = ? ORDER BY target", (nid,))],
            "backlinks": backlinks,
            "obsidian": f"obsidian://open?vault={quote(self.root.name)}&file={quote(n['rel'][:-3])}",
        }

    def resolve(self, p) -> dict:
        """Map a [[wikilink]] target to a note path (by path, name, then alias)."""
        t = p.get("t", "").strip().lower().removesuffix(".md")
        rows = (self.ix.q("SELECT rel FROM notes WHERE lower(substr(rel,1,length(rel)-3)) = ?", (t,))
                or self.ix.q("SELECT rel FROM notes WHERE lower(name) = ? ORDER BY length(rel)", (t.split("/")[-1],))
                or self.ix.q("""SELECT n.rel FROM aliases a JOIN notes n ON n.id = a.note_id
                                WHERE lower(a.alias) = ?""", (t,)))
        return {"rel": rows[0]["rel"] if rows else None}

    def table(self, p) -> dict:
        folder, tag = p.get("folder", ""), p.get("tag", "")
        where, args = ["1=1"], []
        if folder:
            where.append("folder = ?")
            args.append(folder)
        if tag:
            where.append("id IN (SELECT note_id FROM tags WHERE tag = ? OR tag LIKE ?)")
            args += [tag.lower(), tag.lower() + "/%"]
        notes = self.ix.q(f"""SELECT id, rel, name, folder, date, words,
                                (SELECT count(*) FROM links WHERE dst=notes.id) backlinks
                              FROM notes WHERE {' AND '.join(where)} ORDER BY date DESC LIMIT 2000""", tuple(args))
        ids = [n["id"] for n in notes]
        props: dict[int, dict[str, str]] = {}
        key_count: Counter = Counter()
        tags: dict[int, list[str]] = {}
        for chunk in (ids[i:i + 500] for i in range(0, len(ids), 500)):
            marks = ",".join("?" * len(chunk))
            for r in self.ix.q(f"SELECT note_id, key, value FROM props WHERE note_id IN ({marks})", tuple(chunk)):
                props.setdefault(r["note_id"], {})[r["key"]] = r["value"]
                key_count[r["key"]] += 1
            for r in self.ix.q(f"SELECT note_id, tag FROM tags WHERE note_id IN ({marks})", tuple(chunk)):
                tags.setdefault(r["note_id"], []).append(r["tag"])
        builtin = {"name", "folder", "date", "words", "backlinks", "tags"}
        columns = [k for k, _ in key_count.most_common(12) if k.lower() not in builtin][:8]
        for n in notes:
            n["props"] = props.get(n["id"], {})
            n["tags"] = sorted(tags.get(n.pop("id"), []))
        return {"columns": columns, "rows": notes}

    def graph(self, p) -> dict:
        rel, depth = p.get("rel", ""), max(1, min(int(p.get("depth", 1) or 1), 3))
        cap = 160
        if rel:
            start = self.ix.q("SELECT id FROM notes WHERE rel = ?", (rel,))
            if not start:
                raise LookupError("No such note")
            seen = {start[0]["id"]: 0}
            frontier = [start[0]["id"]]
            for d in range(1, depth + 1):
                nxt = []
                for nid in frontier:
                    for r in self.ix.q("SELECT dst x FROM links WHERE src=? UNION SELECT src FROM links WHERE dst=?",
                                       (nid, nid)):
                        if r["x"] not in seen and len(seen) < cap:
                            seen[r["x"]] = d
                            nxt.append(r["x"])
                frontier = nxt
            ids = list(seen)
        else:
            ids = [r["id"] for r in self.ix.q("""SELECT n.id FROM notes n WHERE n.is_daily = 0
                     ORDER BY (SELECT count(*) FROM links WHERE src=n.id OR dst=n.id) DESC LIMIT ?""", (cap,))]
        if not ids:
            return {"nodes": [], "edges": []}
        marks = ",".join("?" * len(ids))
        nodes = self.ix.q(f"""SELECT n.id, n.rel, n.name, n.folder,
                                (SELECT count(*) FROM links WHERE src=n.id OR dst=n.id) degree
                              FROM notes n WHERE n.id IN ({marks})""", tuple(ids))
        edges = self.ix.q(f"SELECT src, dst FROM links WHERE src IN ({marks}) AND dst IN ({marks})",
                          tuple(ids) * 2)
        return {"nodes": nodes, "edges": edges, "center": rel}

    def health(self, _p) -> dict:
        q = self.ix.q
        mine = "is_agent = 0 AND is_daily = 0"
        today = dt.date.today()
        stale = []
        for r in q("""SELECT n.rel, n.name, p.value, n.mtime FROM props p JOIN notes n ON n.id = p.note_id
                      WHERE p.key = 'confidence'"""):
            age = (today - dt.date.fromtimestamp(r["mtime"])).days
            if age >= 30:
                stale.append({"rel": r["rel"], "name": r["name"], "value": r["value"], "age": age})
        return {
            "orphans": q(f"""SELECT rel, name, folder, words FROM notes WHERE {mine}
                             AND id NOT IN (SELECT dst FROM links) AND id NOT IN (SELECT src FROM links)
                             ORDER BY words DESC LIMIT 100"""),
            "unlinked_in": q(f"""SELECT rel, name, folder, words FROM notes WHERE {mine}
                                 AND id NOT IN (SELECT dst FROM links) AND id IN (SELECT src FROM links)
                                 ORDER BY words DESC LIMIT 100"""),
            "unresolved": q("""SELECT u.target, count(*) c, group_concat(n.name, ' · ') sources
                               FROM unresolved u JOIN notes n ON n.id = u.src
                               WHERE n.is_agent = 0 GROUP BY u.target ORDER BY c DESC LIMIT 100"""),
            "empty": q(f"SELECT rel, name, folder, words FROM notes WHERE {mine} AND words < 15 ORDER BY words LIMIT 100"),
            "duplicates": q("""SELECT lower(name) name, group_concat(rel, ' · ') rels, count(*) c FROM notes
                               GROUP BY lower(name) HAVING c > 1 ORDER BY c DESC LIMIT 50"""),
            "stale_confidence": sorted(stale, key=lambda s: -s["age"]),
        }

    def timeline(self, p) -> dict:
        match = fts_query(p.get("q", ""))
        if not match:
            return {"months": [], "first": None}
        rows = self.ix.q("""SELECT substr(n.date,1,7) m, count(*) c FROM fts JOIN notes n ON n.id = fts.rowid
                            WHERE fts MATCH ? AND n.is_agent = 0 GROUP BY m ORDER BY m""", (match,))
        first = self.ix.q("""SELECT n.rel, n.name, n.date FROM fts JOIN notes n ON n.id = fts.rowid
                             WHERE fts MATCH ? AND n.is_agent = 0 ORDER BY n.date LIMIT 1""", (match,))
        return {"months": rows, "first": first[0] if first else None}

    def commands(self, _p) -> dict:
        out = []
        for f in sorted((self.root / ".claude" / "commands").glob("*.md")):
            text = f.read_text(encoding="utf-8", errors="replace")
            fm = vaultlib.parse_frontmatter(vaultlib.FRONTMATTER_RE.match(text).group(1)) \
                if vaultlib.FRONTMATTER_RE.match(text) else {}
            out.append({"name": f.stem, "description": fm.get("description", ""),
                        "hint": fm.get("argument-hint", "")})
        return {"commands": out}

    def export_csv(self, _p) -> str:
        rows = self.ix.q("""SELECT n.rel, n.name, n.folder, n.date, n.words,
                              (SELECT group_concat(tag, ' ') FROM tags WHERE note_id = n.id) tags,
                              (SELECT count(*) FROM links WHERE dst = n.id) backlinks,
                              (SELECT count(*) FROM links WHERE src = n.id) outgoing
                            FROM notes n ORDER BY n.rel""")
        buf = io.StringIO()
        w = csv.DictWriter(buf, fieldnames=list(rows[0].keys()) if rows else ["rel"])
        w.writeheader()
        w.writerows(rows)
        return buf.getvalue()

    # -- writes --------------------------------------------------------
    def capture(self, body: dict) -> dict:
        """Append a line, written by the person using the explorer, to today's daily note."""
        if self.read_only:
            raise ValueError("Quick capture is off (--read-only)")
        text = " ".join(str(body.get("text", "")).split())[:4000]
        if not text:
            raise ValueError("Nothing to capture")
        today = dt.date.today()
        folder, name_format, template = daily_settings(self.root)
        title = moment_format(name_format, today)
        target = (self.root / folder / f"{title}.md").resolve()
        if self.root.resolve() not in target.parents:
            raise ValueError("Daily-note folder is outside the vault")
        target.parent.mkdir(parents=True, exist_ok=True)
        if not target.exists():
            tpl = self.root / (template if template.endswith(".md") else template + ".md")
            start = render_template(tpl.read_text(encoding="utf-8"), today, Path(title).name) if tpl.exists() \
                else f"# {today.strftime('%A, %B %-d, %Y')}\n"
            target.write_text(start.rstrip() + "\n", encoding="utf-8")
        entry = f"- {dt.datetime.now().strftime('%H:%M')} {text}"
        lines = target.read_text(encoding="utf-8").split("\n")
        target.write_text("\n".join(insert_under_log(lines, entry)).rstrip("\n") + "\n", encoding="utf-8")
        self.ix.build()
        return {"ok": True, "rel": target.relative_to(self.root.resolve()).as_posix()}

    def reindex(self, _body) -> dict:
        self.ix.build()
        return {"ok": True, "built_at": self.ix.built_at}


def insert_under_log(lines: list[str], entry: str) -> list[str]:
    """Put a captured line at the end of the note's "## Log" section, else at the end of the note."""
    start = next((i for i, ln in enumerate(lines) if re.match(r"^#{1,6}\s+log\b", ln.strip(), re.I)), None)
    if start is None:
        return lines + [entry]
    end = next((i for i in range(start + 1, len(lines)) if re.match(r"^#{1,6}\s", lines[i])), len(lines))
    last = max((i for i in range(start + 1, end) if lines[i].strip()), default=start)
    if lines[last].strip() == "-":  # the template's empty bullet
        lines[last] = entry
        return lines
    return lines[:last + 1] + [entry] + lines[last + 1:]


def html_escape(s: str) -> str:
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def make_handler(api: Api, port: int):
    gets = {"/api/overview": api.overview, "/api/search": api.search, "/api/note": api.note,
            "/api/resolve": api.resolve, "/api/table": api.table, "/api/graph": api.graph,
            "/api/health": api.health, "/api/timeline": api.timeline, "/api/commands": api.commands}
    posts = {"/api/capture": api.capture, "/api/reindex": api.reindex}
    allowed_hosts = {f"127.0.0.1:{port}", f"localhost:{port}"}

    class Handler(BaseHTTPRequestHandler):
        def log_message(self, *_):  # keep the terminal quiet
            pass

        def send(self, code: int, body: bytes, ctype: str, extra: dict | None = None) -> None:
            self.send_response(code)
            self.send_header("Content-Type", ctype)
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Cache-Control", "no-store")
            self.send_header("X-Content-Type-Options", "nosniff")
            for k, v in (extra or {}).items():
                self.send_header(k, v)
            self.end_headers()
            self.wfile.write(body)

        def json(self, code: int, data) -> None:
            self.send(code, json.dumps(data).encode(), "application/json; charset=utf-8")

        def guard(self) -> bool:
            # Only answer pages served from this machine, so other websites can't read or write the vault.
            if self.headers.get("Host") not in allowed_hosts:
                self.json(403, {"error": "Forbidden host"})
                return False
            return True

        def do_GET(self) -> None:
            if not self.guard():
                return
            url = urlparse(self.path)
            params = {k: v[0] for k, v in parse_qs(url.query).items()}
            if url.path in ("/", "/index.html"):
                self.send(200, UI_FILE.read_bytes(), "text/html; charset=utf-8",
                          {"Content-Security-Policy": "default-src 'self'; style-src 'self' 'unsafe-inline'; "
                                                      "script-src 'self' 'unsafe-inline'; img-src 'self' data:"})
            elif url.path == "/api/export.csv":
                self.send(200, api.export_csv(params).encode(), "text/csv; charset=utf-8",
                          {"Content-Disposition": 'attachment; filename="vault-notes.csv"'})
            elif url.path in gets:
                try:
                    self.json(200, gets[url.path](params))
                except LookupError as e:
                    self.json(404, {"error": str(e)})
                except (ValueError, sqlite3.Error) as e:
                    self.json(400, {"error": str(e)})
            else:
                self.json(404, {"error": "Not found"})

        def do_POST(self) -> None:
            if not self.guard():
                return
            url = urlparse(self.path)
            if url.path not in posts or self.headers.get("X-Vault-Explorer") != "1" \
                    or not self.headers.get("Content-Type", "").startswith("application/json"):
                self.json(403, {"error": "Forbidden"})
                return
            length = min(int(self.headers.get("Content-Length") or 0), 64_000)
            try:
                body = json.loads(self.rfile.read(length) or b"{}")
                self.json(200, posts[url.path](body))
            except (ValueError, OSError) as e:
                self.json(400, {"error": str(e)})

    return Handler


def main() -> None:
    p = argparse.ArgumentParser(description="Vault Explorer: search and browse your vault in a browser.")
    p.add_argument("--vault", default=os.environ.get("VAULT_PATH", "."), help="vault folder (default: current folder)")
    p.add_argument("--port", type=int, default=8765)
    p.add_argument("--db", help="also save the database to this SQLite file (open it in any SQLite tool)")
    p.add_argument("--no-browser", action="store_true", help="don't open a browser tab")
    p.add_argument("--read-only", action="store_true",
                   help="turn off quick capture, so the explorer never writes to the vault")
    a = p.parse_args()
    root = Path(a.vault).expanduser().resolve()
    if not root.is_dir():
        sys.exit(f"Vault folder not found: {root}")
    print(f"Indexing {root} …", flush=True)
    index = Index(root, a.db)
    count = index.q("SELECT count(*) c FROM notes")[0]["c"]
    try:
        server = HTTPServer(("127.0.0.1", a.port), make_handler(Api(index, a.read_only), a.port))
    except OSError:
        sys.exit(f"Port {a.port} is busy. Is the explorer already open? Try --port {a.port + 1}")
    url = f"http://127.0.0.1:{a.port}"
    print(f"Indexed {count} notes. Vault Explorer is running at {url}  (Ctrl+C to stop)", flush=True)
    if not a.no_browser:
        threading.Timer(0.5, webbrowser.open, (url,)).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopped.")


if __name__ == "__main__":
    main()
