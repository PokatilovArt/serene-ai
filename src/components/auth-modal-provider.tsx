"use client";

import { createContext, useContext, useState, useCallback } from "react";
import { AuthModal } from "@/components/auth-modal";

type AuthMode = "login" | "register";

interface AuthModalContextValue {
  openAuthModal: (mode: AuthMode) => void;
}

const AuthModalContext = createContext<AuthModalContextValue | null>(null);

export function useAuthModal() {
  const ctx = useContext(AuthModalContext);
  if (!ctx) throw new Error("useAuthModal must be used within AuthModalProvider");
  return ctx;
}

export function AuthModalProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<AuthMode>("login");

  const openAuthModal = useCallback((m: AuthMode) => {
    setMode(m);
    setOpen(true);
  }, []);

  return (
    <AuthModalContext.Provider value={{ openAuthModal }}>
      {children}
      <AuthModal open={open} onOpenChange={setOpen} mode={mode} onModeChange={setMode} />
    </AuthModalContext.Provider>
  );
}
