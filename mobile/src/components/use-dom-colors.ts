import { useMemo } from "react";
import { useTheme } from "@/theme";
import type { DomColors } from "./dom-style";

// The theme in the shape the DOM components take. It only changes when the theme does.
export function useDomColors(): DomColors {
  const { colors } = useTheme();
  return useMemo(() => ({
    background: colors.background, surface: colors.surface, border: colors.border, text: colors.text, muted: colors.textMuted,
    primary: colors.info, onPrimary: colors.surface, accent: colors.accent, onAccent: colors.onAccent, danger: colors.danger,
  }), [colors]);
}
