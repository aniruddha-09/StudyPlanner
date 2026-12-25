import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AppShell } from "@/components/app-shell";
import { DsaView } from "@/components/dsa-view";

export default async function DsaPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (!session.user.onboardingCompleted) redirect("/onboarding");
  return (
    <AppShell>
      <DsaView />
    </AppShell>
  );
}
