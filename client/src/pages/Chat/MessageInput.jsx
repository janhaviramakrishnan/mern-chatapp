import { useState, useRef } from "react";
import { useSocket } from "../../context/SocketContext.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import "./MessageInput.css";

export default function MessageInput({ conversation }) {
  const { socket } = useSocket();
  const { user } = useAuth();

  const [text, setText] = useState("");
  const typingTimeout = useRef(null);

  const handleSend = () => {
    if (!text.trim() || !conversation) return;

    socket.emit("message:send", {
      conversationId: conversation._id,
      senderId: user.id,
      text,
    });

    setText("");
  };

  const handleTyping = (e) => {
    setText(e.target.value);

    socket.emit("typing", {
      conversationId: conversation._id,
      isTyping: true,
    });

    if (typingTimeout.current) clearTimeout(typingTimeout.current);

    typingTimeout.current = setTimeout(() => {
      socket.emit("typing", {
        conversationId: conversation._id,
        isTyping: false,
      });
    }, 1200);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="input-bar">
      <input
        value={text}
        onChange={handleTyping}
        onKeyDown={handleKeyDown}
        placeholder="Type a message..."
      />
      <button onClick={handleSend}>Send</button>
    </div>
  );
}
