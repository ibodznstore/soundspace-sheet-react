"use client";

import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { ThemeProvider as SCThemeProvider } from "styled-components";

const lightTheme = {
  name: "light",
  bg: "#f5f5f5",
  bgCard: "#ffffff",
  bgNav: "#ffffff",
  text: "#11181c",
  textSecondary: "#687076",
  border: "#e4e4e7",
  accent: "#006FEE",
  accentHover: "#005bc4",
  danger: "#f31260",
  success: "#17c964",
  warning: "#f5a524",
  starFill: "#f5a524",
  starEmpty: "#e4e4e7",
  content1: "#ffffff",
  content2: "#f4f4f5",
  content3: "#e4e4e7",
  content4: "#d4d4d8",
};

const darkTheme = {
  name: "dark",
  bg: "#000000",
  bgCard: "#18181b",
  bgNav: "#18181b",
  text: "#ECEDEE",
  textSecondary: "#9ba1a6",
  border: "rgba(255, 255, 255, 0.15)",
  accent: "#006FEE",
  accentHover: "#338ef7",
  danger: "#f31260",
  success: "#17c964",
  warning: "#f5a524",
  starFill: "#f5a524",
  starEmpty: "#3f3f46",
  content1: "#18181b",
  content2: "#27272a",
  content3: "#3f3f46",
  content4: "#52525b",
};

const themes = { light: lightTheme, dark: darkTheme };

function resolveTheme(preference) {
  if (preference === "light" || preference === "dark") return preference;
  if (typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: light)").matches) {
    return "light";
  }
  return "dark";
}

const ThemeContext = createContext();

export function useTheme() {
  return useContext(ThemeContext);
}

export default function ThemeProvider({ children }) {
  const [preference, setPreference] = useState("system");
  const [resolved, setResolved] = useState("dark");

  useEffect(() => {
    const saved = localStorage.getItem("theme") || "system";
    setPreference(saved);
    setResolved(resolveTheme(saved));
  }, []);

  useEffect(() => {
    if (preference !== "system") return;
    const mql = window.matchMedia("(prefers-color-scheme: light)");
    const handler = () => setResolved(resolveTheme("system"));
    mql.addEventListener("change", handler);
    return () => mql.removeEventListener("change", handler);
  }, [preference]);

  const setMode = useCallback((pref) => {
    const p = ["light", "dark", "system"].includes(pref) ? pref : "system";
    setPreference(p);
    setResolved(resolveTheme(p));
    localStorage.setItem("theme", p);
  }, []);

  const toggleTheme = useCallback(() => {
    const next = resolved === "dark" ? "light" : "dark";
    setMode(next);
  }, [resolved, setMode]);

  return (
    <ThemeContext.Provider value={{ mode: resolved, preference, setMode, toggleTheme }}>
      <SCThemeProvider theme={themes[resolved]}>{children}</SCThemeProvider>
    </ThemeContext.Provider>
  );
}
