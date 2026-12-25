import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonError, requireUser } from "@/lib/api";

function parseCsv(text: string): string[][] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const cells: string[] = [];
      let current = "";
      let quoted = false;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"') {
          if (quoted && line[i + 1] === '"') {
            current += '"';
            i++;
          } else quoted = !quoted;
        } else if (ch === "," && !quoted) {
          cells.push(current);
          current = "";
        } else current += ch;
      }
      cells.push(current);
      return cells;
    });
}

export async function POST(request: Request) {
  const authz = await requireUser();
  if ("error" in authz) return authz.error;
  const contentType = request.headers.get("content-type") ?? "";
  let rows: string[][] = [];
  if (contentType.includes("application/json")) {
    const body = await request.json().catch(() => null);
    if (!body?.csv) return jsonError("Provide CSV text");
    rows = parseCsv(String(body.csv));
  } else {
    rows = parseCsv(await request.text());
  }
  if (rows.length < 2) return jsonError("CSV needs a header and at least one row");
  const header = rows[0].map((h) => h.toLowerCase());
  const titleIdx = header.indexOf("title");
  if (titleIdx < 0) return jsonError("CSV must include a title column");
  const typeIdx = header.indexOf("type");
  const patternIdx = header.indexOf("pattern");
  const difficultyIdx = header.indexOf("difficulty");
  const statusIdx = header.indexOf("status");
  const dsaTrack = await prisma.track.findFirst({ where: { userId: authz.user.id, type: "DSA" } });
  let imported = 0;
  for (const row of rows.slice(1)) {
    const title = row[titleIdx]?.trim();
    if (!title) continue;
    const type = (typeIdx >= 0 ? row[typeIdx] : "dsa").toLowerCase();
    if (type === "topic") {
      const track =
        (await prisma.track.findFirst({ where: { userId: authz.user.id, type: "SUBJECT" } })) ??
        (await prisma.track.create({
          data: { userId: authz.user.id, name: "Imported Topics", color: "#2563eb", icon: "book", type: "SUBJECT" },
        }));
      await prisma.topic.create({
        data: { userId: authz.user.id, trackId: track.id, title, status: "NOT_STARTED" },
      });
    } else {
      const difficulty = (difficultyIdx >= 0 ? row[difficultyIdx] : "MEDIUM").toUpperCase();
      const status = (statusIdx >= 0 ? row[statusIdx] : "TODO").toUpperCase();
      await prisma.dsaProblem.create({
        data: {
          userId: authz.user.id,
          trackId: dsaTrack?.id,
          title,
          pattern: patternIdx >= 0 && row[patternIdx] ? row[patternIdx] : "Arrays & Hashing",
          difficulty: ["EASY", "MEDIUM", "HARD"].includes(difficulty) ? (difficulty as "EASY" | "MEDIUM" | "HARD") : "MEDIUM",
          status: ["TODO", "SOLVED", "NEEDS_REVISION", "MASTERED"].includes(status)
            ? (status as "TODO" | "SOLVED" | "NEEDS_REVISION" | "MASTERED")
            : "TODO",
        },
      });
    }
    imported += 1;
  }
  return NextResponse.json({ imported });
}
