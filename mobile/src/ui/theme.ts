import { Platform } from "react-native";
import { appColors } from "@shared/theme";

export const colors: Record<string, string> = {
  ...appColors,
  white: "#ffffff", black: "#000000",
  "slate-50": "#f8fafc", "slate-100": "#f1f5f9", "slate-200": "#e2e8f0", "slate-300": "#cbd5e1", "slate-400": "#94a3b8",
  "slate-500": "#64748b", "slate-600": "#475569", "slate-700": "#334155", "slate-800": "#1e293b", "slate-900": "#0f172a",
  "slate-950": "#020617",
  "emerald-50": "#ecfdf5", "emerald-200": "#a7f3d0", "emerald-600": "#059669", "emerald-700": "#047857",
  "amber-50": "#fffbeb", "amber-200": "#fde68a", "amber-400": "#fbbf24", "amber-600": "#d97706", "amber-700": "#b45309",
  "amber-800": "#92400e", "amber-900": "#78350f",
  "orange-50": "#fff7ed", "orange-500": "#f97316", "orange-600": "#ea580c",
  "rose-50": "#fff1f2", "rose-200": "#fecdd3", "rose-500": "#f43f5e", "rose-600": "#e11d48",
  "teal-50": "#f0fdfa", "teal-200": "#99f6e4", "teal-600": "#0d9488", "teal-700": "#0f766e",
  "blue-50": "#eff6ff", "blue-200": "#bfdbfe", "blue-600": "#2563eb", "blue-700": "#1d4ed8",
  "violet-50": "#f5f3ff", "violet-200": "#ddd6fe", "violet-600": "#7c3aed", "violet-700": "#6d28d9",
  "indigo-50": "#eef2ff", "indigo-200": "#c7d2fe", "indigo-700": "#4338ca",
};

export const font = {
  regular: "PlusJakartaSans_400Regular",
  medium: "PlusJakartaSans_500Medium",
  semibold: "PlusJakartaSans_600SemiBold",
  bold: "PlusJakartaSans_700Bold",
  extrabold: "PlusJakartaSans_800ExtraBold",
  mono: Platform.select({ ios: "Menlo", web: "ui-monospace, Menlo, monospace", default: "monospace" }),
};

export const columnWidth = 480;
