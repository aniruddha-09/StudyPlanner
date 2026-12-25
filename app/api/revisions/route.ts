import { NextResponse } from "next/server";
import { requireUser, jsonError } from "@/lib/api";
import { getRevisionQueue } from "@/lib/analytics";
import { revisionSchema } from "@/lib/validations";
import { applyRevision } from "@/lib/revisions";

export async function GET() {
  const authz = await requireUser();
  if ("error" in authz) return authz.error;
  const queue = await getRevisionQueue(authz.user.id);
  return NextResponse.json(queue);
}

export async function POST(request: Request) {
  const authz = await requireUser();
  if ("error" in authz) return authz.error;
  const parsed = revisionSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("Invalid revision payload");
  const updated = await applyRevision({
    userId: authz.user.id,
    itemType: parsed.data.itemType,
    itemId: parsed.data.itemId,
    confidence: parsed.data.confidence,
    note: parsed.data.note,
  });
  if (!updated) return jsonError("Item not found", 404);
  return NextResponse.json(updated);
}
