"use client";

import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react";
import { useTheme } from "next-themes";

import { Button } from "@/components/ui/button";
import { useFeedback } from "@/hooks/use-feedback";
import { useMounted } from "@/hooks/use-mounted";

const THEME_OPTIONS = [
  { id: "system", label: "System theme", icon: MonitorIcon },
  { id: "light", label: "Light theme", icon: SunIcon },
  { id: "dark", label: "Dark theme", icon: MoonIcon },
] as const;

export function FooterThemeSwitcher() {
  const { theme, setTheme } = useTheme();
  const mounted = useMounted();
  const feedback = useFeedback("toggle");

  return (
    <div
      role="group"
      aria-label="Color theme"
      className="inline-flex w-fit items-center gap-0.5 rounded-lg border border-border p-0.5"
    >
      {THEME_OPTIONS.map(({ id, label, icon: Icon }) => {
        const active = mounted && theme === id;
        return (
          <Button
            key={id}
            type="button"
            variant={active ? "secondary" : "ghost"}
            size="icon-xs"
            aria-label={label}
            aria-pressed={active}
            data-sound="custom"
            onClick={() => {
              feedback("toggle");
              setTheme(id);
            }}
          >
            <Icon />
          </Button>
        );
      })}
    </div>
  );
}
