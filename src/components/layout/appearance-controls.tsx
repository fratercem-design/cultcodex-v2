"use client";

// Display settings, in the footer: a button that opens the "High contrast" and
// "Ambient audio" switches. State lives in localStorage via @/lib/appearance and is
// mirrored as an <html> class; this component just reflects and flips it.

import { useEffect, useRef, useState } from "react";
import {
  getContrast,
  getAudioPref,
  setContrast,
  setAudioPref,
  subscribeAppearance,
  type ContrastPref,
  type AudioPref,
} from "@/lib/appearance";
import { enableAmbient, disableAmbient, isAudioSupported } from "@/lib/audio/ambient-engine";

function Switch({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      className="appearance-switch"
    >
      <span className="appearance-switch__text">
        <span className="appearance-switch__label">{label}</span>
        <span className="appearance-switch__hint">{hint}</span>
      </span>
      <span className="appearance-switch__track" aria-hidden="true">
        <span className="appearance-switch__thumb" />
      </span>
    </button>
  );
}

export function AppearanceControls() {
  const [open, setOpen] = useState(false);
  const [contrast, setCon] = useState<ContrastPref>("normal");
  const [audio, setAud] = useState<AudioPref>("off");
  const rootRef = useRef<HTMLDivElement>(null);

  // Mirror persisted state (and any cross-tab changes) into local state.
  useEffect(() => {
    const sync = () => {
      setCon(getContrast());
      setAud(getAudioPref());
    };
    sync();
    return subscribeAppearance(sync);
  }, []);

  // Audio enabled in a previous session → a stored preference is not itself
  // a user gesture, so the browser won't let it resume on its own. Instead,
  // pick it back up silently on the visitor's first genuine interaction with
  // the page, wherever that happens to land.
  useEffect(() => {
    if (audio !== "on" || !isAudioSupported()) return;
    const resume = () => enableAmbient();
    window.addEventListener("pointerdown", resume, { once: true, capture: true });
    window.addEventListener("keydown", resume, { once: true, capture: true });
    return () => {
      window.removeEventListener("pointerdown", resume, { capture: true });
      window.removeEventListener("keydown", resume, { capture: true });
    };
  }, [audio]);

  function toggleAudio() {
    const next: AudioPref = audio === "on" ? "off" : "on";
    setAudioPref(next);
    if (next === "on") enableAmbient();
    else disableAmbient();
  }

  // Close on outside click / Escape when open.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="appearance-controls">
      {open && (
        <div className="appearance-panel" role="group" aria-label="Appearance settings">
          <Switch
            label="High contrast"
            hint="Black text on white, stronger lines"
            checked={contrast === "high"}
            onChange={() => setContrast(contrast === "high" ? "normal" : "high")}
          />
          {isAudioSupported() && (
            <Switch
              label="Ambient audio"
              hint="A low drone, tape hiss, reveal chimes — off by default"
              checked={audio === "on"}
              onChange={toggleAudio}
            />
          )}
        </div>
      )}
      <button
        type="button"
        className="press-link min-h-11 cursor-pointer text-press-paper hover:text-press-yellow"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        Display settings
      </button>
    </div>
  );
}
