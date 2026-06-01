import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext.jsx";
import { useSocket } from "../../context/SocketContext.jsx";
import Sidebar from "./Sidebar.jsx";
import ChatWindow from "./ChatWindow.jsx";
import "./Chat.css";

export default function Chat() {
  const { user, api } = useAuth();
  const { socket } = useSocket();

  const [conversations, setConversations] = useState([]);
  const [activeConvo, setActiveConvo] = useState(null);

  /* ---------------------------------------------------
     LOAD CONVERSATIONS ON START
  -----------------------------------------------------*/
  useEffect(() => {
    async function load() {
      try {
        const res = await api.get("/api/conversations");
        const convos = res.data;

        setConversations(convos);

        // Auto-select first convo
        if (!activeConvo && convos.length > 0) {
          setActiveConvo(convos[0]);
        }

        // Join socket rooms
        if (socket) {
          convos.forEach((c) => {
            socket.emit("join-room", c._id);
          });
        }
      } catch (err) {
        console.error("Failed to load conversations", err);
      }
    }
    load();
  }, [api, socket]);

  /* ---------------------------------------------------
     REAL-TIME MESSAGE RECEIVER
  -----------------------------------------------------*/
  useEffect(() => {
    if (!socket) return;

    const handleIncoming = (msg) => {
      setConversations((prev) =>
        prev.map((c) =>
          c._id === msg.conversationId
            ? { ...c, lastMessage: msg.text } // optional for preview
            : c
        )
      );

      // If message belongs to active convo → update ChatWindow
      if (activeConvo && msg.conversationId === activeConvo._id) {
        setActiveConvo((prev) => ({
          ...prev,
          messages: [...(prev.messages || []), msg],
        }));
      }
    };

    socket.on("message", handleIncoming);

    return () => {
      socket.off("message", handleIncoming);
    };
  }, [socket, activeConvo]);

  /* ---------------------------------------------------
     LOAD MESSAGES WHEN CONVO CHANGES
  -----------------------------------------------------*/
  

   /* ---------------------------------------------------
   LOAD MESSAGES WHEN CONVO CHANGES
-----------------------------------------------------*/
useEffect(() => {
  async function loadMessages() {
    if (!activeConvo) return;
    try {
      const res = await api.get(`/api/conversations/${activeConvo._id}/messages`);
      
      setActiveConvo((prev) => ({
        ...prev,
        messages: res.data,
      }));
    } catch (err) {
      console.error("Failed to load messages:", err);
    }
  }

  loadMessages();
}, [activeConvo?._id]);


  return (
    <div className="chat-layout">
      <Sidebar
        conversations={conversations}
        activeConvo={activeConvo}
        setActiveConvo={setActiveConvo}
      />

      <ChatWindow
        conversation={activeConvo}
        user={user}
      />
    </div>
  );
}
