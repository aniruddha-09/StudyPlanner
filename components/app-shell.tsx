"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { useTheme } from "next-themes";
import {
  BarChart3,
  BookOpen,
  Clock3,
  Command,
  Layers,
  Menu,
  Moon,
  RefreshCcw,
  Settings,
  Sparkles,
  Sun,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { CommandPalette } from "@/components/command-palette";
import { CoachPanel } from "@/components/coach-panel";
import { QuickLogModal } from "@/components/quick-log-modal";
import { TimerChip } from "@/components/timer-chip";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "Dashboard", icon: BarChart3 },
  { href: "/dsa", label: "DSA", icon: BookOpen },
  { href: "/tracks", label: "Tracks", icon: Layers },
  { href: "/revisions", label: "Revisions", icon: RefreshCcw },
  { href: "/timer", label: "Timer", icon: Clock3 },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data } = useSession();
  const { theme, setTheme } = useTheme();
  const [collapsed, setCollapsed] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [coachOpen, setCoachOpen] = useState(false);
  const [quickLogOpen, setQuickLogOpen] = useState(false);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen(true);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const title = useMemo(() => NAV.find((item) => item.href === pathname)?.label ?? "StudyPlanner", [pathname]);

  return (
    <div className="min-h-screen md:flex">
      <aside
        className={cn(
          "hidden border-r border-line bg-elevated md:flex md:flex-col",
          collapsed ? "md:w-[76px]" : "md:w-60",
        )}
      >
        <div className="flex items-center justify-between px-4 py-5">
          {!collapsed ? <span className="font-semibold">StudyPlanner</span> : <span className="font-semibold">SP</span>}
          <button className="btn btn-ghost px-2 py-1" onClick={() => setCollapsed((v) => !v)} type="button" aria-label="Toggle sidebar">
            <Menu size={16} />
          </button>
        </div>
        <nav className="flex flex-1 flex-col gap-1 px-2">
          {NAV.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2 text-sm",
                  active ? "bg-accent-soft text-ink" : "text-muted hover:bg-bg",
                )}
              >
                <Icon size={18} />
                {!collapsed ? item.label : null}
              </Link>
            );
          })}
        </nav>
      </aside>

      <div className="flex min-h-screen flex-1 flex-col pb-20 md:pb-0">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-line bg-bg/90 px-4 py-3 backdrop-blur">
          <div className="min-w-0">
            <p className="truncate text-xs uppercase tracking-[0.18em] text-muted">StudyPlanner</p>
            <h1 className="truncate text-lg font-semibold">{title}</h1>
          </div>
          <div className="flex items-center gap-2">
            <TimerChip />
            <button className="btn btn-ghost hidden md:inline-flex" type="button" onClick={() => setPaletteOpen(true)}>
              <Command size={16} /> Cmd+K
            </button>
            <button className="btn btn-ghost hidden sm:inline-flex" type="button" onClick={() => setQuickLogOpen(true)}>
              Quick Log
            </button>
            <button className="btn btn-primary" type="button" data-testid="open-coach" onClick={() => setCoachOpen(true)}>
              <Sparkles size={16} /> Coach
            </button>
            <button
              className="btn btn-ghost px-2"
              type="button"
              aria-label="Toggle theme"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            >
              {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <button className="btn btn-ghost hidden md:inline-flex" type="button" onClick={() => signOut({ callbackUrl: "/login" })}>
              {data?.user?.name ?? "Sign out"}
            </button>
          </div>
        </header>
        <main className="flex-1 px-4 py-5">{children}</main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-elevated md:hidden">
        {NAV.filter((item) => item.href !== "/settings").map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link key={item.href} href={item.href} className={cn("flex flex-col items-center gap-1 py-2 text-[11px]", active ? "text-accent" : "text-muted")}>
              <Icon size={18} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onCoach={() => {
          setPaletteOpen(false);
          setCoachOpen(true);
        }}
        onQuickLog={() => {
          setPaletteOpen(false);
          setQuickLogOpen(true);
        }}
        onNavigate={(href) => {
          setPaletteOpen(false);
          router.push(href);
        }}
      />
      <CoachPanel open={coachOpen} onClose={() => setCoachOpen(false)} />
      <QuickLogModal open={quickLogOpen} onClose={() => setQuickLogOpen(false)} />
    </div>
  );
}
