const path = require("path");
const dotenv = require("dotenv");
const { PrismaClient } = require("@prisma/client");

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const globalForPrisma = global;

if (!process.env.DATABASE_URL) {
  const host = process.env.PGHOST || "localhost";
  const port = process.env.PGPORT || "5432";
  const user = encodeURIComponent(process.env.PGUSER || "postgres");
  const password = encodeURIComponent(process.env.PGPASSWORD || "postgres");
  const database = process.env.PGDATABASE || "project_pulse";
  const queryParams = new URLSearchParams({ schema: "project_pulse" });
  if (process.env.PGSSLMODE) {
    queryParams.set("sslmode", process.env.PGSSLMODE);
  }
  if (process.env.PGSSLACCEPT) {
    queryParams.set("sslaccept", process.env.PGSSLACCEPT);
  }
  process.env.DATABASE_URL = `postgresql://${user}:${password}@${host}:${port}/${database}?${queryParams.toString()}`;
}

const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

module.exports = prisma;
