"use client";
import { useEffect, useState } from "react";
import { authenticator } from "otplib";

export default function Verify2FA() {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function onVerify(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      const session = JSON.parse(localStorage.getItem("session") || "null");
      const users = JSON.parse(localStorage.getItem("users") || "{}");
      const user = users?.[session?.email];
      if (!user?.twofa?.secret) {
        window.location.href = "/";
        return;
      }
      const valid = authenticator.check(code.replace(/\s+/g, ""), user.twofa.secret);
      if (!valid) {
        setError("Invalid code.");
        return;
      }
      localStorage.setItem("session", JSON.stringify({ email: session.email, twofa: true }));
      window.location.href = "/";
    } catch {
      setError("Verification failed. Try again.");
    }
  }

  useEffect(() => {
    document.title = "Verify 2FA – Agentic";
  }, []);

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center p-6">
      <h1 className="mb-4 text-lg font-semibold">Two-factor verification</h1>
      <form onSubmit={onVerify} className="space-y-4">
        <div>
          <label htmlFor="code" className="block text-sm font-medium">6-digit code</label>
          <input
            id="code"
            inputMode="numeric"
            pattern="[0-9]*"
            className="mt-1 w-full rounded-md border border-zinc-300 p-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            required
            aria-describedby="code-help"
          />
          <p id="code-help" className="mt-1 text-xs text-zinc-500">Enter the 6-digit code from your authenticator app.</p>
        </div>
        {error && <p role="alert" className="text-sm text-rose-600">{error}</p>}
        <button type="submit" className="w-full rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-indigo-500">Verify</button>
      </form>
    </div>
  );
}
