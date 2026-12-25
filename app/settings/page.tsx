import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AppShell } from "@/components/app-shell";
import { SettingsView } from "@/components/settings-view";

export default async function SettingsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  return (
    <AppShell>
      <SettingsView />
    </AppShell>
  );
}
