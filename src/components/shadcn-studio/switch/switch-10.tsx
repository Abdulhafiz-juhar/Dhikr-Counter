"use client";

import { useId } from "react";
import { Switch } from "@/components/ui/switch";
import { SunIcon, MoonIcon } from "lucide-react";
import { useTheme } from "@/contexts/ThemeProvider";

const SwitchDualIconLabelDemo = () => {
  const id = useId();
  const { theme, toggle } = useTheme();

  return (
    <div
      className="group inline-flex items-center gap-2"
      data-state={theme == "dark" ? "checked" : "unchecked"}
    >
      <span
        id={`${id}-light`}
        className="group-data-checked:text-muted-foreground/70 cursor-pointer text-left text-sm font-medium"
        aria-controls={id}
        onClick={() => toggle}
      >
        <SunIcon className="size-4" aria-hidden="true" />
      </span>
      <Switch
        id={id}
        checked={theme === "dark"}
        onCheckedChange={toggle}
        aria-labelledby={`${id}-dark ${id}-light`}
        aria-label="Toggle between dark and light mode"
      />
      <span
        id={`${id}-dark`}
        className="group-data-unchecked:text-muted-foreground/70 cursor-pointer text-right text-sm font-medium"
        aria-controls={id}
        onClick={() => toggle}
      >
        <MoonIcon className="size-4" aria-hidden="true" />
      </span>
    </div>
  );
};

export default SwitchDualIconLabelDemo;
