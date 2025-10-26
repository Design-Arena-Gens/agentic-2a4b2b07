"use client";
import { useEffect, useMemo, useState } from "react";
import { authenticator } from "otplib";
import QRCode from "qrcode";

export default function SettingsPage() {
  const [email, setEmail] = useState<string | null>(null);
  const [twofaEnabled, setTwofaEnabled] = useState(false);
  const [otpUrl, setOtpUrl] = useState<string | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);

  useEffect(() => {
    const session = JSON.parse(localStorage.getItem("session") || "null");
    setEmail(session?.email ?? null);
    const users = JSON.parse(localStorage.getItem("users") || "{}");
    const user = users?.[session?.email];
    const enabled = Boolean(user?.twofa?.secret);
    setTwofaEnabled(enabled);
    if (session?.email && !enabled) {
      const secret = authenticator.generateSecret();
      const url = authenticator.keyuri(session.email, "Agentic", secret);
      setOtpUrl(url);
      QRCode.toDataURL(url).then(setQrDataUrl).catch(() => setQrDataUrl(null));
      users[session.email] = { ...(user || {}), twofa: { pendingSecret: secret } };
      localStorage.setItem("users", JSON.stringify(users));
    }
  }, []);

  function confirmEnable() {
    const session = JSON.parse(localStorage.getItem("session") || "null");
    const users = JSON.parse(localStorage.getItem("users") || "{}");
    const user = users?.[session?.email] || {};
    if (user?.twofa?.pendingSecret) {
      users[session.email] = { ...user, twofa: { secret: user.twofa.pendingSecret } };
      localStorage.setItem("users", JSON.stringify(users));
      setTwofaEnabled(true);
    }
  }

  function disable2fa() {
    const session = JSON.parse(localStorage.getItem("session") || "null");
    const users = JSON.parse(localStorage.getItem("users") || "{}");
    const user = users?.[session?.email] || {};
    if (user?.twofa) {
      users[session.email] = { ...user, twofa: null };
      localStorage.setItem("users", JSON.stringify(users));
      setTwofaEnabled(false);
      setOtpUrl(null);
      setQrDataUrl(null);
    }
  }

  return (
    <div className="mx-auto max-w-3xl p-6">
      <h1 className="text-lg font-semibold">Settings</h1>
      <div className="mt-2 rounded-lg border border-zinc-200 bg-white p-4">
        <p className="text-sm text-zinc-600">Signed in as <span className="font-medium text-zinc-800">{email ?? "Guest"}</span></p>
      </div>

      <section className="mt-6 rounded-lg border border-zinc-200 bg-white p-4">
        <h2 className="text-base font-semibold">Two-factor authentication (TOTP)</h2>
        {!twofaEnabled ? (
          <div className="mt-2">
            <p className="text-sm text-zinc-600">Scan this QR with your authenticator app, then click Enable.</p>
            {qrDataUrl ? (
              <img src={qrDataUrl} alt="TOTP QR Code" className="mt-3 h-40 w-40" />
            ) : (
              <p className="text-sm text-zinc-500">Generating QR...</p>
            )}
            <div className="mt-3">
              <button onClick={confirmEnable} className="rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white">Enable</button>
            </div>
          </div>
        ) : (
          <div className="mt-2">
            <p className="text-sm text-zinc-600">Two-factor is enabled for your account.</p>
            <button onClick={disable2fa} className="mt-2 rounded-md border border-zinc-300 px-3 py-1.5 text-sm font-medium">Disable</button>
          </div>
        )}
      </section>

      <section className="mt-6 rounded-lg border border-zinc-200 bg-white p-4">
        <h2 className="text-base font-semibold">Personalization</h2>
        <p className="text-sm text-zinc-600">You can also adjust voice and preferences from the chat settings button.</p>
      </section>

      <p className="mt-6 text-xs text-zinc-500">Demo only. Your data is stored locally in your browser.</p>
    </div>
  );
}
