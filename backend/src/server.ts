import app from "./app.js";
import { env } from "./config/env.js";

import {
  connectDatabase,
  disconnectDatabase
} from "./config/database.js";

async function startServer() {
  await connectDatabase();

  const server = app.listen(env.PORT, env.HOST, () => {
    console.log("--------------------------------");
    console.log("KUELVO BACKEND");
    console.log("--------------------------------");
    console.log(`Environment: ${env.NODE_ENV}`);
    console.log(`Server: http://${env.HOST}:${env.PORT}`);
    console.log("Database: SQLite connected");
    console.log("--------------------------------");
  });

  let shuttingDown = false;

  function shutdown(signal: string) {
    if (shuttingDown) return;

    shuttingDown = true;

    console.log(`Received ${signal}. Closing server.`);

    server.close(async () => {
      try {
        await disconnectDatabase();
        process.exit(0);
      } catch (error) {
        console.error(error);
        process.exit(1);
      }
    });
  }

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

startServer().catch(async (error) => {
  console.error("Failed to start Kuelvo backend:", error);

  await disconnectDatabase().catch(console.error);

  process.exit(1);
});