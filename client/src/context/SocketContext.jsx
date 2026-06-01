import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { io } from "socket.io-client";
import { useAuth } from "./AuthContext.jsx";

const SocketCtx = createContext(null);
export const useSocket = () => useContext(SocketCtx);

export function SocketProvider({ children }) {
  const { token } = useAuth();
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    if (!token) {
      if (socket) socket.disconnect();
      setSocket(null);
      return;
    }

    const s = io(import.meta.env.VITE_SOCKET_URL, {
      auth: { token }
    });

    // ⭐ make socket available globally for debugging
    window.socket = s;

    setSocket(s);

    return () => s.disconnect();
  }, [token]);

  return (
    <SocketCtx.Provider value={{ socket }}>
      {children}
    </SocketCtx.Provider>
  );
}
