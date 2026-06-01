import express from "express";
import { authRequired } from "../middleware/auth.js";
import Message from "../models/Message.js";
import Conversation from "../models/Conversation.js";

const router = express.Router();

// POST create a message
router.post("/", authRequired, async (req, res) => {
  try {
    const { conversationId, text } = req.body;

    if (!conversationId || !text) {
      return res.status(400).json({ error: "Missing fields" });
    }

    const msg = await Message.create({
      conversationId,
      senderId: req.user.id,
      text,
    });

    const populated = await msg.populate("senderId", "_id name email");

    // broadcast to sockets
    global.io.to(conversationId).emit("message:new", populated);

    res.json(populated);
  } catch (err) {
    console.error("Error creating message:", err);
    res.status(500).json({ error: "Server error sending message" });
  }
});

export default router;
