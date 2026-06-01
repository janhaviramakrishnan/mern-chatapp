import "dotenv/config";
import express from "express";
import cors from "cors";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import { createServer } from "http";
import { Server } from "socket.io";
import { connectDB } from "./config/db.js";

import authRoutes from "./routes/auth.js";
import userRoutes from "./routes/users.js";
import convoRoutes from "./routes/conversations.js";
import messageRoutes from "./routes/messages.js";
import uploadRoutes from "./routes/upload.js";

import { initSocket } from "./socket/index.js";

const app = express();

/* ------------------- MIDDLEWARE ------------------- */
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json({ limit: "4mb" }));
app.use(cookieParser());
app.use(morgan("dev"));

/* ------------------- ROUTES ------------------- */
app.get("/", (req, res) => res.json({ ok: true }));

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/conversations", convoRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/upload", uploadRoutes);

/* ------------------- SOCKET.IO ------------------- */
const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
  },
});

global.io = io;

// Initialize socket handlers
initSocket(io);

/* ------------------- START SERVER ------------------- */
const PORT = process.env.PORT || 5000;

connectDB(process.env.MONGO_URI).then(() => {
  httpServer.listen(PORT, () => {
    console.log("✅ MongoDB connected");
    console.log(`🚀 Server listening on :${PORT}`);
  });
});
