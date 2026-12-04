import { router, useLocalSearchParams } from "expo-router";
import * as Sharing from "expo-sharing";
import { Check, CircleX, Clock, FileText, LifeBuoy, MapPin, ReceiptText, Store } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Linking, Platform } from "react-native";
import { date, money, plural, time } from "@/data/format";
import { finishing } from "@/data/pricing";
import { closed, progress, statuses, waiting } from "@/data/status";
import { useAccount } from "@/data/store";
import type { Order, OrderDoc } from "@/data/types";
import { Box, Icon, Press, T } from "@/ui/base";
import { Button, Card, EmptyState, Line, StatusPill } from "@/ui/kit";
import { Header, Screen } from "@/ui/screen";
import { useToast } from "@/ui/toast";
import { font } from "@/ui/theme";

// Minutes and seconds left before the acceptance window closes.
function useCountdown(deadline?: number) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (!deadline) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [deadline]);
  const left = deadline ? deadline - now : 0;
  if (left <= 0) return "";
  return `${Math.floor(left / 60000)}:${String(Math.floor((left % 60000) / 1000)).padStart(2, "0")}`;
}

const Title = ({ children }: { children: string }) => <T c="text-[12.5px] font-bold">{children}</T>;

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
    <Box c="flex items-center gap-2.5">
      <Box c="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100"><Icon as={FileText} c="h-4 w-4 text-slate-500" /></Box>
      <T c="min-w-0 flex-1 truncate text-[12px] font-medium text-slate-700">{doc.name}</T>
      <T c="text-[10.5px] text-slate-400">{doc.pages} pg</T>
      {!!doc.uri && <Press hitSlop={8} onPress={open}><T c="text-[10.5px] font-semibold text-primary">Open</T></Press>}
    </Box>
  );
}

function Summary({ order }: { order: Order }) {
  const countdown = useCountdown(order.status === "awaiting_acceptance" ? order.deadline : undefined);
  const showCode = order.pickupCode && ["accepted", "printing", "finishing", "ready"].includes(order.status);
  return (
    <Card c="mt-4 p-4">
      <Box c="flex items-center justify-between">
        <StatusPill status={order.status} />
        <T c="text-[15px] font-extrabold">{money(order.quote.total)}</T>
      </Box>
      <T c="mt-2 text-[11.5px] text-muted-foreground">{statuses[order.status].hint}</T>
      <Box c="mt-3 flex items-start gap-2 rounded-xl bg-slate-50 px-3 py-2.5">
        <Icon as={Store} c="mt-0.5 h-4 w-4 text-slate-400" />
        <Box c="min-w-0 flex-1">
          <T c="truncate text-[12.5px] font-semibold">{order.shopName}</T>
          <Box c="mt-0.5 flex items-center gap-1">
            <Icon as={MapPin} c="h-3 w-3 text-muted-foreground" />
            <T c="truncate text-[11px] text-muted-foreground">{order.shopLocation}</T>
          </Box>
        </Box>
      </Box>
      {order.status === "awaiting_acceptance" && !!order.deadline && (
        <Box c="mt-2.5 flex items-center justify-between rounded-xl bg-amber-50 px-3 py-2.5">
          <T c="text-[11.5px] font-medium text-amber-800">Acceptance window closes</T>
          <T c="text-[12px] font-bold text-amber-900">{countdown || time(order.deadline)}</T>
        </Box>
      )}
      {order.status === "queued" && (
        <Box c="mt-2.5 rounded-xl bg-slate-100 px-3 py-2.5">
          <Box c="flex items-center gap-1.5">
            <Icon as={Clock} c="h-3.5 w-3.5 text-slate-700" />
            <T c="text-[11.5px] font-semibold text-slate-700">Queued for the next acceptance window</T>
          </Box>
          <T c="mt-1 text-[11px] leading-relaxed text-slate-500">
            {order.opensAt
              ? `The shop starts accepting orders ${date(order.opensAt)} at ${time(order.opensAt)}. Your payment stays reserved and the order does not expire overnight.`
              : "The shop is not accepting orders right now. Your order stays in the queue with your payment reserved."}
          </T>
        </Box>
      )}
      {showCode && (
        <Box c="mt-2.5 items-center rounded-xl border border-dashed border-primary/40 bg-primary/5 px-3 py-3">
          <T c="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-primary/70">Pickup code</T>
          <T selectable c="mt-1 text-[22px] font-extrabold text-primary" style={{ fontFamily: font.mono, letterSpacing: 4, fontWeight: "800" }}>
            {order.pickupCode}
          </T>
        </Box>
      )}
    </Card>
  );
}

export default function OrderDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { orders, dispatch, setDraft } = useAccount();
  const toast = useToast();
  const order = orders.find((o) => o.id === id);
  if (!order) {
    return (
      <Screen header={<Header title="Order" fallback="/orders" />}>
        <Box c="mt-4"><EmptyState icon={ReceiptText} title="Order not found" body="It is not on this account." /></Box>
      </Screen>
    );
  }
  const reached = progress.findIndex((p) => p.key === order.status);
  const config = order.config;
  const facts = [
    ["Print mode", config.color === "color" ? "Colour" : "Black & white"],
    ["Copies", `${config.copies}`],
    ["Sides", config.sides === "double" ? "Double-sided" : "Single-sided"],
    ["Paper", `${config.paperSize} · ${config.orientation === "portrait" ? "Portrait" : "Landscape"}`],
    ["Ranges", config.pageRanges || "All pages"],
    ["Finishing", finishing(config).replace(/^./, (letter) => letter.toUpperCase())],
  ];
  const cancel = () => {
    dispatch({ type: "cancel", orderId: order.id, at: Date.now() });
    toast("Order cancelled. Funds released to your wallet");
  };
  const again = () => {
    setDraft({
      documents: order.documents.map((d) => ({ id: d.id, name: d.name, pages: d.pages })),
      shopId: order.shopId, config: order.config, instructions: order.instructions,
    });
    router.push("/print/configure");
  };

  return (
    <Screen header={<Header title={order.reference} subtitle={date(order.createdAt)} fallback="/orders" />}>
      <Summary order={order} />
      <Card>
        <Title>Progress</Title>
        <Box c="mt-3">
          {progress.map((step, i) => {
            const done = reached >= i;
            return (
              <Box key={step.key} c="flex gap-3">
                <Box c="items-center">
                  <Box c={`flex h-5 w-5 items-center justify-center rounded-full border ${done ? "border-primary bg-primary" : "border-slate-200 bg-white"}`}>
                    {done && <Icon as={Check} c="h-3 w-3 text-white" />}
                  </Box>
                  {i < progress.length - 1 && <Box c={`h-7 w-px ${done ? "bg-primary/40" : "bg-slate-200"}`} />}
                </Box>
                <T c={`text-[12px] ${reached === i ? "font-bold" : done ? "font-medium text-slate-600" : "text-slate-400"}`}>{step.label}</T>
              </Box>
            );
          })}
        </Box>
      </Card>
      <Card>
        <Title>Documents</Title>
        <Box c="mt-2 gap-2">{order.documents.map((doc) => <DocumentRow key={doc.id} doc={doc} />)}</Box>
        <Box c="mt-3 flex flex-row flex-wrap border-t border-border/60 pt-3">
          {facts.map(([label, value]) => (
            <Box key={label} c="mb-1.5 pr-3" style={{ width: "50%" }}>
              <T c="text-[10px] uppercase tracking-wide text-slate-400">{label}</T>
              <T c="text-[11.5px] font-medium text-slate-700">{value}</T>
            </Box>
          ))}
        </Box>
        {!!order.instructions && (
          <Box c="mt-2.5 rounded-xl bg-slate-50 px-3 py-2"><T c="text-[11px] leading-relaxed text-slate-600">“{order.instructions}”</T></Box>
        )}
      </Card>
      <Card>
        <Title>Payment</Title>
        <Box c="mt-2 gap-1.5">
          {order.quote.items.map((item) => <Line key={item.key} label={item.label} value={money(item.amount)} />)}
          <Line label={order.quote.uploads ? `Platform fee (${plural(order.quote.uploads, "document")})` : "Platform fee"} value={money(order.quote.fee)} />
          <Box c="border-t border-border pt-2"><Line label="Total paid" value={money(order.quote.total)} c="text-[12.5px]" strong /></Box>
        </Box>
        <T c="mt-2 text-[10.5px] text-slate-400">
          Wallet · {order.paymentStatus === "refunded" ? "Refunded" : order.paymentStatus === "reserved" ? "Reserved" : "Paid"}
        </T>
      </Card>
      <Card>
        <Title>Timeline</Title>
        <Box c="mt-2 gap-2.5">
          {order.timeline.map((entry, i) => (
            <Box key={`${entry.label}-${i}`} c="flex gap-2.5">
              <Box c="mt-1 h-1.5 w-1.5 rounded-full bg-primary/60" />
              <Box c="flex-1">
                <T c="text-[11.5px] font-semibold text-slate-700">{entry.label}</T>
                <T c="text-[10.5px] text-slate-400">{date(entry.at)} · {time(entry.at)}</T>
                {!!entry.note && <T c="mt-0.5 text-[10.5px] text-slate-500">{entry.note}</T>}
              </Box>
            </Box>
          ))}
        </Box>
      </Card>
      <Box c="mt-4 gap-2">
        {waiting.includes(order.status) && (
          <Button icon={CircleX} label="Cancel this order" onPress={cancel} c="border border-rose-200 bg-rose-50" text="text-rose-600"
            size="py-3" textSize="text-[12.5px]" />
        )}
        {closed.includes(order.status) && <Button label="Print these documents again" onPress={again} textSize="text-[12.5px]" />}
        <Button icon={LifeBuoy} label="Get help with this order" onPress={() => router.push("/support")}
          c="border border-border bg-white" text="text-slate-600" size="py-3" textSize="text-[12.5px]" />
      </Box>
    </Screen>
  );
}
