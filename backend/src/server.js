const app = require("./app");
const env = require("./config/env");
const prisma = require("./db/prisma");

const startServer = async () => {
  await prisma.$connect();
  console.log("Database connection successful");

  app.listen(env.port, () => {
    console.log(`Project Pulse API running on port ${env.port}`);
  });
};

startServer().catch((error) => 
  {
  console.error("Failed to start server", error);
  process.exit(1);
});
