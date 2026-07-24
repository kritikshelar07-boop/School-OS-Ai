"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const DEMO_ACCOUNTS = [
  { role: "Student", email: "aarav.mehta@dps-mumbai.edu" },
  { role: "Parent", email: "sanjay.mehta@gmail.com" },
  { role: "Teacher", email: "priya.iyer@dps-mumbai.edu" },
  { role: "Principal", email: "principal@dps-mumbai.edu" },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("password123");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Login failed.");
        return;
      }
      router.push(`/${data.role}`);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="w-full max-w-md">
        <div className="flex items-center gap-2 justify-center mb-8">
          <div className="w-10 h-10 rounded-[12px] brand-gradient" />
          <span className="font-extrabold text-xl tracking-tight">
            SchoolOS <span className="text-brand-blue">AI</span>
          </span>
        </div>

        <div className="card p-8">
          <h1 className="text-xl font-extrabold mb-1">Welcome back</h1>
          <p className="text-sm text-ink-soft mb-6">Log in to continue</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-ink-soft block mb-1.5">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@school.edu"
                className="w-full px-4 py-3 rounded-xl border border-black/10 bg-[#F5F7FB] text-sm outline-none focus:border-brand-blue"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-ink-soft block mb-1.5">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-black/10 bg-[#F5F7FB] text-sm outline-none focus:border-brand-blue"
              />
            </div>
            {error && <p className="text-sm text-red-600 font-medium">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full brand-gradient text-white font-bold py-3 rounded-full text-sm shadow-lg shadow-blue-500/20 hover:-translate-y-0.5 transition disabled:opacity-60"
            >
              {loading ? "Logging in..." : "Log In"}
            </button>
          </form>
        </div>

        <div className="card p-5 mt-4">
          <p className="text-xs font-bold text-ink-faint uppercase mb-3">Demo accounts · password123</p>
          <div className="grid grid-cols-2 gap-2">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.email}
                onClick={() => setEmail(acc.email)}
                className="text-left px-3 py-2 rounded-lg bg-[#F5F7FB] hover:bg-blue-50 transition"
              >
                <div className="text-xs font-bold">{acc.role}</div>
                <div className="text-[11px] text-ink-faint truncate">{acc.email}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
