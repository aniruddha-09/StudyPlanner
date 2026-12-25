import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AppShell } from "@/components/app-shell";
import { TimerView } from "@/components/timer-view";

export default async function TimerPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (!session.user.onboardingCompleted) redirect("/onboarding");
  return (
    <AppShell>
      <TimerView />
    </AppShell>
  );
}
