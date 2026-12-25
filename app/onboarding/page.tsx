"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Field } from "@/components/ui";
import { STARTER_TRACKS, TRACK_COLORS } from "@/lib/constants";

type TrackDraft = { name: string; color: string; icon: string; type: "DSA" | "SUBJECT"; targetHours?: number };

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [displayName, setDisplayName] = useState("");
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState(120);
  const [weeklyDsaTarget, setWeeklyDsaTarget] = useState(10);
  const [targetDate, setTargetDate] = useState("");
  const [targetTitle, setTargetTitle] = useState("");
  const [startBlank, setStartBlank] = useState(false);
  const [tracks, setTracks] = useState<TrackDraft[]>(STARTER_TRACKS.map((t) => ({ ...t })));
  const [customName, setCustomName] = useState("");
  const [focus, setFocus] = useState("Arrays & Hashing");
  const [skipFocus, setSkipFocus] = useState(false);

  const canNext = useMemo(() => (step === 1 ? displayName.trim().length > 0 : true), [step, displayName]);

  async function finish() {
    await fetch("/api/onboarding", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        displayName,
        dailyGoalMinutes,
        weeklyDsaTarget,
        targetDate: targetDate || null,
        targetTitle: targetTitle || null,
        startBlank,
        tracks: startBlank ? tracks.filter((t) => !STARTER_TRACKS.some((s) => s.name === t.name)) : tracks,
        focusAreas: skipFocus ? [] : [focus],
      }),
    });
    router.push("/");
    router.refresh();
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl items-center px-4 py-10" data-testid="onboarding-page">
      <section className="card w-full p-6">
        <p className="text-xs uppercase tracking-[0.18em] text-muted">Setup · Step {step} of 3</p>
        <h1 className="mt-2 text-2xl font-semibold">Make StudyPlanner yours</h1>
        {step === 1 ? (
          <div className="mt-5 grid gap-3">
            <Field label="Display name">
              <input className="input" placeholder="Display name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
            </Field>
            <Field label="Daily study goal (minutes)">
              <input className="input" type="number" value={dailyGoalMinutes} onChange={(e) => setDailyGoalMinutes(Number(e.target.value))} />
            </Field>
            <Field label="Weekly DSA problem target">
              <input className="input" type="number" value={weeklyDsaTarget} onChange={(e) => setWeeklyDsaTarget(Number(e.target.value))} />
            </Field>
            <Field label="Target interview/exam date">
              <input className="input" type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} />
            </Field>
            <Field label="Goal title">
              <input className="input" value={targetTitle} onChange={(e) => setTargetTitle(e.target.value)} />
            </Field>
          </div>
        ) : null}
        {step === 2 ? (
          <div className="mt-5 space-y-3">
            <button
              className="btn btn-ghost"
              type="button"
              onClick={() => {
                setStartBlank(true);
                setTracks([]);
              }}
            >
              Start Completely Blank
            </button>
            <button
              className="btn btn-ghost"
              type="button"
              onClick={() => {
                setStartBlank(false);
                setTracks(STARTER_TRACKS.map((t) => ({ ...t })));
              }}
            >
              Use starter tracks
            </button>
            {tracks.map((track) => (
              <div key={track.name} className="flex items-center justify-between rounded-xl bg-bg px-3 py-2">
                <span>
                  {track.name} · {track.type}
                </span>
                <button className="text-sm text-muted" type="button" onClick={() => setTracks(tracks.filter((t) => t.name !== track.name))}>
                  Remove
                </button>
              </div>
            ))}
            <div className="flex gap-2">
              <input className="input" placeholder="Custom track name" value={customName} onChange={(e) => setCustomName(e.target.value)} />
              <button
                className="btn btn-ghost"
                type="button"
                onClick={() => {
                  if (!customName.trim()) return;
                  setTracks([...tracks, { name: customName.trim(), color: TRACK_COLORS[tracks.length % TRACK_COLORS.length], icon: "book", type: "SUBJECT" }]);
                  setCustomName("");
                }}
              >
                Add
              </button>
            </div>
          </div>
        ) : null}
        {step === 3 ? (
          <div className="mt-5 space-y-3">
            <Field label="Initial focus area">
              <input className="input" value={focus} onChange={(e) => setFocus(e.target.value)} />
            </Field>
            <button className="btn btn-ghost" type="button" onClick={() => setSkipFocus(true)}>
              Skip and open a clean dashboard
            </button>
          </div>
        ) : null}
        <div className="mt-6 flex justify-between">
          <button className="btn btn-ghost" type="button" disabled={step === 1} onClick={() => setStep(step - 1)}>
            Back
          </button>
          {step < 3 ? (
            <button className="btn btn-primary" type="button" disabled={!canNext} onClick={() => setStep(step + 1)}>
              Continue
            </button>
          ) : (
            <button className="btn btn-primary" type="button" onClick={finish}>
              Finish setup
            </button>
          )}
        </div>
      </section>
    </main>
  );
}
