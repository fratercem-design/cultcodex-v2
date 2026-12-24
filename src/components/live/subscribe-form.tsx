"use client";

import { useState } from "react";

export function SubscribeForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [pushStatus, setPushStatus] = useState<
    "idle" | "loading" | "granted" | "denied" | "unsupported"
  >("idle");
  const [message, setMessage] = useState("");

  async function handleEmailSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;
    setStatus("loading");

    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (res.ok) {
        setStatus("success");
        setMessage("Check your inbox and click the link to confirm. Then you'll hear when we go live.");
        setEmail("");
      } else {
        setStatus("error");
        setMessage("Something went wrong. Try again.");
      }
    } catch {
      setStatus("error");
      setMessage("Network error. Try again.");
    }
  }

  async function handleEnablePush() {
    if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
      setPushStatus("unsupported");
      return;
    }

    setPushStatus("loading");

    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setPushStatus("denied");
        return;
      }

      const registration = await navigator.serviceWorker.register("/sw.js");
      await navigator.serviceWorker.ready;

      // Get VAPID key
      const vapidRes = await fetch("/api/subscribe/vapid");
      const { publicKey } = await vapidRes.json();

      if (!publicKey) {
        setPushStatus("denied");
        return;
      }

      // Convert VAPID key to ArrayBuffer for PushManager
      const applicationServerKey = urlBase64ToUint8Array(publicKey);

      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: applicationServerKey as BufferSource,
      });

      // Send subscription to server
      await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email || undefined,
          pushSubscription: subscription.toJSON(),
        }),
      });

      setPushStatus("granted");
    } catch (err) {
      console.error("Push subscription failed:", err);
      setPushStatus("denied");
    }
  }

  return (
    <div className="border-t-2 border-ink pt-4 pb-5">
      <h3 className="mb-2 text-2xl font-bold">
        Get notified when we go live
      </h3>
      <p className="mb-4 font-mono text-xs text-text-muted">
        We send an email or a push notification when a stream starts.
      </p>

      <form onSubmit={handleEmailSubmit} className="flex gap-2">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="your@email.com"
          className="press-input flex-1"
          required
          disabled={status === "loading" || status === "success"}
        />
        <button
          type="submit"
          disabled={status === "loading" || status === "success"}
          className="press-btn bg-press-ink text-white hover:bg-press-blue disabled:opacity-50"
        >
          {status === "loading"
            ? "..."
            : status === "success"
              ? "✓"
              : "Notify me"}
        </button>
      </form>

      {message && (
        <p
          className={`mt-2 font-mono text-xs ${status === "success" ? "text-accent-gold-text" : "text-error"}`}
        >
          {message}
        </p>
      )}

      <div className="mt-3 border-t border-border pt-3">
        <button
          onClick={handleEnablePush}
          disabled={pushStatus === "loading" || pushStatus === "granted"}
          className="press-btn press-btn-sm border-2 border-ink text-ink hover:bg-press-pale disabled:opacity-50"
        >
          {pushStatus === "loading"
            ? "Enabling..."
            : pushStatus === "granted"
              ? "✓ Push Notifications Enabled"
              : pushStatus === "denied"
                ? "Notifications Blocked"
                : pushStatus === "unsupported"
                  ? "Push Not Supported"
                  : "Enable push notifications"}
        </button>
      </div>
    </div>
  );
}

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding)
    .replace(/-/g, "+")
    .replace(/_/g, "/");
  const rawData = atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}
