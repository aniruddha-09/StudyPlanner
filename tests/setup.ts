import { ensureDatabaseUrl } from "@/lib/env";

process.env.AUTH_SECRET ??= "test-secret-studyplanner-32-bytes!!";
process.env.AUTH_TRUST_HOST = "true";
if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = "postgresql://studyplanner:studyplanner@localhost:5432/studyplanner_test";
}
ensureDatabaseUrl();
