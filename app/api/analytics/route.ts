import { NextResponse } from "next/server";
import { requireUser } from "@/lib/api";
import { getDashboardData } from "@/lib/analytics";

export async function GET() {
  const authz = await requireUser();
  if ("error" in authz) return authz.error;
  const data = await getDashboardData(authz.user.id);
  return NextResponse.json(data);
}
