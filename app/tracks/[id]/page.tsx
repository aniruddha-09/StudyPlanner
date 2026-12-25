import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AppShell } from "@/components/app-shell";
import { TrackDetailView } from "@/components/track-detail-view";

export default async function TrackDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (!session.user.onboardingCompleted) redirect("/onboarding");
  const { id } = await params;
  return (
    <AppShell>
      <TrackDetailView id={id} />
    </AppShell>
  );
}
