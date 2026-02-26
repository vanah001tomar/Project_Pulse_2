const { Pool } = require("pg");
const env = require("../config/env");

const ssl =
  env.pg.sslmode && env.pg.sslmode !== "disable"
    ? { rejectUnauthorized: env.pg.sslRejectUnauthorized }
    : undefined;

const pool = new Pool({
  host: env.pg.host,
  port: Number(env.pg.port),
  user: env.pg.user,
  password: env.pg.password,
  database: env.pg.database,
  ssl,
});

(async () => {
  try {
    const client = await pool.connect();
    console.log("✅ Database connected successfully");
    client.release();
  } catch (err) {
    console.error("❌ Database connection failed");
    console.error(err.message);
  }
})();

module.exports = pool;
