import { router } from "expo-router";
import { createContext, useCallback, useContext, useRef, useState } from "react";
import {
  Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View,
  type StyleProp, type TextInputProps, type TextProps, type ViewStyle,
} from "react-native";
import { ArrowLeftIcon, ChevronRightIcon, MinusIcon, PlusIcon } from "react-native-heroicons/outline";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { brand } from "@shared/data";
import type { Tone } from "@shared/labels";
import { radius } from "@shared/theme";
import { useTheme } from "@/theme";

export const font = {
  regular: "Inter_400Regular", medium: "Inter_500Medium", semibold: "Inter_600SemiBold", bold: "Inter_700Bold",
};

type TxtProps = TextProps & {
  size?: number; weight?: keyof typeof font; muted?: boolean; color?: string; center?: boolean;
};

export function Txt({ size = 15, weight = "regular", muted, color, center, style, ...props }: TxtProps) {
  const { colors } = useTheme();
  return (
    <Text {...props} style={[{
      fontFamily: font[weight], fontSize: size, lineHeight: Math.round(size * (size > 24 ? 1.2 : 1.45)),
      color: color ?? (muted ? colors.textMuted : colors.text), textAlign: center ? "center" : "auto",
    }, style]} />
  );
}

export const useToneColor = () => {
  const { colors } = useTheme();
  return (tone: Tone) => ({
    neutral: colors.textMuted, info: colors.info, warning: colors.warning, success: colors.success, danger: colors.danger,
  })[tone];
};

export function Status({ label, size = 13 }: { label: { text: string; tone: Tone }; size?: number }) {
  const tone = useToneColor();
  return <Txt size={size} weight="semibold" color={tone(label.tone)}>{label.text}</Txt>;
}

export function Screen({ title, back, right, children, footer, scroll = true, top = true }: {
  title?: string; back?: boolean; right?: React.ReactNode; children: React.ReactNode; footer?: React.ReactNode;
  scroll?: boolean; top?: boolean;
}) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const header = (title || back || right) && (
    <View style={styles.header}>
      {back && <IconButton label="Back" onPress={() => (router.canGoBack() ? router.back() : router.replace("/home"))}><ArrowLeftIcon size={22} color={colors.text} /></IconButton>}
      <Txt size={back ? 19 : 26} weight="bold" style={{ flex: 1 }} numberOfLines={1}>{title}</Txt>
      {right}
    </View>
  );
  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ flex: 1, paddingTop: top ? insets.top : 0 }}>
        {header}
        {scroll ? (
          <ScrollView contentContainerStyle={[styles.content, { paddingBottom: footer ? 24 : 32 + insets.bottom }]} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            {children}
          </ScrollView>
        ) : <View style={[styles.content, { flex: 1 }]}>{children}</View>}
        {footer && (
          <View style={[styles.footer, { backgroundColor: colors.surface, borderTopColor: colors.border, paddingBottom: Math.max(insets.bottom, 16) }]}>{footer}</View>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

export function IconButton({ children, onPress, label }: { children: React.ReactNode; onPress: () => void; label: string }) {
  const { colors } = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={8}
      style={({ pressed }) => [styles.iconButton, { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.6 : 1 }]}>
      {children}
    </Pressable>
  );
}

type Variant = "primary" | "accent" | "outline" | "ghost" | "danger";

export function Button({ label, onPress, variant = "primary", disabled, small, icon, style }: {
  label: string; onPress: () => void; variant?: Variant; disabled?: boolean; small?: boolean;
  icon?: (color: string) => React.ReactNode; style?: StyleProp<ViewStyle>;
}) {
  const { colors } = useTheme();
  const look = {
    primary: [colors.primary, colors.onPrimary, colors.primary],
    accent: [colors.accent, colors.onAccent, colors.accent],
    outline: [colors.surface, colors.text, colors.border],
    ghost: ["transparent", colors.primary, "transparent"],
    danger: [colors.surface, colors.danger, colors.danger],
  }[variant];
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled }} disabled={disabled} onPress={onPress}
      style={({ pressed }) => [styles.button, {
        minHeight: small ? 40 : 54, paddingHorizontal: small ? 18 : 24, backgroundColor: look[0], borderColor: look[2],
        opacity: disabled ? 0.45 : pressed ? 0.75 : 1,
      }, style]}>
      {icon?.(look[1])}
      <Txt size={small ? 14 : 16} weight="semibold" color={look[1]}>{label}</Txt>
    </Pressable>
  );
}

export function Input({ label, multiline, style, ...props }: TextInputProps & { label?: string }) {
  const { colors } = useTheme();
  return (
    <View style={{ gap: 8 }}>
      {label && <Txt size={14} weight="medium">{label}</Txt>}
      <TextInput accessibilityLabel={label} placeholderTextColor={colors.textMuted} multiline={multiline} {...props}
        style={[styles.input, {
          backgroundColor: colors.surface, borderColor: colors.border, color: colors.text,
          borderRadius: multiline ? radius.area : radius.full,
        }, multiline && { minHeight: 120, paddingTop: 16, textAlignVertical: "top" }, style]} />
    </View>
  );
}

export function Card({ children, onPress, style }: { children: React.ReactNode; onPress?: () => void; style?: StyleProp<ViewStyle> }) {
  const { colors } = useTheme();
  const base = [styles.card, { backgroundColor: colors.surface, borderColor: colors.border }, style];
  return onPress
    ? <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [base, pressed && { opacity: 0.7 }]}>{children}</Pressable>
    : <View style={base}>{children}</View>;
}

export function Row({ children, style, gap = 12 }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; gap?: number }) {
  return <View style={[{ flexDirection: "row", alignItems: "center", gap }, style]}>{children}</View>;
}

export function Detail({ label, value, strong }: { label: string; value: React.ReactNode; strong?: boolean }) {
  return (
    <Row style={{ alignItems: "flex-start", justifyContent: "space-between" }} gap={20}>
      <Txt muted={!strong} weight={strong ? "semibold" : "regular"} style={{ flexShrink: 1 }}>{label}</Txt>
      {typeof value === "string" || typeof value === "number"
        ? <Txt weight={strong ? "bold" : "medium"} size={strong ? 18 : 15} style={{ flexShrink: 1, textAlign: "right" }}>{value}</Txt>
        : value}
    </Row>
  );
}

export function Section({ title, action, onAction, children }: { title: string; action?: string; onAction?: () => void; children: React.ReactNode }) {
  return (
    <View style={{ gap: 14 }}>
      <Row style={{ justifyContent: "space-between" }}>
        <Txt size={17} weight="semibold">{title}</Txt>
        {action && onAction && <Pressable onPress={onAction} hitSlop={12} accessibilityRole="button"><Txt weight="semibold" size={14} color={undefined} muted>{action}</Txt></Pressable>}
      </Row>
      {children}
    </View>
  );
}

export function Menu({ items }: { items: { label: string; hint?: string; icon: React.ComponentType<{ size?: number; color?: string }>; onPress: () => void }[] }) {
  const { colors } = useTheme();
  return (
    <Card style={{ paddingVertical: 4, gap: 0 }}>
      {items.map(({ label, hint, icon: Icon, onPress }, index) => (
        <Pressable key={label} accessibilityRole="button" onPress={onPress}
          style={({ pressed }) => [styles.menuRow, { borderTopWidth: index ? 1 : 0, borderTopColor: colors.border, opacity: pressed ? 0.6 : 1 }]}>
          <Icon size={22} color={colors.primary} />
          <View style={{ flex: 1 }}>
            <Txt weight="medium">{label}</Txt>
            {hint && <Txt size={13} muted>{hint}</Txt>}
          </View>
          <ChevronRightIcon size={18} color={colors.textMuted} />
        </Pressable>
      ))}
    </Card>
  );
}

export function Chips<T extends string>({ value, options, onChange, label }: {
  value: T; options: readonly (readonly [T, string])[]; onChange: (value: T) => void; label?: string;
}) {
  const { colors } = useTheme();
  return (
    <View style={{ gap: 10 }}>
      {label && <Txt size={14} weight="medium">{label}</Txt>}
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
        {options.map(([id, text]) => {
          const active = id === value;
          return (
            <Pressable key={id} accessibilityRole="button" accessibilityState={{ selected: active }} onPress={() => onChange(id)}
              style={[styles.chip, { backgroundColor: active ? colors.primary : colors.surface, borderColor: active ? colors.primary : colors.border }]}>
              <Txt size={14} weight="semibold" color={active ? colors.onPrimary : colors.text}>{text}</Txt>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export function Stepper({ label, value, min = 1, max = 999, onChange }: {
  label: string; value: number; min?: number; max?: number; onChange: (value: number) => void;
}) {
  const { colors } = useTheme();
  return (
    <Row style={{ justifyContent: "space-between" }}>
      <Txt weight="medium">{label}</Txt>
      <Row gap={14}>
        <IconButton label={`Fewer ${label}`} onPress={() => onChange(Math.max(min, value - 1))}><MinusIcon size={18} color={colors.text} /></IconButton>
        <TextInput accessibilityLabel={label} keyboardType="number-pad" value={String(value)} selectTextOnFocus
          onChangeText={(text) => onChange(Math.min(max, Math.max(min, Number(text.replace(/\D/g, "")) || min)))}
          style={{ minWidth: 36, textAlign: "center", fontFamily: font.bold, fontSize: 17, color: colors.text }} />
        <IconButton label={`More ${label}`} onPress={() => onChange(Math.min(max, value + 1))}><PlusIcon size={18} color={colors.text} /></IconButton>
      </Row>
    </Row>
  );
}

export function Toggle({ label, hint, value, onChange }: { label: string; hint?: string; value: boolean; onChange: (value: boolean) => void }) {
  const { colors } = useTheme();
  return (
    <Row style={{ justifyContent: "space-between" }} gap={20}>
      <View style={{ flex: 1 }}>
        <Txt weight="medium">{label}</Txt>
        {hint && <Txt size={13} muted>{hint}</Txt>}
      </View>
      <Switch accessibilityLabel={label} value={value} onValueChange={onChange} trackColor={{ true: colors.primary, false: colors.border }} thumbColor="#FFFFFF" />
    </Row>
  );
}

export function ProgressBar({ value }: { value: number }) {
  const { colors } = useTheme();
  return (
    <View accessibilityRole="progressbar" accessibilityValue={{ now: Math.round(value * 100), min: 0, max: 100 }}
      style={{ height: 8, borderRadius: radius.full, backgroundColor: colors.muted, overflow: "hidden" }}>
      <View style={{ width: `${Math.round(value * 100)}%`, height: 8, borderRadius: radius.full, backgroundColor: colors.primary }} />
    </View>
  );
}

export function Logo({ size = 40, name = true }: { size?: number; name?: boolean }) {
  const { dark } = useTheme();
  const source = dark ? require("../../assets/brand/logo-dark.png") : require("../../assets/brand/logo-light.png");
  return (
    <Row gap={10}>
      <Image source={source} style={{ width: size, height: size }} accessibilityLabel={brand.name} />
      {name && <Txt size={20} weight="bold">{brand.name}</Txt>}
    </Row>
  );
}

const ToastContext = createContext<(message: string) => void>(() => {});
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [message, setMessage] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const show = useCallback((text: string) => {
    if (timer.current) clearTimeout(timer.current);
    setMessage(text);
    timer.current = setTimeout(() => setMessage(""), 2800);
  }, []);
  return (
    <ToastContext.Provider value={show}>
      {children}
      {!!message && (
        <View pointerEvents="none" accessibilityLiveRegion="polite" style={[styles.toast, { bottom: insets.bottom + 96 }]}>
          <View style={[styles.toastBody, { backgroundColor: colors.text }]}>
            <Txt size={14} weight="medium" color={colors.background} center>{message}</Txt>
          </View>
        </View>
      )}
    </ToastContext.Provider>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", gap: 14, paddingHorizontal: 24, paddingTop: 12, paddingBottom: 8 },
  content: { paddingHorizontal: 24, paddingTop: 16, gap: 24 },
  footer: { paddingHorizontal: 24, paddingTop: 16, gap: 10, borderTopWidth: 1 },
  iconButton: { width: 42, height: 42, borderRadius: radius.full, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  button: { flexDirection: "row", gap: 8, alignItems: "center", justifyContent: "center", borderRadius: radius.full, borderWidth: 1 },
  input: { minHeight: 54, borderWidth: 1, paddingHorizontal: 22, fontSize: 16, fontFamily: "Inter_400Regular" },
  card: { borderRadius: radius.card, borderWidth: 1, padding: 20, gap: 14 },
  menuRow: { flexDirection: "row", alignItems: "center", gap: 14, paddingVertical: 16 },
  chip: { borderRadius: radius.full, borderWidth: 1, paddingHorizontal: 18, minHeight: 42, justifyContent: "center" },
  toast: { position: "absolute", left: 24, right: 24, alignItems: "center" },
  toastBody: { borderRadius: radius.full, paddingHorizontal: 20, paddingVertical: 12 },
});
