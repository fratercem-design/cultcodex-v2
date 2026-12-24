"""Regression tests for vault.py and explorer.py. Standard library only.

    python3 -m unittest discover second-brain/tests
"""

import datetime as dt
import http.client
import json
import sys
import tempfile
import threading
import unittest
from http.server import HTTPServer
from pathlib import Path

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "vault" / "_system" / "scripts"))
import explorer  # noqa: E402
import vault  # noqa: E402


def write(root: Path, rel: str, text: str) -> None:
    p = root / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(text, encoding="utf-8")


class VaultParsing(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name)
        write(self.root, "People/Sam Rivera.md", '---\naliases: [Sam, "S. R."]\ntags:\n  - people\n  - "#host"\n---\nHi\n')
        write(self.root, "a.md", "See [[Sam]], ![[photo.png]], \\[[escaped]] and `[[code]]` and [[Missing]]. Colour #fff.\n")
        write(self.root, "CLAUDE.md", "[[Nope]]\n")
        self.v = vault.Vault(self.root)

    def tearDown(self):
        self.tmp.cleanup()

    def test_frontmatter_lists_and_quotes(self):
        n = self.v.by_rel["people/sam rivera.md"]
        self.assertEqual(n.aliases, ["Sam", "S. R."])
        self.assertEqual(n.tags, {"people", "host"})

    def test_alias_resolves_as_a_link(self):
        self.assertIn("People/Sam Rivera.md", self.v.out["a.md"])

    def test_attachments_escaped_and_code_links_are_not_unresolved(self):
        self.assertEqual(set(self.v.unresolved), {"Missing"})

    def test_agent_instructions_are_skipped(self):
        self.assertNotIn("claude.md", self.v.by_rel)


class ExplorerHelpers(unittest.TestCase):
    def test_template_date_tokens_do_not_clobber_each_other(self):
        out = explorer.render_template("# {{date:dddd, MMMM D, YYYY}} {{date}}", dt.date(2026, 12, 4))
        self.assertEqual(out, "# Friday, December 4, 2026 2026-12-04")

    def test_obsidian_date_formats(self):
        day = dt.date(2026, 12, 3)
        self.assertEqual(explorer.moment_format("DD-MM-YYYY", day), "03-12-2026")
        self.assertEqual(explorer.moment_format("YYYY/MM/[Day] Do MMM", day), "2026/12/Day 3rd Dec")

    def test_capture_uses_configured_daily_note_name(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            write(root, ".obsidian/daily-notes.json", json.dumps({"folder": "Journal", "format": "DD.MM.YYYY"}))
            name = dt.date.today().strftime("%d.%m.%Y")
            write(root, f"Journal/{name}.md", "# today\n")
            rel = explorer.Api(explorer.Index(root, None)).capture({"text": "hi"})["rel"]
            self.assertEqual(rel, f"Journal/{name}.md")
            self.assertEqual(len(list((root / "Journal").iterdir())), 1)

    def test_capture_goes_under_log_and_replaces_empty_bullet(self):
        lines = ["# Day", "## Log", "- ", "", "## Thinking", "x"]
        lines = explorer.insert_under_log(lines, "- 09:00 one")
        lines = explorer.insert_under_log(lines, "- 09:05 two")
        self.assertEqual(lines, ["# Day", "## Log", "- 09:00 one", "- 09:05 two", "", "## Thinking", "x"])

    def test_capture_without_log_heading_appends(self):
        self.assertEqual(explorer.insert_under_log(["# Day", "text"], "- x"), ["# Day", "text", "- x"])

    def test_fts_query_is_safe(self):
        self.assertEqual(explorer.fts_query('he said "OR NEAR('), '"he" "said" "OR" "NEAR"*')
        self.assertEqual(explorer.fts_query("  ***  "), "")


class ExplorerServer(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.TemporaryDirectory()
        root = Path(cls.tmp.name)
        write(root, "Ideas/xss.md", "<img src=x onerror=alert(1)> burnout\n")
        write(root, "Ideas/Growth.md", "Growth links [[xss]]\n")
        write(root, "_system/templates/Daily Note.md", "# {{date:YYYY-MM-DD}}\n\n## Log\n- \n")
        write(root, "CLAUDE.md", "rules\n")
        cls.api = explorer.Api(explorer.Index(root, None))
        cls.root = root
        cls.server = HTTPServer(("127.0.0.1", 0), explorer.make_handler(cls.api, 0))
        cls.port = cls.server.server_address[1]
        cls.server.RequestHandlerClass = explorer.make_handler(cls.api, cls.port)
        threading.Thread(target=cls.server.serve_forever, daemon=True).start()

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.tmp.cleanup()

    def request(self, method, path, body=None, headers=None):
        c = http.client.HTTPConnection("127.0.0.1", self.port)
        h = {"Host": f"127.0.0.1:{self.port}"} | (headers or {})
        c.request(method, path, body=body, headers=h)
        r = c.getresponse()
        return r.status, r.read().decode()

    def test_agent_instruction_files_are_not_indexed(self):
        names = [r["name"] for r in self.api.search({"limit": 100})["results"]]
        self.assertNotIn("CLAUDE", names)

    def test_search_snippets_escape_note_html(self):
        snip = self.api.search({"q": "burnout"})["results"][0]["snip"]
        self.assertNotIn("<img", snip)
        self.assertIn("<mark>burnout</mark>", snip)

    def test_backlinks(self):
        self.assertEqual([b["name"] for b in self.api.note({"rel": "Ideas/xss.md"})["backlinks"]], ["Growth"])

    def test_foreign_host_is_refused(self):
        self.assertEqual(self.request("GET", "/api/overview", headers={"Host": "evil.example"})[0], 403)

    def test_capture_needs_custom_header_and_json(self):
        body = json.dumps({"text": "hello"})
        self.assertEqual(self.request("POST", "/api/capture", body, {"Content-Type": "application/json"})[0], 403)
        self.assertEqual(self.request("POST", "/api/capture", body,
                                      {"Content-Type": "text/plain", "X-Vault-Explorer": "1"})[0], 403)
        status, _ = self.request("POST", "/api/capture", body,
                                 {"Content-Type": "application/json", "X-Vault-Explorer": "1"})
        self.assertEqual(status, 200)
        today = self.root / "Daily" / f"{dt.date.today().isoformat()}.md"
        self.assertRegex(today.read_text(), r"## Log\n- \d\d:\d\d hello\n")

    def test_read_only_refuses_capture(self):
        with self.assertRaises(ValueError):
            explorer.Api(self.api.ix, read_only=True).capture({"text": "x"})


if __name__ == "__main__":
    unittest.main()
