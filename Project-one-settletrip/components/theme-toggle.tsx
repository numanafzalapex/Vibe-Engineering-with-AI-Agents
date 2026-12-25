"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

export function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.dataset.theme === "dark");
  }, []);

  function toggle() {
    const next = dark ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    localStorage.setItem("settletrip-theme", next);
    setDark(next === "dark");
  }

  return <button className="theme-toggle" onClick={toggle}>{dark ? <Moon size={15} /> : <Sun size={15} />}<span>{dark ? "Dark" : "Light"}</span></button>;
}
