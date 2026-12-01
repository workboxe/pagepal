import * as Sharing from "expo-sharing";
import { Check, FileText, Store, X } from "lucide-react-native";
import { Linking, Platform } from "react-native";
import { date, money, plural } from "@/data/format";
import { shops } from "@/data/seed";
import { active, waiting } from "@/data/status";
import { useAccount } from "@/data/store";
import type { Order, OrderDoc, OrderStatus, ShopAction } from "@/data/types";
import { Box, Icon, Press, T } from "@/ui/base";
import { EmptyState, StatusPill } from "@/ui/kit";
import { Header, Screen } from "@/ui/screen";
import { useToast } from "@/ui/toast";
import { font } from "@/ui/theme";

const nextStep: Partial<Record<OrderStatus, { action: ShopAction; label: string }>> = {
  queued: { action: "accept", label: "Accept order" },
  awaiting_acceptance: { action: "accept", label: "Accept order" },
  accepted: { action: "printing", label: "Start printing" },
  printing: { action: "finishing", label: "Move to finishing" },
  finishing: { action: "ready", label: "Mark ready for pickup" },
  ready: { action: "complete", label: "Mark picked up" },
};

function DocumentRow({ doc }: { doc: OrderDoc }) {
  const toast = useToast();
  const open = async () => {
    try {
      if (Platform.OS === "web") await Linking.openURL(doc.uri);
      else await Sharing.shareAsync(doc.uri, { mimeType: "application/pdf", UTI: "com.adobe.pdf" });
    } catch {
      toast("This file could not be opened", true);
    }
  };
  return (
    <Box c="flex items-center gap-2">
      <Icon as={FileText} c="h-3.5 w-3.5 text-slate-400" />
      <T c="min-w-0 flex-1 truncate text-[11.5px] text-slate-600">{doc.name}</T>
      <T c="text-[10px] text-slate-400">{doc.pages} pg</T>
      {!!doc.uri && <Press hitSlop={8} onPress={open}><T c="text-[10.5px] font-semibold text-primary">Open</T></Press>}
    </Box>
  );
}

function Job({ order, student, onMove }: { order: Order; student: string; onMove: (action: ShopAction) => void }) {
  const step = nextStep[order.status];
  const config = order.config;
  return (
    <Box c="rounded-2xl border border-border bg-white p-4">
      <Box c="flex items-start justify-between gap-2">
        <Box c="min-w-0 flex-1">
          <T c="truncate text-[13px] font-bold">{order.reference}</T>
          <T c="mt-0.5 text-[10.5px] text-slate-400">{student} · {date(order.createdAt)}</T>
        </Box>
        <StatusPill status={order.status} />
      </Box>
      <Box c="mt-2 gap-1.5">{order.documents.map((doc) => <DocumentRow key={doc.id} doc={doc} />)}</Box>
      <Box c="mt-2.5 gap-1 border-t border-border/60 pt-2.5">
        <Box c="flex justify-between gap-3">
          <T c="text-[11px] text-slate-500">{config.color === "color" ? "Colour" : "B&W"} · {plural(config.copies, "copy", "copies")}</T>
          <T c="text-[11px] font-bold">{money(order.quote.total)}</T>
        </Box>
        <Box c="flex justify-between gap-3">
          <T c="text-[11px] text-slate-500">{config.sides === "double" ? "Double-sided" : "Single-sided"} · {config.paperSize}</T>
          <T c="text-[11px] text-slate-500">{config.binding === "none" ? "No binding" : `${config.binding} binding`}</T>
        </Box>
      </Box>
      {!!order.instructions && (
        <Box c="mt-2 rounded-lg bg-amber-50 px-2.5 py-1.5"><T c="text-[10.5px] leading-relaxed text-amber-800">{order.instructions}</T></Box>
      )}
      {!!order.pickupCode && (
        <T c="mt-2 text-[10.5px] text-slate-500">
          Pickup code <T c="text-[10.5px] font-bold text-slate-700" style={{ fontFamily: font.mono, fontWeight: "700" }}>{order.pickupCode}</T>
        </T>
      )}
      <Box c="mt-3 flex gap-2">
        {step && (
          <Press c="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary py-2.5" onPress={() => onMove(step.action)}>
            <Icon as={Check} c="h-3.5 w-3.5 text-primary-foreground" />
            <T c="text-[11.5px] font-bold text-primary-foreground">{step.label}</T>
          </Press>
        )}
        {waiting.includes(order.status) && (
          <Press c="flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5" onPress={() => onMove("reject")}>
            <Icon as={X} c="h-3.5 w-3.5 text-rose-600" />
            <T c="text-[11.5px] font-semibold text-rose-600">Decline</T>
          </Press>
        )}
      </Box>
    </Box>
  );
}

export default function ShopConsole() {
  const { user, state, dispatch } = useAccount();
  const toast = useToast();
  if (!user) return null;
  const admin = user.role === "admin";
  const queue = state.orders.filter((order) =>
    active.includes(order.status) && (admin || shops.find((s) => s.id === order.shopId)?.ownerEmail === user.email));

  return (
    <Screen header={<Header title="Shop console" subtitle={admin ? "All partner shops" : "Your shop orders"} fallback="/profile" />}>
      <Box c="mt-4 rounded-2xl bg-slate-900 p-4">
        <T c="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/60">Live queue</T>
        <T c="mt-1 text-[26px] font-extrabold text-white">{queue.length}</T>
        <T c="mt-1 text-[11px] text-white/60">Orders that need a shop action right now</T>
      </Box>
      <Box c="mt-4 gap-3">
        {queue.length === 0 && <EmptyState icon={Store} title="Queue is clear" body="New orders for your shop will appear here the moment a student pays." />}
        {queue.map((order) => (
          <Job key={order.id} order={order} student={state.users.find((u) => u.id === order.userId)?.fullName || "Student"}
            onMove={(action) => { dispatch({ type: "shop", orderId: order.id, action, at: Date.now() }); toast("Order updated"); }} />
        ))}
      </Box>
    </Screen>
  );
}
