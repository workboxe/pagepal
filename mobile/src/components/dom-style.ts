// Styles shared by the DOM components, which cannot use the phone components.
import type { CSSProperties } from "react";

export type DomColors = {
  background: string; surface: string; border: string; text: string; muted: string;
  primary: string; onPrimary: string; accent: string; onAccent: string; danger: string;
};

export const pill = (colors: DomColors, filled = false): CSSProperties => ({
  font: "inherit", fontSize: 14, fontWeight: 600, padding: "10px 18px", borderRadius: 999, cursor: "pointer",
  border: `1px solid ${filled ? colors.primary : colors.border}`,
  background: filled ? colors.primary : colors.surface, color: filled ? colors.onPrimary : colors.text,
});

export const domScreen = (colors: DomColors): CSSProperties => ({
  position: "absolute", inset: 0, overflowY: "auto", background: colors.background, color: colors.text,
  fontFamily: "system-ui, sans-serif", WebkitTapHighlightColor: "transparent",
});
