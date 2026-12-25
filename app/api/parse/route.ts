import { NextResponse } from "next/server";
import { requireUser, jsonError } from "@/lib/api";
import { parseQuickLog } from "@/lib/parser";

export async function POST(request: Request) {
  const authz = await requireUser();
  if ("error" in authz) return authz.error;
  const body = await request.json().catch(() => null);
  const parsed = parseQuickLog(String(body?.text ?? ""));
  if (!parsed) return jsonError("Could not parse that log. Try: solved LRU Cache medium lc 35m dp conf 3");
  return NextResponse.json(parsed);
}
