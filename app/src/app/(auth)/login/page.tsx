"use client";
import { useEffect, useState } from "react";
import { Shield } from "lucide-react";

function hashPassword(pw: string): Promise<string> {
  const enc = new TextEncoder().encode(pw);
  return crypto.subtle.digest("SHA-256", enc).then((buf) =>
    Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("")
  );
}

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.title = "Login – Agentic";
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!email || !password) {
      setError("Please enter email and password.");
      return;
    }
    const passHash = await hashPassword(password);
    try {
      const users = JSON.parse(localStorage.getItem("users") || "{}");
      const user = users[email];
      if (!user) {
        // register implicitly
        users[email] = { passHash, twofa: null };
        localStorage.setItem("users", JSON.stringify(users));
      } else if (user.passHash !== passHash) {
        setError("Invalid credentials.");
        return;
      }
      localStorage.setItem("session", JSON.stringify({ email }));
      if (users[email]?.twofa?.secret) {
        window.location.href = "/(auth)/login/verify";
      } else {
        window.location.href = "/";
      }
    } catch (e) {
      setError("Authentication failed. Please try again.");
    }
  }

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center p-6">
      <div className="mb-6 flex items-center gap-2">
        <Shield className="h-5 w-5 text-indigo-600" aria-hidden="true" />
        <h1 className="text-lg font-semibold">Sign in</h1>
      </div>
      <form onSubmit={onSubmit} className="space-y-4" aria-labelledby="signin-title">
        <div>
          <label htmlFor="email" className="block text-sm font-medium">Email</label>
          <input
            id="email"
            type="email"
            className="mt-1 w-full rounded-md border border-zinc-300 p-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div>
          <label htmlFor="password" className="block text-sm font-medium">Password</label>
          <input
            id="password"
            type="password"
            className="mt-1 w-full rounded-md border border-zinc-300 p-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
          />
        </div>
        {error && <p role="alert" className="text-sm text-rose-600">{error}</p>}
        <button
          type="submit"
          className="w-full rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-indigo-500"
        >
          Continue
        </button>
      </form>
      <p className="mt-4 text-xs text-zinc-500">Passwords are hashed locally and stored in your browser for demo purposes only.</p>
    </div>
  );
}
