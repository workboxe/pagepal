// Turns the utility class names used by the reference design into native styles,
// so each screen can keep the same sizes, spacing and colours.
import type { TextStyle, ViewStyle } from "react-native";
import { colors, font } from "./theme";

export type Style = ViewStyle & TextStyle;

const sizes: Record<string, [number, number]> = {
  xs: [12, 16], sm: [14, 20], base: [16, 24], lg: [18, 28], xl: [20, 28], "2xl": [24, 32], "3xl": [30, 36],
};
const weights: Record<string, string> = {
  normal: font.regular, medium: font.medium, semibold: font.semibold, bold: font.bold, extrabold: font.extrabold,
};
const radii: Record<string, number> = { "": 4, sm: 12, md: 14, lg: 16, xl: 12, "2xl": 16, "3xl": 24, full: 9999 };
const leadings: Record<string, number> = { none: 1, tight: 1.25, snug: 1.375, normal: 1.5, relaxed: 1.625 };
const trackings: Record<string, number> = { tight: -0.025, wide: 0.025 };
const shadows: Record<string, string> = {
  "shadow-sm": "0px 1px 2px rgba(0,0,0,0.05)",
  shadow: "0px 1px 3px rgba(0,0,0,0.1)",
  "shadow-lg": "0px 10px 15px -3px rgba(0,0,0,0.1)",
};
const spacing: Record<string, string[]> = {
  p: ["padding"], px: ["paddingHorizontal"], py: ["paddingVertical"], pt: ["paddingTop"], pb: ["paddingBottom"],
  pl: ["paddingLeft"], pr: ["paddingRight"], m: ["margin"], mx: ["marginHorizontal"], my: ["marginVertical"],
  mt: ["marginTop"], mb: ["marginBottom"], ml: ["marginLeft"], mr: ["marginRight"], gap: ["gap"],
  "gap-x": ["columnGap"], "gap-y": ["rowGap"], "space-y": ["rowGap"], w: ["width"], h: ["height"],
  "min-w": ["minWidth"], "max-w": ["maxWidth"], "min-h": ["minHeight"], "max-h": ["maxHeight"],
  top: ["top"], left: ["left"], right: ["right"], bottom: ["bottom"], inset: ["top", "left", "right", "bottom"],
  "inset-x": ["left", "right"],
};
const spacingPattern = new RegExp(`^(-?)(${Object.keys(spacing).sort((a, b) => b.length - a.length).join("|")})-(.+)$`);

function length(value: string): number | `${number}%` | "auto" | undefined {
  if (value === "full") return "100%";
  if (value === "auto") return "auto";
  const exact = /^\[(-?[\d.]+)(px|rem)?\]$/.exec(value);
  if (exact) return Number(exact[1]) * (exact[2] === "rem" ? 16 : 1);
  const steps = Number(value);
  return Number.isFinite(steps) ? steps * 4 : undefined;
}

export function colour(name: string): string | undefined {
  const [base, alpha] = name.split("/");
  const hex = base.startsWith("[#") ? base.slice(1, -1) : colors[base];
  if (!hex) return undefined;
  if (!alpha) return hex;
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${Number(alpha) / 100})`;
}

function build(classes: string): Style {
  const out: Record<string, unknown> = {};
  const list = classes.split(/\s+/).filter(Boolean);
  let leading: number | undefined;
  let tracking: number | undefined;
  if ((list.includes("flex") || list.includes("inline-flex")) && !list.includes("flex-col")) out.flexDirection = "row";

  for (const name of list) {
    let match: RegExpExecArray | null;
    if (name === "flex-col") out.flexDirection = "column";
    else if (name === "flex-wrap") out.flexWrap = "wrap";
    else if (name === "flex-1") { out.flexGrow = 1; out.flexShrink = 1; out.flexBasis = 0; }
    else if (name === "shrink-0") out.flexShrink = 0;
    else if ((match = /^items-(start|end|center)$/.exec(name))) out.alignItems = match[1] === "center" ? "center" : `flex-${match[1]}`;
    else if ((match = /^justify-(start|end|center|between)$/.exec(name))) {
      out.justifyContent = match[1] === "center" ? "center" : match[1] === "between" ? "space-between" : `flex-${match[1]}`;
    } else if (name === "self-center") out.alignSelf = "center";
    else if (name === "self-start") out.alignSelf = "flex-start";
    else if (name === "absolute" || name === "relative") out.position = name;
    else if (name === "overflow-hidden") out.overflow = "hidden";
    else if (name === "aspect-[3/4]") out.aspectRatio = 3 / 4;
    else if (name.startsWith("opacity-")) out.opacity = Number(name.slice(8)) / 100;
    else if (name.startsWith("z-")) out.zIndex = Number(name.slice(2));
    else if (shadows[name]) out.boxShadow = shadows[name];
    else if (name.startsWith("shadow-[")) out.boxShadow = name.slice(8, -1).replace(/_/g, " ");
    else if ((match = /^rounded(?:-(tl|tr|bl|br))?(?:-(sm|md|lg|xl|2xl|3xl|full|\[(\d+)px\]))?$/.exec(name))) {
      const corner = match[1] ? { tl: "TopLeft", tr: "TopRight", bl: "BottomLeft", br: "BottomRight" }[match[1]] : "";
      out[`border${corner}Radius`] = match[3] ? Number(match[3]) : radii[match[2] ?? ""];
    } else if (name === "border-dashed") out.borderStyle = "dashed";
    else if ((match = /^border(?:-(t|b|l|r))?(?:-(\d))?$/.exec(name))) {
      const side = match[1] ? { t: "Top", b: "Bottom", l: "Left", r: "Right" }[match[1]] : "";
      out[`border${side}Width`] = match[2] ? Number(match[2]) : 1;
      out.borderColor ??= colors.border;
    } else if (name.startsWith("border-")) out.borderColor = colour(name.slice(7)) ?? out.borderColor;
    else if (name.startsWith("bg-")) out.backgroundColor = colour(name.slice(3)) ?? out.backgroundColor;
    else if (name.startsWith("fill-")) out.fill = colour(name.slice(5));
    else if ((match = /^text-\[([\d.]+)px\]$/.exec(name))) out.fontSize = Number(match[1]);
    else if (name === "text-center" || name === "text-right" || name === "text-left") out.textAlign = name.slice(5);
    else if (name.startsWith("text-")) {
      const size = sizes[name.slice(5)];
      if (size) { out.fontSize = size[0]; out.lineHeight = size[1]; }
      else out.color = colour(name.slice(5)) ?? out.color;
    } else if (name === "font-mono") out.fontFamily = font.mono;
    else if (name.startsWith("font-")) { if (out.fontFamily !== font.mono) out.fontFamily = weights[name.slice(5)]; else out.fontWeight = "700"; }
    else if (name.startsWith("leading-")) leading = leadings[name.slice(8)];
    else if ((match = /^tracking-(?:\[(-?[\d.]+)em\]|(tight|wide))$/.exec(name))) tracking = match[1] ? Number(match[1]) : trackings[match[2]];
    else if (name === "uppercase" || name === "capitalize") out.textTransform = name;
    else if ((match = spacingPattern.exec(name))) {
      const value = length(match[3]);
      if (value !== undefined) for (const key of spacing[match[2]]) out[key] = match[1] && typeof value === "number" ? -value : value;
    }
  }

  const size = out.fontSize as number | undefined;
  if (size) {
    if (leading) out.lineHeight = Math.round(size * leading);
    else out.lineHeight ??= Math.round(size * 1.5);
    if (tracking) out.letterSpacing = tracking * size;
  }
  return out as Style;
}

const cache = new Map<string, Style>();

export function tw(...parts: (string | false | undefined | null)[]): Style {
  const classes = parts.filter(Boolean).join(" ");
  let style = cache.get(classes);
  if (!style) cache.set(classes, (style = build(classes)));
  return style;
}
