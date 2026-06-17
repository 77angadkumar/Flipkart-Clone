import type { Server as HttpServer } from "http";
import { Server } from "socket.io";
import { env } from "./config/env.js";

let io: Server | null = null;

export function initSocket(server: HttpServer) {
  io = new Server(server, {
    cors: { origin: env.CLIENT_URL, credentials: true }
  });

  io.on("connection", (socket) => {
    socket.on("join:user", (userId: string) => socket.join(`user:${userId}`));
    socket.on("join:order", (orderId: string) => socket.join(`order:${orderId}`));
  });

  return io;
}

export function emitOrderUpdate(userId: string, orderId: string, payload: unknown) {
  io?.to(`user:${userId}`).to(`order:${orderId}`).emit("order:update", payload);
}
