export function resolveDatabaseUrl(): string | undefined {
  return process.env.DATABASE_URL || process.env.POSTGRES_PRISMA_URL || undefined;
}

export function ensureDatabaseUrl(): string {
  const url = resolveDatabaseUrl();
  if (!url) {
    throw new Error("DATABASE_URL or POSTGRES_PRISMA_URL must be set");
  }
  process.env.DATABASE_URL = url;
  return url;
}
