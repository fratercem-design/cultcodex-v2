"use client";

// User-controlled appearance preferences, persisted to localStorage and applied
// as a class on <html> (`high-contrast`). A tiny pre-paint script
// in the root layout applies the same class before first paint to avoid a
// flash; this module keeps them in sync at runtime and notifies subscribers
// (the toggle UI re-renders).

export type ContrastPref = "normal" | "high";
export type AudioPref = "on" | "off";

const CONTRAST_KEY = "cc-contrast";
const AUDIO_KEY = "cc-audio";
export const APPEARANCE_EVENT = "cc:appearance-change";

export function getContrast(): ContrastPref {
  if (typeof window === "undefined") return "normal";
  return window.localStorage.getItem(CONTRAST_KEY) === "high" ? "high" : "normal";
}

// Audio defaults OFF — the dossier's own rule ("default off,
// a single icon, click to enable"), and the only way it can play at all: the
// browser's autoplay policy already blocks sound without a user gesture.
export function getAudioPref(): AudioPref {
  if (typeof window === "undefined") return "off";
  return window.localStorage.getItem(AUDIO_KEY) === "on" ? "on" : "off";
}

function apply(): void {
  document.documentElement.classList.toggle("high-contrast", getContrast() === "high");
}

export function setContrast(v: ContrastPref): void {
  window.localStorage.setItem(CONTRAST_KEY, v);
  apply();
  window.dispatchEvent(new CustomEvent(APPEARANCE_EVENT));
}

export function setAudioPref(v: AudioPref): void {
  window.localStorage.setItem(AUDIO_KEY, v);
  window.dispatchEvent(new CustomEvent(APPEARANCE_EVENT));
}

// Fires on same-tab changes (CustomEvent) and cross-tab changes (storage).
export function subscribeAppearance(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(APPEARANCE_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(APPEARANCE_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}
