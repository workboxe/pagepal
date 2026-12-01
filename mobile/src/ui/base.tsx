import type { LucideIcon } from "lucide-react-native";
import {
  Platform, Pressable, Text, TextInput, View,
  type PressableProps, type StyleProp, type TextInputProps, type TextProps, type TextStyle, type ViewProps, type ViewStyle,
} from "react-native";
import { colour, tw } from "./tw";
import { colors, font } from "./theme";

export function Box({ c = "", style, ...rest }: ViewProps & { c?: string }) {
  return <View style={[tw(c), style]} {...rest} />;
}

export function T({ c = "", style, ...rest }: TextProps & { c?: string }) {
  const clamp = /(?:^|\s)(truncate|line-clamp-2)(?:\s|$)/.exec(c)?.[1];
  return (
    <Text numberOfLines={clamp ? (clamp === "truncate" ? 1 : 2) : undefined}
      style={[{ color: colors.foreground, fontFamily: font.regular, flexShrink: 1 }, tw(c), style]} {...rest} />
  );
}

type PressProps = Omit<PressableProps, "style" | "children"> & {
  c?: string; style?: StyleProp<ViewStyle>; children?: React.ReactNode;
};

export function Press({ c = "", style, disabled, ...rest }: PressProps) {
  return (
    <Pressable accessibilityRole="button" disabled={disabled}
      style={({ pressed }) => [tw(c), pressed && { opacity: 0.8, transform: [{ scale: 0.99 }] }, style]} {...rest} />
  );
}

export function Icon({ as: Glyph, c = "h-4 w-4", stroke = 2 }: { as: LucideIcon; c?: string; stroke?: number }) {
  const style = tw(c);
  return <Glyph size={Number(style.width ?? 16)} color={(style.color as string) ?? colors.foreground}
    fill={(style as { fill?: string }).fill ?? "none"} strokeWidth={stroke} style={tw(c.replace(/\b(h|w|text|fill)-\S+/g, ""))} />;
}

export function Input({ c = "", style, ...rest }: TextInputProps & { c?: string }) {
  const { lineHeight, ...look } = tw(c);
  return (
    <TextInput placeholderTextColor={colour("slate-400")}
      style={[
        { color: colors.foreground, fontFamily: font.regular, minWidth: 0 }, look,
        Platform.OS === "web" && ({ outlineStyle: "none" } as unknown as TextStyle),
        style,
      ]} {...rest} />
  );
}
