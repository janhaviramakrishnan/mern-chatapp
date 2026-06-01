import "./Sidebar.css";
import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext.jsx";

export default function Sidebar({ conversations, activeConvo, setActiveConvo }) {
  const { api, user } = useAuth();
  const [users, setUsers] = useState([]);

  // Load ALL users (except me)
  useEffect(() => {
    const loadUsers = async () => {
      try {
        const res = await api.get("/api/users");
        setUsers(res.data);
      } catch (err) {
        console.error("Failed to load users", err);
      }
    };
    loadUsers();
  }, [api]);

  // Start a conversation when clicking a user
  const startConversation = async (otherUser) => {
    try {
      const res = await api.post("/api/conversations", {
        userId: otherUser._id,
      });
      setActiveConvo(res.data);
    } catch (err) {
      console.error("Failed to start conversation", err);
    }
  };

  return (
    <div className="sidebar">
      <div className="sidebar-header">Chats</div>

      {/* USERS LIST */}
      <div className="sidebar-section-header">Users</div>
      <div className="sidebar-list">
        {users.map((u) => (
          <div
            className="sidebar-item"
            key={u._id}
            onClick={() => startConversation(u)}
          >
            <div className="name">{u.name}</div>
            <div className="email">{u.email}</div>
          </div>
        ))}
      </div>

      {/* CONVERSATIONS LIST */}
      <div className="sidebar-section-header">Conversations</div>
      <div className="sidebar-list">
        {conversations.length === 0 && (
          <div className="empty">No conversations yet</div>
        )}

        {conversations.map((c) => {
          const other = c.members.find((m) => m._id !== user.id);
          return (
            <div
              className={`sidebar-item ${
                activeConvo?._id === c._id ? "active" : ""
              }`}
              key={c._id}
              onClick={() => setActiveConvo(c)}
            >
              <div className="name">{other?.name}</div>
              <div className="email">{other?.email}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
