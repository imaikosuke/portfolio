// src/features/Navigation/NavigationToggleTheme.tsx
"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";

interface NavigationToggleThemeProps {
  onClick?: (() => void) | undefined;
}

export function NavigationToggleTheme({ onClick }: NavigationToggleThemeProps) {
  const t = useTranslations("navigation");
  const { setTheme, theme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
    if (onClick) onClick();
  };

  return (
    <button
      className="group text-muted-foreground hover:text-foreground relative flex items-center gap-3 rounded-lg px-4 py-3 transition-all"
      onClick={toggleTheme}
    >
      <span className="group-hover:bg-primary/5 absolute inset-0 -z-10 rounded-lg transition-colors" />
      {mounted ? (
        theme === "dark" ? (
          <Moon className="text-muted-foreground group-hover:text-foreground h-5 w-5" />
        ) : (
          <Sun className="text-muted-foreground group-hover:text-foreground h-5 w-5" />
        )
      ) : (
        <div className="h-5 w-5" />
      )}
      <span>{t("theme")}</span>
    </button>
  );
}
