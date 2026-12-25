import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AppShell } from "@/components/app-shell";
import { TracksView } from "@/components/tracks-view";

export default async function TracksPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (!session.user.onboardingCompleted) redirect("/onboarding");
  return (
    <AppShell>
      <TracksView />
    </AppShell>
  );
}
