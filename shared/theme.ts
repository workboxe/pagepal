// Single source for colour and shape. The web theme CSS is generated from this file.
// Blue (primary), tangerine (accent) and white, matching the approved mockups.
export const palette = {
  light: {
    background: "#F8FAFC",
    surface: "#FFFFFF",
    muted: "#F1F5F9",
    border: "#E1E7EF",
    text: "#0F1729",
    textMuted: "#65758B",
    primary: "#2563EB",
    onPrimary: "#FFFFFF",
    accent: "#F97316",
    onAccent: "#FFFFFF",
    success: "#0C8D62",
    warning: "#F59F0A",
    danger: "#DC2828",
    info: "#2563EB",
  },
  dark: {
    background: "#090E1A",
    surface: "#0E1525",
    muted: "#1D283A",
    border: "#222F44",
    text: "#F8FAFC",
    textMuted: "#94A3B8",
    primary: "#3C83F6",
    onPrimary: "#0F1729",
    accent: "#FA832E",
    onAccent: "#0F1729",
    success: "#4ADE80",
    warning: "#FACC15",
    danger: "#D02F2F",
    info: "#3C83F6",
  },
};

export type Palette = (typeof palette)["light"];

export const radius = { card: 24, inner: 16, area: 24, full: 999 };

export const onboardingColors = [
  { background: "#2563EB", text: "#FFFFFF" },
  { background: "#F97316", text: "#FFFFFF" },
  { background: "#0F1729", text: "#FFFFFF" },
];

// Colours of the student app.
export const appColors = {
  background: "#f8fafc",
  foreground: "#0f1729",
  card: "#ffffff",
  primary: "#2463eb",
  "primary-foreground": "#ffffff",
  border: "#e1e7ef",
  "muted-foreground": "#65758b",
  destructive: "#dc2828",
  backdrop: "#eef2f8",
};
