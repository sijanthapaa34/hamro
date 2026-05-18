import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import type { LoginResponse } from "../types";

interface AuthCtx {
  user: LoginResponse | null;
  darkMode: boolean;
  login: (u: LoginResponse) => void;
  logout: () => void;
  toggleDark: () => void;
}

const AuthContext = createContext<AuthCtx>({
  user: null,
  darkMode: false,
  login: () => {},
  logout: () => {},
  toggleDark: () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<LoginResponse | null>(() => {
    const saved = localStorage.getItem("user");
    return saved ? JSON.parse(saved) : null;
  });

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem("darkMode") === "true";
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", darkMode ? "dark" : "light");
    localStorage.setItem("darkMode", String(darkMode));
  }, [darkMode]);

  const login = (u: LoginResponse) => {
    setUser(u);
    localStorage.setItem("user", JSON.stringify(u));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("user");
  };

  const toggleDark = () => setDarkMode((v) => !v);

  return (
    <AuthContext.Provider value={{ user, darkMode, login, logout, toggleDark }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
