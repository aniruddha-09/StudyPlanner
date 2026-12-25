import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { registerSchema } from "@/lib/validations";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid name, email, and password (8+ characters)." }, { status: 400 });
  }
  const email = parsed.data.email.toLowerCase().trim();
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json({ error: "An account with that email already exists." }, { status: 409 });
  }
  const user = await prisma.user.create({
    data: {
      email,
      displayName: parsed.data.displayName.trim(),
      passwordHash: await bcrypt.hash(parsed.data.password, 10),
    },
  });
  return NextResponse.json({ id: user.id, email: user.email });
}
