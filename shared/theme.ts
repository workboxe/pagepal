// Single source for colour and shape. The web theme CSS is generated from this file.
// Sky blue (primary), tangerine (accent) and white. Use "info", a deeper sky, for coloured text on light surfaces.
export const palette = {
  light: {
    background: "#F8FAFC",
    surface: "#FFFFFF",
    muted: "#EEF2F7",
    border: "#E2E8F0",
    text: "#0F172A",
    textMuted: "#5B6B82",
    primary: "#0EA5E9",
    onPrimary: "#FFFFFF",
    accent: "#F97316",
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
    primary: "#38BDF8",
    onPrimary: "#082F49",
    accent: "#FB923C",
    onAccent: "#431407",
    success: "#4ADE80",
    warning: "#FACC15",
    danger: "#F87171",
    info: "#38BDF8",
  },
};

export type Palette = (typeof palette)["light"];

export const radius = { card: 24, inner: 16, area: 24, full: 999 };

export const onboardingColors = [
  { background: "#0EA5E9", text: "#FFFFFF" },
  { background: "#F97316", text: "#FFFFFF" },
  { background: "#0369A1", text: "#FFFFFF" },
];
