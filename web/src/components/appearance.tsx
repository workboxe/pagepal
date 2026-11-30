"use client";

import { ComputerDesktopIcon, MoonIcon, SunIcon } from "@heroicons/react/24/outline";
import { useStore, type Appearance } from "./providers";
import { Card } from "./ui";

const choices: { id: Appearance; label: string; icon: typeof SunIcon }[] = [
  { id: "system", label: "Device", icon: ComputerDesktopIcon },
  { id: "light", label: "Light", icon: SunIcon },
  { id: "dark", label: "Dark", icon: MoonIcon },
];

export function AppearanceCard() {
  const { appearance, setAppearance } = useStore();
  return (
    <Card title="Appearance">
      <div className="flex flex-wrap gap-3">
        {choices.map(({ id, label, icon: Icon }) => (
          <button key={id} aria-pressed={appearance === id} onClick={() => setAppearance(id)}
            className={`btn px-6 ${appearance === id ? "btn-primary" : ""}`}>
            <Icon className="size-5" /> {label}
          </button>
        ))}
      </div>
    </Card>
  );
}
