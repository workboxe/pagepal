"use client";

import { Lottie } from "lottie-react";
import { BellIcon, CheckIcon, ClockIcon, DocumentTextIcon, InboxIcon, PrinterIcon } from "@heroicons/react/24/outline";
import { animations } from "./animations";

const icons = { empty: InboxIcon, print: PrinterIcon, done: CheckIcon, wait: ClockIcon, document: DocumentTextIcon, notice: BellIcon };
export type Art = keyof typeof icons;

// Shows the Lottie file registered for a name, or an icon until one is added.
export function Illustration({ name, size = 112, inverted }: { name: Art; size?: number; inverted?: boolean }) {
  const animation = animations[name];
  if (animation) return <Lottie src={animation} autoplay loop style={{ width: size, height: size }} />;
  const Icon = icons[name];
  return (
    <span className={`grid place-items-center rounded-full ${inverted ? "bg-primary-content/15 text-primary-content" : "bg-primary/10 text-primary"}`} style={{ width: size, height: size }}>
      <Icon style={{ width: size * 0.42, height: size * 0.42 }} strokeWidth={1.25} />
    </span>
  );
}
