// Single source for colour and shape. The web theme CSS is generated from this file.
export const palette = {
  light: {
    background: "#F8FAFC",
    surface: "#FFFFFF",
    muted: "#EEF2F7",
    border: "#E2E8F0",
    text: "#0F172A",
    textMuted: "#5B6B82",
    primary: "#2563EB",
    onPrimary: "#FFFFFF",
    accent: "#C2540A",
    onAccent: "#FFFFFF",
    success: "#15803D",
    warning: "#A16207",
    danger: "#B91C1C",
    info: "#0369A1",
  },
  dark: {
    background: "#0A101D",
    surface: "#111A2C",
    muted: "#1A253A",
    border: "#26334B",
    text: "#EEF2F8",
    textMuted: "#9AA9C0",
    primary: "#6B9BFF",
    onPrimary: "#08142B",
    accent: "#FB8C3C",
    onAccent: "#1F0E02",
    success: "#4ADE80",
    warning: "#FACC15",
    danger: "#F87171",
    info: "#38BDF8",
  },
};

export type Palette = (typeof palette)["light"];

export const radius = { card: 24, inner: 16, area: 24, full: 999 };

export const onboardingColors = [
  { background: "#1E40AF", text: "#FFFFFF" },
  { background: "#C2540A", text: "#FFFFFF" },
  { background: "#0F172A", text: "#FFFFFF" },
];
