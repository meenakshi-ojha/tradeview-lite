"use client";

import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

const KEY = "tradeview-lite-theme";

// Dark is the default and is what the server renders. This runs while the HTML
// is still being parsed, so a visitor who chose light never sees a dark flash.
// See node_modules/next/dist/docs/01-app/02-guides/preventing-flash-before-hydration.md
export function ThemeScript() {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{
        __html: `try{if(localStorage.getItem("${KEY}")==="light")document.documentElement.classList.remove("dark")}catch(e){}`,
      }}
    />
  );
}

export function ThemeToggle() {
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label="Switch between light and dark theme"
      onClick={() => {
        const dark = document.documentElement.classList.toggle("dark");
        try {
          localStorage.setItem(KEY, dark ? "dark" : "light");
        } catch {
          // Storage can be blocked; the theme still changes for this visit.
        }
      }}
    >
      <Sun className="hidden dark:block" aria-hidden="true" />
      <Moon className="dark:hidden" aria-hidden="true" />
    </Button>
  );
}
