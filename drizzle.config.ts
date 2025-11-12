import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./db/schema.ts", // or /db/auth-schema.ts depending on where Better Auth generated
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
