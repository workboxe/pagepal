import { router, useLocalSearchParams } from "expo-router";
import { CircleCheck, MapPin, TriangleAlert } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { date, money, time } from "@/data/format";
import { useAccount } from "@/data/store";
import { Box, Icon, Press, T } from "@/ui/base";
import { Button } from "@/ui/kit";
import { Screen } from "@/ui/screen";

export default function Result() {
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const { orders } = useAccount();
  const { top } = useSafeAreaInsets();
  const order = orders.find((o) => o.id === orderId);

  if (!order) {
    return (
      <Box c="flex-1 items-center justify-center px-6">
        <Box c="flex h-16 w-16 items-center justify-center rounded-full bg-rose-50"><Icon as={TriangleAlert} c="h-7 w-7 text-rose-500" /></Box>
        <T c="mt-5 text-xl font-extrabold">Payment not completed</T>
        <T c="mt-2 max-w-[18rem] text-center text-[12.5px] leading-relaxed text-muted-foreground">
          We could not take this payment. Nothing was reserved from your wallet.
        </T>
        <Press c="mt-6 rounded-2xl bg-primary px-5 py-3" onPress={() => router.replace("/print/review")}>
          <T c="text-xs font-bold text-primary-foreground">Back to review</T>
        </Press>
      </Box>
    );
  }
  const queued = order.status === "queued";
  const track = () => {
    router.dismissTo("/");
    router.push(`/orders/${order.id}`);
  };

  return (
    <Screen>
      <Box c="flex-1">
      <Box c="items-center px-1 pt-12" style={{ marginTop: top ? 0 : 8 }}>
        <Box c="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50"><Icon as={CircleCheck} c="h-8 w-8 text-emerald-600" /></Box>
        <T c="mt-5 text-xl font-extrabold">Payment successful</T>
        <T c="mt-1.5 text-[12.5px] text-muted-foreground">{money(order.quote.total)} reserved from your wallet</T>
        <T c="mt-1 text-[11px] font-semibold text-slate-400">{order.reference}</T>
      </Box>
      <Box c="mt-7 rounded-2xl border border-border bg-white p-4">
        <Box c="flex items-center gap-2">
          <Icon as={MapPin} c="h-4 w-4 text-slate-400" />
          <T c="text-[12.5px] font-semibold">{order.shopName}</T>
        </Box>
        <T c="mt-2 text-[11.5px] leading-relaxed text-muted-foreground">
          {queued
            ? "This order is paid and queued. The shop's acceptance window is closed right now, so it stays in the queue until the next window opens."
            : "This order is paid and waiting for the shop to accept. You'll get a notification the moment it does."}
        </T>
        {!!order.deadline && (
          <Box c="mt-2 rounded-xl bg-amber-50 px-3 py-2">
            <T c="text-[11px] font-medium text-amber-700">Acceptance closes {time(order.deadline)} today</T>
          </Box>
        )}
        {queued && !!order.opensAt && (
          <Box c="mt-2 rounded-xl bg-slate-50 px-3 py-2">
            <T c="text-[11px] font-medium text-slate-600">Next acceptance window opens {date(order.opensAt)} at {time(order.opensAt)}</T>
          </Box>
        )}
      </Box>
      </Box>
      <Box c="gap-2 pb-4 pt-8">
        <Button label="Track this order" onPress={track} />
        <Button label="Back to home" c="border border-border bg-white" text="text-slate-700" onPress={() => router.dismissTo("/")} />
      </Box>
    </Screen>
  );
}
