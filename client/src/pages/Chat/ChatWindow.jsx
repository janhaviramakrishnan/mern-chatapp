import { useEffect, useState, useRef } from "react";
import { useSocket } from "../../context/SocketContext.jsx";
import MessageInput from "./MessageInput.jsx";
import "./ChatWindow.css";

export default function ChatWindow({ conversation, user }) {
  const { socket } = useSocket();
  const [messages, setMessages] = useState([]);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // Load messages from backend
  useEffect(() => {
    if (!conversation?._id) return;

    async function load() {
      try {
        const res = await fetch(
          `http://localhost:5000/api/conversations/${conversation._id}/messages`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

        const data = await res.json();
        setMessages(data);
        scrollToBottom();
      } catch (err) {
        console.error("Failed to load messages:", err);
      }
    }

    load();
  }, [conversation?._id]);

  // Real-time messages
  useEffect(() => {
    if (!socket || !conversation) return;

    const handleIncoming = (msg) => {
      if (msg.conversationId === conversation._id) {
        setMessages((prev) => [...prev, msg]);
        scrollToBottom();
      }
    };

    socket.on("message:new", handleIncoming);
    return () => socket.off("message:new", handleIncoming);
  }, [socket, conversation]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  if (!conversation)
    return <div className="chat-window">Select a conversation</div>;

  const otherUser = conversation.members?.find((m) => m._id !== user.id);

  return (
    <div className="chat-window">
      <div className="chat-header">{otherUser?.name}</div>

      <div className="messages-area">
        {messages.map((msg) => (
          <div
            key={msg._id}
            className={`message-row ${
              msg.senderId?._id === user.id ? "sent" : "received"
            }`}
          >
            <div className="bubble">{msg.text}</div>
          </div>
        ))}

        <div ref={messagesEndRef} />
      </div>

      {/* 🔥 Add message input back */}
      <div className="input-container">
  <MessageInput conversation={conversation} />
</div>

    </div>
  );
}
