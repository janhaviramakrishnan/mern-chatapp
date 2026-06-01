import Message from "../models/Message.js";
import Conversation from "../models/Conversation.js";

const users = new Map(); // userId -> socket.id

export function initSocket(io) {
  io.on("connection", (socket) => {
    console.log("🔥 Socket connected:", socket.id);

    /* -----------------------------------------
       USER REGISTRATION (after login)
    --------------------------------------------*/
    socket.on("register", (userId) => {
      users.set(userId, socket.id);
      socket.userId = userId;
      io.emit("presence", Array.from(users.keys()));
      console.log("User registered:", userId);
    });

    /* -----------------------------------------
       JOIN A CONVERSATION ROOM
    --------------------------------------------*/
    socket.on("join-room", (convoId) => {
      socket.join(convoId);
      console.log(`User ${socket.userId} joined room ${convoId}`);
    });

    /* -----------------------------------------
       SEND MESSAGE (SAVE + BROADCAST)
    --------------------------------------------*/
    /* -----------------------------------------
   SEND MESSAGE (SAVE + BROADCAST)
--------------------------------------------*/
socket.on("message:send", async ({ conversationId, senderId, text }) => {
  try {
    // Save to DB
    const newMsg = await Message.create({
      conversationId,
      senderId,
      text,
    });

    // Populate sender info
    const fullMsg = await newMsg.populate("senderId", "_id name email");

    // Update convo timestamp
    await Conversation.findByIdAndUpdate(conversationId, {
      updatedAt: new Date(),
    });

    // FIX → emit correct event name
    io.to(conversationId).emit("message:new", fullMsg);

  } catch (err) {
    console.error("Error sending message:", err);
  }
});


    /* -----------------------------------------
       TYPING INDICATOR
    --------------------------------------------*/
    socket.on("typing", ({ conversationId, isTyping }) => {
      socket.to(conversationId).emit("typing", {
        conversationId,
        isTyping,
        userId: socket.userId,
      });
    });

    /* -----------------------------------------
       DISCONNECT
    --------------------------------------------*/
    socket.on("disconnect", () => {
      if (socket.userId) users.delete(socket.userId);
      io.emit("presence", Array.from(users.keys()));
      console.log("❌ Socket disconnected:", socket.id);
    });
  });
}
