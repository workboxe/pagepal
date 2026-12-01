// The card layout and form parts used by the sign in screens.
import { Lock, type LucideIcon } from "lucide-react-native";
import { useRef, useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, TextInput, type TextInputProps } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import { Box, Icon, Input, Press, T } from "./base";

export function AuthLayout({ icon, title, subtitle, footer, children }: {
  icon: LucideIcon; title: string; subtitle: string; footer?: React.ReactNode; children: React.ReactNode;
}) {
  const { top, bottom } = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "web" ? undefined : "padding"}>
      <ScrollView keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ flexGrow: 1, justifyContent: "center", paddingHorizontal: 16, paddingTop: top + 32, paddingBottom: bottom + 32 }}>
        <Box c="mb-8 items-center">
          <Box c="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary">
            <Icon as={icon} c="h-7 w-7 text-primary-foreground" />
          </Box>
          <T c="text-center text-3xl font-bold tracking-tight">{title}</T>
          <T c="mt-2 text-center text-base text-muted-foreground">{subtitle}</T>
        </Box>
        <Box c="rounded-2xl border border-border bg-white p-8 shadow-sm">{children}</Box>
        {footer && <Box c="mt-6 items-center">{footer}</Box>}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export const FormError = ({ message }: { message: string }) =>
  message ? (
    <Box c="mb-4 rounded-lg bg-destructive/10 p-3" accessibilityRole="alert"><T c="text-sm text-destructive">{message}</T></Box>
  ) : null;

export function Field({ label, icon, right, ...input }: TextInputProps & { label: string; icon: LucideIcon; right?: React.ReactNode }) {
  const [focused, setFocused] = useState(false);
  return (
    <Box c="mb-4 gap-2">
      <Box c="flex items-center justify-between">
        <T c="text-sm font-medium">{label}</T>
        {right}
      </Box>
      <Box c={`flex h-12 items-center gap-3 rounded-md border bg-white px-3 shadow-sm ${focused ? "border-primary" : "border-border"}`}>
        <Icon as={icon} c="h-4 w-4 text-muted-foreground" />
        <Input c="h-12 flex-1 text-base" accessibilityLabel={label} autoCapitalize="none" autoCorrect={false}
          onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} {...input} />
      </Box>
    </Box>
  );
}

export const PasswordField = (props: Omit<React.ComponentProps<typeof Field>, "icon">) => (
  <Field icon={Lock} placeholder="••••••••" secureTextEntry {...props} />
);

export function Submit({ label, busyLabel, busy, disabled, onPress }: {
  label: string; busyLabel?: string; busy?: boolean; disabled?: boolean; onPress: () => void;
}) {
  return (
    <Press c="flex h-12 items-center justify-center gap-2 rounded-md bg-primary shadow-sm" disabled={busy || disabled} onPress={onPress}
      style={busy || disabled ? { opacity: 0.5 } : undefined}>
      {busy && <ActivityIndicator size="small" color="#ffffff" />}
      <T c="text-sm font-medium text-primary-foreground">{busy && busyLabel ? busyLabel : label}</T>
    </Press>
  );
}

export function GoogleButton({ onPress, label = "Continue with Google" }: { onPress: () => void; label?: string }) {
  return (
    <Press c="flex h-12 items-center justify-center gap-4 rounded-md border border-border bg-white shadow-sm" onPress={onPress}>
      <Svg width={20} height={20} viewBox="0 0 24 24">
        <Path fill="#4285F4" d="M22.6 12.2c0-.8-.1-1.5-.2-2.2H12v4.3h5.9a5 5 0 0 1-2.2 3.3v2.8h3.6c2.1-1.9 3.3-4.8 3.3-8.2z" />
        <Path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.8c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.9A11 11 0 0 0 12 23z" />
        <Path fill="#FBBC05" d="M5.8 14.1a6.6 6.6 0 0 1 0-4.2V7H2.1a11 11 0 0 0 0 10z" />
        <Path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.6l3.1-3.1A11 11 0 0 0 2.1 7l3.7 2.9C6.7 7.3 9.1 5.4 12 5.4z" />
      </Svg>
      <T c="text-sm font-medium">{label}</T>
    </Press>
  );
}

export const OrDivider = () => (
  <Box c="my-6 flex items-center gap-3">
    <Box c="h-0 flex-1 border-t border-border" />
    <T c="text-xs uppercase text-muted-foreground">or</T>
    <Box c="h-0 flex-1 border-t border-border" />
  </Box>
);

export function LinkText({ label, onPress, c = "text-sm font-medium" }: { label: string; onPress: () => void; c?: string }) {
  return <T c={`${c} text-primary`} accessibilityRole="link" onPress={onPress}>{label}</T>;
}

// Six boxes for a one time code, backed by a single hidden field.
export function CodeInput({ value, onChange }: { value: string; onChange: (next: string) => void }) {
  const field = useRef<React.ComponentRef<typeof TextInput>>(null);
  return (
    <Press accessibilityLabel="Verification code" onPress={() => field.current?.focus()} c="flex justify-center">
      {Array.from({ length: 6 }, (_, i) => (
        <Box key={i} c={`flex h-11 w-11 items-center justify-center border bg-white ${i === Math.min(value.length, 5) ? "border-primary" : "border-border"}`}
          style={{ marginLeft: i ? -1 : 0, borderTopLeftRadius: i ? 0 : 14, borderBottomLeftRadius: i ? 0 : 14, borderTopRightRadius: i === 5 ? 14 : 0, borderBottomRightRadius: i === 5 ? 14 : 0 }}>
          <T c="text-base font-medium">{value[i] ?? ""}</T>
        </Box>
      ))}
      <TextInput ref={field} value={value} autoFocus keyboardType="number-pad" textContentType="oneTimeCode" autoComplete="one-time-code"
        maxLength={6} onChangeText={(text) => onChange(text.replace(/\D/g, ""))} caretHidden
        style={{ position: "absolute", opacity: 0, width: "100%", height: "100%" }} />
    </Press>
  );
}
