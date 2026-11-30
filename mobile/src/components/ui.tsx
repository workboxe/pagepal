import { router } from "expo-router";
import { Children, createContext, useCallback, useContext, useRef, useState } from "react";
import {
  Image, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View,
  type StyleProp, type TextInputProps, type TextProps, type ViewStyle,
} from "react-native";
import {
  AdjustmentsHorizontalIcon, ArrowLeftIcon, CheckIcon, ChevronDownIcon, ChevronRightIcon, MagnifyingGlassIcon, MinusIcon, PlusIcon, XMarkIcon,
} from "react-native-heroicons/outline";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { brand } from "@shared/data";
import { initials } from "@shared/format";
import type { Tone } from "@shared/labels";
import { radius } from "@shared/theme";
import { useTheme } from "@/theme";
import { column } from "./frame";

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

export function Screen({ title, back, right, children, footer, center, top = true, scroll = true }: {
  title?: string; back?: boolean; right?: React.ReactNode; children: React.ReactNode; footer?: React.ReactNode;
  center?: boolean; top?: boolean; scroll?: boolean;
}) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const goBack = () => (router.canGoBack() ? router.back() : router.replace("/home"));
  const backButton = <IconButton label="Back" onPress={goBack}><ArrowLeftIcon size={20} color={colors.text} /></IconButton>;
  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ flex: 1, paddingTop: top ? insets.top : 0 }}>
        {back ? (
          // Equal side slots keep the title in the true centre.
          <View style={styles.header}>
            <View style={styles.headerSide}>{backButton}</View>
            <Txt size={17} weight="semibold" center style={{ flex: 1 }} numberOfLines={1}>{title}</Txt>
            <View style={[styles.headerSide, { alignItems: "flex-end" }]}>{right}</View>
          </View>
        ) : (title || right) ? (
          <View style={styles.header}>
            <Txt size={26} weight="bold" style={{ flex: 1 }} numberOfLines={1}>{title}</Txt>
            {right}
          </View>
        ) : null}
        {scroll ? (
          <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}
            contentContainerStyle={[styles.content, center && { flexGrow: 1, justifyContent: "center" }, { paddingBottom: footer ? 24 : 32 + (back ? insets.bottom : 0) }]}>
            {children}
          </ScrollView>
        ) : <View style={{ flex: 1 }}>{children}</View>}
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
    ghost: ["transparent", colors.info, "transparent"],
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
  const { colors } = useTheme();
  return (
    <View style={{ gap: 12 }}>
      <Row style={{ justifyContent: "space-between" }}>
        <Txt size={17} weight="semibold">{title}</Txt>
        {action && onAction && <Pressable onPress={onAction} hitSlop={12} accessibilityRole="button"><Txt weight="semibold" size={14} color={colors.info}>{action}</Txt></Pressable>}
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
          <Icon size={22} color={colors.info} />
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

type Option<T> = readonly [T, string];

// Equal width choices in one track. Use for two to four short options.
export function Segmented<T extends string>({ value, options, onChange, label }: {
  value: T; options: readonly Option<T>[]; onChange: (value: T) => void; label?: string;
}) {
  const { colors } = useTheme();
  return (
    <View style={{ gap: 10 }}>
      {label && <Txt size={14} weight="medium">{label}</Txt>}
      <View style={[styles.track, { backgroundColor: colors.muted }]}>
        {options.map(([id, text]) => {
          const active = id === value;
          return (
            <Pressable key={id} accessibilityRole="button" accessibilityState={{ selected: active }} onPress={() => onChange(id)}
              style={[styles.segment, active && { backgroundColor: colors.primary }]}>
              <Txt size={14} weight="semibold" center numberOfLines={1} color={active ? colors.onPrimary : colors.textMuted}>{text}</Txt>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

// A vertical list with one tick. Used inside sheets.
export function Options<T extends string>({ value, options, onChange }: {
  value: T; options: readonly Option<T>[]; onChange: (value: T) => void;
}) {
  const { colors } = useTheme();
  return (
    <View>
      {options.map(([id, text], index) => (
        <Pressable key={id} accessibilityRole="radio" accessibilityState={{ checked: id === value }} onPress={() => onChange(id)}
          style={({ pressed }) => [styles.menuRow, { borderTopWidth: index ? 1 : 0, borderTopColor: colors.border, opacity: pressed ? 0.6 : 1 }]}>
          <Txt weight={id === value ? "semibold" : "regular"} style={{ flex: 1 }}>{text}</Txt>
          <View style={{ width: 22 }}>{id === value && <CheckIcon size={22} color={colors.info} strokeWidth={2.25} />}</View>
        </Pressable>
      ))}
    </View>
  );
}

export function Sheet({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: React.ReactNode }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={open} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <View style={{ flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(3,7,18,0.55)" }}>
        <Pressable style={{ flex: 1 }} onPress={onClose} accessibilityLabel="Close" />
        <View style={[styles.sheet, column, { backgroundColor: colors.surface, paddingBottom: Math.max(insets.bottom, 20) }]}>
          <View style={[styles.header, { paddingTop: 20 }]}>
            <View style={styles.headerSide} />
            <Txt size={17} weight="semibold" center style={{ flex: 1 }}>{title}</Txt>
            <View style={[styles.headerSide, { alignItems: "flex-end" }]}>
              <IconButton label="Close" onPress={onClose}><XMarkIcon size={20} color={colors.text} /></IconButton>
            </View>
          </View>
          <ScrollView bounces={false} contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 8, paddingBottom: 8, gap: 20 }}>{children}</ScrollView>
        </View>
      </View>
    </Modal>
  );
}

// A settings row that opens its choices in a sheet. Place inside <Group>.
export function Select<T extends string>({ label, value, options, onChange }: {
  label: string; value: T; options: readonly Option<T>[]; onChange: (value: T) => void;
}) {
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Pressable accessibilityRole="button" onPress={() => setOpen(true)} style={({ pressed }) => [styles.menuRow, { opacity: pressed ? 0.6 : 1 }]}>
        <Txt muted>{label}</Txt>
        <Txt weight="semibold" numberOfLines={1} style={{ flex: 1, textAlign: "right" }}>{options.find(([id]) => id === value)?.[1]}</Txt>
        <ChevronDownIcon size={18} color={colors.textMuted} />
      </Pressable>
      <Sheet open={open} title={label} onClose={() => setOpen(false)}>
        <Options value={value} options={options} onChange={(next) => { onChange(next); setOpen(false); }} />
      </Sheet>
    </>
  );
}

// One card with dividers between its rows.
export function Group({ children }: { children: React.ReactNode }) {
  const { colors } = useTheme();
  return (
    <Card style={{ paddingVertical: 4, gap: 0 }}>
      {Children.toArray(children).map((child, index) => (
        <View key={index} style={{ borderTopWidth: index ? 1 : 0, borderTopColor: colors.border }}>{child}</View>
      ))}
    </Card>
  );
}

// Search field with an optional filter button beside it.
export function SearchBar({ value, onChange, placeholder, onFilter, filtered }: {
  value: string; onChange: (value: string) => void; placeholder: string; onFilter?: () => void; filtered?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <Row gap={10}>
      <View style={[styles.search, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <MagnifyingGlassIcon size={20} color={colors.textMuted} />
        <TextInput accessibilityLabel={placeholder} placeholder={placeholder} placeholderTextColor={colors.textMuted} value={value} onChangeText={onChange}
          autoCorrect={false} returnKeyType="search" style={[styles.searchInput, { color: colors.text }]} />
        {!!value && <Pressable onPress={() => onChange("")} hitSlop={10} accessibilityRole="button" accessibilityLabel="Clear search"><XMarkIcon size={18} color={colors.textMuted} /></Pressable>}
      </View>
      {onFilter && (
        <Pressable accessibilityRole="button" accessibilityLabel={filtered ? "Filters, changed" : "Filters"} onPress={onFilter}
          style={({ pressed }) => [styles.filter, { backgroundColor: filtered ? colors.primary : colors.surface, borderColor: filtered ? colors.primary : colors.border, opacity: pressed ? 0.6 : 1 }]}>
          <AdjustmentsHorizontalIcon size={22} color={filtered ? colors.onPrimary : colors.text} />
        </Pressable>
      )}
    </Row>
  );
}

export function Avatar({ name, size = 48 }: { name: string; size?: number }) {
  const { colors } = useTheme();
  return (
    <View style={{ width: size, height: size, borderRadius: radius.full, backgroundColor: colors.muted, alignItems: "center", justifyContent: "center" }}>
      <Txt size={Math.round(size * 0.34)} weight="bold" color={colors.info}>{initials(name)}</Txt>
    </View>
  );
}

// Equal columns of centred figures.
export function Stats({ items }: { items: { label: string; value: string; tone?: string; onPress?: () => void }[] }) {
  const { colors } = useTheme();
  return (
    <Card style={{ flexDirection: "row", paddingHorizontal: 8, paddingVertical: 18, gap: 0 }}>
      {items.map((item, index) => (
        <Pressable key={item.label} disabled={!item.onPress} onPress={item.onPress}
          style={({ pressed }) => ({ flex: 1, alignItems: "center", gap: 4, paddingHorizontal: 6, borderLeftWidth: index ? 1 : 0, borderLeftColor: colors.border, opacity: pressed ? 0.6 : 1 })}>
          <Txt size={19} weight="bold" center numberOfLines={1} adjustsFontSizeToFit color={item.tone}>{item.value}</Txt>
          <Txt size={12} muted center numberOfLines={1}>{item.label}</Txt>
        </Pressable>
      ))}
    </Card>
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
          style={{ width: 44, textAlign: "center", fontFamily: font.bold, fontSize: 17, color: colors.text }} />
        <IconButton label={`More ${label}`} onPress={() => onChange(Math.min(max, value + 1))}><PlusIcon size={18} color={colors.text} /></IconButton>
      </Row>
    </Row>
  );
}

// Browsers colour the thumb of a switched on toggle through a separate prop.
const webSwitch = Platform.OS === "web" ? { activeThumbColor: "#FFFFFF" } : null;

export function Toggle({ label, hint, value, onChange }: { label: string; hint?: string; value: boolean; onChange: (value: boolean) => void }) {
  const { colors } = useTheme();
  return (
    <Row style={{ justifyContent: "space-between" }} gap={20}>
      <View style={{ flex: 1 }}>
        <Txt weight="medium">{label}</Txt>
        {hint && <Txt size={13} muted>{hint}</Txt>}
      </View>
      <Switch accessibilityLabel={label} value={value} onValueChange={onChange} trackColor={{ true: colors.primary, false: colors.border }} thumbColor="#FFFFFF" {...webSwitch} />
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
  header: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 24, paddingTop: 12, paddingBottom: 8, minHeight: 62 },
  headerSide: { width: 44 },
  track: { flexDirection: "row", borderRadius: radius.full, padding: 4, gap: 4 },
  segment: { flex: 1, minHeight: 40, borderRadius: radius.full, alignItems: "center", justifyContent: "center", paddingHorizontal: 8 },
  sheet: { maxHeight: "82%", borderTopLeftRadius: radius.card, borderTopRightRadius: radius.card },
  search: { flex: 1, flexDirection: "row", alignItems: "center", gap: 10, minHeight: 52, borderWidth: 1, borderRadius: radius.full, paddingHorizontal: 18 },
  searchInput: { flex: 1, minWidth: 0, fontSize: 15, fontFamily: "Inter_400Regular", paddingVertical: 12 },
  filter: { width: 52, height: 52, borderRadius: radius.full, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  content: { paddingHorizontal: 20, paddingTop: 12, gap: 20 },
  footer: { paddingHorizontal: 24, paddingTop: 16, gap: 10, borderTopWidth: 1 },
  iconButton: { width: 42, height: 42, borderRadius: radius.full, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  button: { flexDirection: "row", gap: 8, alignItems: "center", justifyContent: "center", borderRadius: radius.full, borderWidth: 1 },
  input: { minHeight: 54, borderWidth: 1, paddingHorizontal: 22, fontSize: 16, fontFamily: "Inter_400Regular" },
  card: { borderRadius: radius.card, borderWidth: 1, padding: 20, gap: 14 },
  menuRow: { flexDirection: "row", alignItems: "center", gap: 14, paddingVertical: 16 },
  toast: { position: "absolute", left: 24, right: 24, alignItems: "center" },
  toastBody: { borderRadius: radius.full, paddingHorizontal: 20, paddingVertical: 12 },
});
