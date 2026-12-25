"use client";

import { FormEvent, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { DEMO_EMAIL, DEMO_PASSWORD } from "@/lib/constants";

export default function LoginPage() {
  const router = useRouter();
  const [tab, setTab] = useState<"signin" | "register">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSignIn(e?: FormEvent, creds?: { email: string; password: string }) {
    e?.preventDefault();
    setLoading(true);
    setError("");
    const result = await signIn("credentials", {
      email: creds?.email ?? email,
      password: creds?.password ?? password,
      redirect: false,
    });
    setLoading(false);
    if (result?.error) {
      setError("Email or password is incorrect.");
      return;
    }
    router.push("/");
    router.refresh();
  }

  async function handleRegister(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, displayName }),
    });
    const data = await res.json();
    if (!res.ok) {
      setLoading(false);
      setError(data.error ?? "Could not create account.");
      return;
    }
    await handleSignIn(undefined, { email, password });
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-5xl items-center px-4 py-10">
      <div className="grid w-full gap-8 md:grid-cols-[1.1fr_0.9fr]">
        <section className="space-y-4">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent">StudyPlanner</p>
          <h1 className="text-4xl font-semibold leading-tight">A calm daily system for DSA and every other subject.</h1>
          <p className="max-w-xl text-muted">
            Log problems, revise on a spaced schedule, run focus timers, and see whether this week actually moved the interview date closer.
          </p>
        </section>
        <section className="card p-6">
          <div className="mb-4 grid grid-cols-2 rounded-xl bg-bg p-1">
            <button className={`rounded-lg py-2 text-sm font-semibold ${tab === "signin" ? "bg-elevated" : "text-muted"}`} onClick={() => setTab("signin")} type="button">
              Sign In
            </button>
            <button className={`rounded-lg py-2 text-sm font-semibold ${tab === "register" ? "bg-elevated" : "text-muted"}`} onClick={() => setTab("register")} type="button">
              Create Account
            </button>
          </div>
          <form className="space-y-3" onSubmit={tab === "signin" ? handleSignIn : handleRegister}>
            {tab === "register" ? (
              <input className="input" placeholder="Display name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} required />
            ) : null}
            <input className="input" type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <input className="input" type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            {error ? <p className="text-sm text-danger">{error}</p> : null}
            <button className="btn btn-primary w-full" disabled={loading} type="submit">
              {loading ? "Please wait…" : tab === "signin" ? "Sign In" : "Create Account"}
            </button>
          </form>
          <div className="my-4 h-px bg-line" />
          <button
            className="btn btn-ghost w-full"
            type="button"
            data-testid="try-demo"
            onClick={() => handleSignIn(undefined, { email: DEMO_EMAIL, password: DEMO_PASSWORD })}
          >
            Try Demo Account
          </button>
          <p className="mt-2 text-center text-xs text-muted">
            {DEMO_EMAIL} / {DEMO_PASSWORD}
          </p>
        </section>
      </div>
    </main>
  );
}
