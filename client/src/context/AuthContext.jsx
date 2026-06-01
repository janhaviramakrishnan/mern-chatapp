import { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem("token") || null);
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("user") || "null")
  );

  // Keep axios instance ready
  const api = axios.create({
    baseURL: "http://localhost:5000",
    headers: {
      Authorization: token ? `Bearer ${token}` : "",
    },
  });

  // Save user + token to localStorage whenever changed
  useEffect(() => {
    if (token) localStorage.setItem("token", token);
    else localStorage.removeItem("token");

    if (user) localStorage.setItem("user", JSON.stringify(user));
    else localStorage.removeItem("user");
  }, [token, user]);

  // ============================
  // 🔐 LOGIN
  // ============================
  const login = async (email, password) => {
    try {
      const res = await axios.post("http://localhost:5000/api/auth/login", {
        email,
        password,
      });

      if (!res.data?.token || !res.data?.user) return false;

      setToken(res.data.token);
      setUser(res.data.user);

      return true; // VERY IMPORTANT
    } catch (err) {
      console.error("Login error:", err.response?.data || err);
      return false;
    }
  };

  // ============================
  // 📝 REGISTER
  // ============================
  const register = async (name, email, password) => {
    try {
      const res = await axios.post("http://localhost:5000/api/auth/register", {
        name,
        email,
        password,
      });

      if (!res.data?.token || !res.data?.user) return false;

      setToken(res.data.token);
      setUser(res.data.user);

      return true;
    } catch (err) {
      console.error("Register error:", err.response?.data || err);
      return false;
    }
  };

  // ============================
  // 🚪 LOGOUT
  // ============================
  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.clear();
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        login,
        register,
        logout,
        api,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
