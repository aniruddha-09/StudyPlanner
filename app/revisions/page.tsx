import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AppShell } from "@/components/app-shell";
import { RevisionsView } from "@/components/revisions-view";

export default async function RevisionsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (!session.user.onboardingCompleted) redirect("/onboarding");
  return (
    <AppShell>
      <RevisionsView />
    </AppShell>
  );
}
