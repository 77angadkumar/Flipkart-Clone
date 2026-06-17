import http from "http";
import { app } from "./app.js";
import { connectDatabase } from "./config/db.js";
import { env } from "./config/env.js";
import { initSocket } from "./socket.js";
import { logger } from "./utils/logger.js";
import dotenv from "dotenv";
dotenv.config();

const server = http.createServer(app);
initSocket(server);

connectDatabase()
  .then(() => {
    server.listen(env.PORT, () => logger.info(`API running on port ${env.PORT}`));
  })
  .catch((error) => {
    logger.error("Failed to start API", { error });
    process.exit(1);
  });
