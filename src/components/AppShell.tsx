"use client";

import { useRouter } from "next/navigation";

const ROLE_LABEL: Record<string, string> = {
  student: "Student",
  parent: "Parent",
  teacher: "Teacher",
  principal: "Principal",
};

export default function AppShell({
  role,
  name,
  title,
  subtitle,
  children,
}: {
  role: string;
  name: string;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const router = useRouter();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen">
      <nav className="border-b border-black/5 bg-white/70 backdrop-blur sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-extrabold tracking-tight">
            <div className="w-8 h-8 rounded-[10px] brand-gradient" />
            SchoolOS <span className="text-brand-blue">AI</span>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <span className="text-ink-faint font-medium">
              {ROLE_LABEL[role]} · <span className="text-foreground font-semibold">{name}</span>
            </span>
            <button
              onClick={logout}
              className="px-3 py-1.5 rounded-full border border-black/10 bg-white text-xs font-semibold hover:-translate-y-0.5 transition"
            >
              Log out
            </button>
          </div>
        </div>
      </nav>
      <header className="max-w-6xl mx-auto px-6 pt-10 pb-4">
        <h1 className="text-3xl font-extrabold tracking-tight">{title}</h1>
        {subtitle && <p className="text-ink-soft mt-1">{subtitle}</p>}
      </header>
      <main className="max-w-6xl mx-auto px-6 pb-16">{children}</main>
    </div>
  );
}
