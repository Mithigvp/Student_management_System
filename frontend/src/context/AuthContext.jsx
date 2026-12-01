import { createContext, useContext, useEffect, useState, useCallback } from "react";
import * as auth from "../services/authService.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // true while we check the cookie session at startup

  // Restore the session (the HTTP-only cookie is sent automatically)
  useEffect(() => {
    auth.getMe()
      .then((res) => setUser(res.data))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  // The API helper fires this when any request returns 401 (session expired)
  useEffect(() => {
    const onExpired = () => setUser(null);
    window.addEventListener("auth:expired", onExpired);
    return () => window.removeEventListener("auth:expired", onExpired);
  }, []);

  const login = useCallback(async (credentials) => {
    const res = await auth.login(credentials);
    setUser(res.data);
    return res; // contains redirectTo
  }, []);

  const logout = useCallback(async () => {
    try { await auth.logoutRequest(); } catch (e) { /* cookie may already be gone */ }
    setUser(null);
  }, []);

  const value = { user, setUser, loading, login, logout, isAdmin: user?.role === "admin", isStudent: user?.role === "student" };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
export const homePathFor = (user) => (user?.role === "admin" ? "/admin/dashboard" : "/student/dashboard");
