import { NextResponse } from "next/server";
import { requireUser } from "@/lib/api";
import { askCoach } from "@/lib/coach";

export async function POST(request: Request) {
  const authz = await requireUser();
  if ("error" in authz) return authz.error;
  const body = await request.json().catch(() => ({ question: "" }));
  const reply = await askCoach(authz.user.id, String(body.question ?? ""));
  return NextResponse.json(reply);
}
