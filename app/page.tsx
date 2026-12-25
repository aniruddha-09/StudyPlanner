import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { DashboardView } from "@/components/dashboard-view";
import { AppShell } from "@/components/app-shell";

export default async function HomePage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (!session.user.onboardingCompleted) redirect("/onboarding");
  return (
    <AppShell>
      <DashboardView />
    </AppShell>
  );
}
