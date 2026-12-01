import { router } from "expo-router";
import { Bell, BellRing, CheckCheck, Megaphone, PackageCheck, Wallet } from "lucide-react-native";
import { useEffect } from "react";
import { ago } from "@/data/format";
import { useAccount } from "@/data/store";
import { Box, Icon, Press, T } from "@/ui/base";
import { EmptyState, TextLink } from "@/ui/kit";
import { Header, Screen } from "@/ui/screen";
import { useToast } from "@/ui/toast";

const icons = { order: PackageCheck, payment: Wallet, promo: Megaphone, system: BellRing };

export default function Notifications() {
  const { notices, dispatch } = useAccount();
  const toast = useToast();
  const unread = notices.some((n) => !n.read);

  // Opening the list counts as reading it, after a moment to see what is new.
  useEffect(() => {
    if (!unread) return;
    const timer = setTimeout(() => dispatch({ type: "readAll" }), 2500);
    return () => clearTimeout(timer);
  }, [unread, notices.length, dispatch]);

  const readAll = () => {
    dispatch({ type: "readAll" });
    toast("All caught up");
  };

  return (
    <Screen header={
      <Header title="Notifications" subtitle="Order updates and student offers" right={
        <Press c="flex items-center gap-1 rounded-xl border border-border px-2.5 py-1.5" onPress={readAll}>
          <Icon as={CheckCheck} c="h-3 w-3 text-slate-600" />
          <T c="text-[10.5px] font-semibold text-slate-600">Read all</T>
        </Press>
      } />
    }>
      <Box c="mt-4 gap-2">
        {notices.length === 0 && <EmptyState icon={Bell} title="Nothing yet" body="Order updates, payment receipts and pickup reminders will land here." />}
        {notices.map((notice) => (
          <Press key={notice.id} onPress={() => notice.orderId && router.push(`/orders/${notice.orderId}`)}
            c={`flex w-full items-start gap-3 rounded-2xl border p-3.5 ${notice.read ? "border-border/70 bg-white" : "border-primary/25 bg-primary/3"}`}>
            <Box c={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${notice.read ? "bg-slate-100" : "bg-primary/10"}`}>
              <Icon as={icons[notice.type]} c={`h-4 w-4 ${notice.read ? "text-slate-500" : "text-primary"}`} />
            </Box>
            <Box c="min-w-0 flex-1">
              <Box c="flex items-center gap-1.5">
                <T c="truncate text-[12.5px] font-bold">{notice.title}</T>
                {!notice.read && <Box c="h-1.5 w-1.5 shrink-0 rounded-full bg-orange-500" />}
              </Box>
              <T c="mt-0.5 text-[11.5px] leading-relaxed text-muted-foreground">{notice.body}</T>
              <T c="mt-1 text-[10px] text-slate-400">{ago(notice.createdAt)}</T>
            </Box>
          </Press>
        ))}
      </Box>
      <Box c="mt-4 items-center"><TextLink label="Notification settings" onPress={() => router.push("/settings")} /></Box>
    </Screen>
  );
}
