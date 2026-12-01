import { router } from "expo-router";
import { MapPin, ReceiptText } from "lucide-react-native";
import { useState } from "react";
import { date, money, plural } from "@/data/format";
import { orderViews } from "@/data/status";
import { useAccount } from "@/data/store";
import { Box, Icon, Press, T } from "@/ui/base";
import { ChipRail, EmptyState, SearchField, StatusPill } from "@/ui/kit";
import { Header, Screen } from "@/ui/screen";

export default function Orders() {
  const { orders } = useAccount();
  const [view, setView] = useState("active");
  const [search, setSearch] = useState("");
  const statuses = orderViews.find((v) => v.key === view)?.statuses;
  const wanted = search.trim().toLowerCase();
  const shown = orders
    .filter((o) => !statuses || statuses.includes(o.status))
    .filter((o) => !wanted || `${o.reference} ${o.shopName} ${o.documents.map((d) => d.name).join(" ")}`.toLowerCase().includes(wanted));

  return (
    <Screen header={<Header title="Your orders" subtitle={`${orders.length} total`} />}>
      <SearchField value={search} onChangeText={setSearch} placeholder="Search order, shop or document" />
      <ChipRail c="mt-3" items={orderViews} value={view} onChange={setView} />
      <Box c="mt-4 gap-2.5">
        {shown.length === 0 && (
          <EmptyState icon={ReceiptText} title={orders.length ? "Nothing in this view" : "No orders yet"}
            body={orders.length ? "Try another filter or search term." : "Scan or upload a document and your first order will show up here."}>
            <Press c="rounded-xl bg-primary px-4 py-2" onPress={() => router.push("/print/documents")}>
              <T c="text-xs font-semibold text-primary-foreground">Start printing</T>
            </Press>
          </EmptyState>
        )}
        {shown.map((order) => (
          <Press key={order.id} c="rounded-2xl border border-border/80 bg-white p-3.5" onPress={() => router.push(`/orders/${order.id}`)}>
            <Box c="flex items-start justify-between gap-2">
              <Box c="min-w-0 flex-1">
                <Box c="flex items-center gap-1.5">
                  <Icon as={MapPin} c="h-3.5 w-3.5 text-slate-400" />
                  <T c="truncate text-[13px] font-bold">{order.shopName}</T>
                </Box>
                <T c="mt-0.5 text-[10.5px] text-slate-400">{order.reference}</T>
              </Box>
              <StatusPill status={order.status} />
            </Box>
            <Box c="mt-2.5 flex items-center justify-between border-t border-border/60 pt-2.5">
              <T c="text-[11px] text-muted-foreground">{plural(order.documents.length, "document")} · {date(order.createdAt)}</T>
              <T c="text-[12px] font-bold">{money(order.quote.total)}</T>
            </Box>
          </Press>
        ))}
      </Box>
    </Screen>
  );
}
