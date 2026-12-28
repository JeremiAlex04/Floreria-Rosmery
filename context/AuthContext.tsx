"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

import { api, type User } from "@/lib/api-client";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signOut: () => Promise<void>;
  setUser: (user: User | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children, initialUser }: { children: React.ReactNode; initialUser: User | null }) => {
  const [user, setUser] = useState<User | null>(initialUser);


  useEffect(() => {
    localStorage.removeItem("auth_token");
    localStorage.removeItem("auth_user");
  }, []);

  const signOut = async () => {
    await api("session", { method: "DELETE" });
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading: false, signOut, setUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};
