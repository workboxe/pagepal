import { router, usePathname } from "expo-router";
import { House, ReceiptText, ScanLine, User, Wallet } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Box, Icon, Press, T } from "./base";

const items = [
  { to: "/", label: "Home", icon: House },
  { to: "/orders", label: "Orders", icon: ReceiptText },
  { to: "/scan", label: "Scan", icon: ScanLine },
  { to: "/wallet", label: "Wallet", icon: Wallet },
  { to: "/profile", label: "Profile", icon: User },
] as const;

const hidden = ["/scan", "/print", "/onboarding", "/mfa"];

export function BottomBar() {
  const path = usePathname();
  const { bottom } = useSafeAreaInsets();
  if (hidden.some((prefix) => path.startsWith(prefix))) return null;
  return (
    <Box c="flex items-end justify-between border-t border-border/70 bg-white px-4 pt-2" style={{ paddingBottom: bottom + 8 }}>
      {items.map((item) => {
        const here = item.to === "/" ? path === "/" : path.startsWith(item.to);
        if (item.to === "/scan") {
          return (
            <Press key={item.to} accessibilityLabel="Scan a document" onPress={() => router.push(item.to)}
              c="flex w-16 flex-col items-center gap-1" style={{ marginTop: -24 }}>
              <Box c="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary shadow-[0px_10px_15px_-3px_rgba(36,99,235,0.3)]">
                <Icon as={item.icon} c="h-6 w-6 text-primary-foreground" stroke={2.2} />
              </Box>
              <T c="text-[11px] font-semibold text-primary">{item.label}</T>
            </Press>
          );
        }
        return (
          <Press key={item.to} accessibilityRole="link" accessibilityState={{ selected: here }} c="flex w-16 flex-col items-center gap-1 rounded-xl py-1.5"
            onPress={() => router.navigate(item.to)}>
            <Icon as={item.icon} c={`h-[22px] w-[22px] ${here ? "text-primary" : "text-slate-400"}`} stroke={here ? 2.4 : 1.9} />
            <T c={`text-[11px] ${here ? "font-semibold text-primary" : "font-medium text-slate-400"}`}>{item.label}</T>
          </Press>
        );
      })}
    </Box>
  );
}
