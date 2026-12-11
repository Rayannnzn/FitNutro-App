import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  // Migrations use Neon's direct connection. `prisma generate` needs no URL, so a missing variable must not throw.
  datasource: { url: process.env.DATABASE_URL_UNPOOLED ?? "" },
});
