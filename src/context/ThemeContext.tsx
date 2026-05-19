"use client";

import { ReactNode, createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { updateUserTheme, type UserProfile } from "@/lib/firestore";

export type AppTheme = NonNullable<UserProfile["theme"]>;

const themes: AppTheme[] = ["dark", "blue", "white"];
const storageKey = "dnyansagar-theme";

type ThemeContextValue = {
  theme: AppTheme;
  themes: AppTheme[];
  setTheme: (theme: AppTheme) => void;
};

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

function getInitialTheme(): AppTheme {
  if (typeof window === "undefined") return "dark";
  const stored = window.localStorage.getItem(storageKey);
  if (stored === "light") return "white";
  return themes.includes(stored as AppTheme) ? (stored as AppTheme) : "dark";
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const { user, profile } = useAuth();
  const [theme, setThemeState] = useState<AppTheme>(getInitialTheme);
  const syncedUserRef = useRef<string | null>(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem(storageKey, theme);
  }, [theme]);

  useEffect(() => {
    if (!user?.uid || syncedUserRef.current === user.uid) return;
    syncedUserRef.current = user.uid;
    if (profile?.theme && themes.includes(profile.theme) && profile.theme !== theme) {
      setThemeState(profile.theme);
    }
  }, [profile?.theme, theme, user?.uid]);

  const setTheme = useCallback(
    (nextTheme: AppTheme) => {
      setThemeState(nextTheme);
      if (user) {
        updateUserTheme(user.uid, nextTheme).catch(() => undefined);
      }
    },
    [user],
  );

  const value = useMemo(() => ({ theme, themes, setTheme }), [setTheme, theme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used within ThemeProvider");
  return context;
}
