import { router } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import { KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Box, Icon, Press, T } from "./base";

export const goBack = (fallback: string) => (router.canGoBack() ? router.back() : router.replace(fallback));

export function Header({ title, subtitle, right, fallback = "/" }: {
  title: string; subtitle?: string; right?: React.ReactNode; fallback?: string;
}) {
  const { top } = useSafeAreaInsets();
  return (
    <Box c="flex items-center gap-3 border-b border-border/60 bg-background px-5 py-3" style={{ paddingTop: top + 12 }}>
      <Press accessibilityLabel="Go back" onPress={() => goBack(fallback)}
        c="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-white">
        <Icon as={ArrowLeft} c="h-[18px] w-[18px] text-slate-600" />
      </Press>
      <Box c="min-w-0 flex-1">
        <T c="truncate text-[15px] font-bold">{title}</T>
        {!!subtitle && <T c="truncate text-[11.5px] text-muted-foreground">{subtitle}</T>}
      </Box>
      {right}
    </Box>
  );
}

// A page: header, scrolling content and an optional footer that stays in reach.
export function Screen({ header, footer, children }: { header?: React.ReactNode; footer?: React.ReactNode; children: React.ReactNode }) {
  const { top, bottom } = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "web" ? undefined : "padding"}>
      {header}
      <ScrollView keyboardShouldPersistTaps="handled" style={footer ? { flexGrow: 0 } : { flex: 1 }}
        contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 20, paddingTop: header ? 0 : top, paddingBottom: 24 }}>
        {children}
      </ScrollView>
      {footer && <Box c="border-t border-border bg-background px-5 py-3" style={{ paddingBottom: 12 + bottom }}>{footer}</Box>}
    </KeyboardAvoidingView>
  );
}
