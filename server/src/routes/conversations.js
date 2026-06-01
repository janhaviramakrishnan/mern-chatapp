import express from "express";
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import { authRequired } from "../middleware/auth.js";

const router = express.Router();

/* ======================================================
   CREATE OR RETURN DM CONVERSATION
====================================================== */
router.post("/", authRequired, async (req, res) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ error: "userId is required" });
    }

    // 🔥 FIXED: Proper DM existing conversation search
    let convo = await Conversation.findOne({
      members: { $size: 2 },
      members: { $all: [req.user.id, userId] }
    }).populate("members", "_id name email");

    if (!convo) {
      // 🔥 Create new conversation
      convo = await Conversation.create({
  type: "dm",   // REQUIRED FIELD
  members: [req.user.id, userId],
});


      convo = await convo.populate("members", "_id name email");
    }

    res.json(convo);

  } catch (err) {
    console.error("❌ Error creating conversation:", err);
    res.status(500).json({ error: "Server error creating conversation" });
  }
});

/* ======================================================
   GET ALL USER CONVERSATIONS
====================================================== */
router.get("/", authRequired, async (req, res) => {
  try {
    const convos = await Conversation.find({
      members: req.user.id,
    })
      .populate("members", "_id name email")
      .sort({ updatedAt: -1 });

    res.json(convos);

  } catch (err) {
    console.error("❌ Error fetching conversations:", err);
    res.status(500).json({ error: "Server error loading conversations" });
  }
});

/* ======================================================
   GET ALL MESSAGES IN A CONVERSATION
====================================================== */
router.get("/:id/messages", authRequired, async (req, res) => {
  try {
    const convoId = req.params.id;

    const messages = await Message.find({ conversationId: convoId })
      .populate("senderId", "_id name email")
      .sort({ createdAt: 1 });

    res.json(messages);

  } catch (err) {
    console.error("❌ Error loading messages:", err);
    res.status(500).json({ error: "Server error loading messages" });
  }
});

/* ======================================================
   SEND A MESSAGE
====================================================== */
router.post("/:id/messages", authRequired, async (req, res) => {
  try {
    const convoId = req.params.id;
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({ error: "Message text required" });
    }

    const msg = await Message.create({
      conversationId: convoId,
      senderId: req.user.id,
      text,
    });

    const populated = await msg.populate("senderId", "_id name email");

    // 🔥 Real-time emit
    global.io.to(convoId).emit("message:new", populated);

    res.json(populated);

  } catch (err) {
    console.error("❌ Error sending message:", err);
    res.status(500).json({ error: "Server error sending message" });
  }
});

export default router;
