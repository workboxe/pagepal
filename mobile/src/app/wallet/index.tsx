import { router } from "expo-router";
import { ArrowDownLeft, ArrowUpRight, Info, Plus, ReceiptText, Wallet as WalletIcon } from "lucide-react-native";
import { useState } from "react";
import { app } from "@/data/app";
import { date, money, time } from "@/data/format";
import { txnKinds } from "@/data/status";
import { useAccount } from "@/data/store";
import type { TxnType } from "@/data/types";
import { Box, Icon, Press, T } from "@/ui/base";
import { ChipRail, Dialog, EmptyState } from "@/ui/kit";
import { Header, Screen } from "@/ui/screen";

const filters: { key: string; label: string; types?: TxnType[] }[] = [
  { key: "all", label: "All" },
  { key: "payments", label: "Payments", types: ["order_payment"] },
  { key: "refunds", label: "Refunds", types: ["refund", "release"] },
  { key: "reserved", label: "Reserved", types: ["reservation"] },
];

export default function Wallet() {
  const { wallet, available, txns } = useAccount();
  const [filter, setFilter] = useState("all");
  const [adding, setAdding] = useState(false);
  const types = filters.find((f) => f.key === filter)?.types;
  const shown = txns.filter((t) => !types || types.includes(t.type));

  return (
    <Screen header={<Header title="Wallet" subtitle={`${app.name} balance and ledger`} />}>
      <Box c="mt-4 rounded-[26px] bg-primary p-5 shadow-[0px_18px_40px_-26px_rgba(37,99,235,0.9)]">
        <Box c="flex items-start justify-between">
          <Box>
            <T c="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/70">Available balance</T>
            <T c="mt-1.5 text-[30px] font-extrabold text-white">{money(available)}</T>
          </Box>
          <Box c="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15"><Icon as={WalletIcon} c="h-[18px] w-[18px] text-white" /></Box>
        </Box>
        <Box c="mt-4 flex items-center justify-between rounded-2xl bg-white/10 px-3.5 py-2.5">
          <T c="text-[11px] text-white/75">Reserved for open orders</T>
          <T c="text-[12px] font-bold text-white">{money(wallet.reserved)}</T>
        </Box>
        <Press c="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-white py-3" onPress={() => setAdding(true)}>
          <Icon as={Plus} c="h-4 w-4 text-primary" />
          <T c="text-[13px] font-bold text-primary">Add funds</T>
        </Press>
      </Box>

      <Box c="mt-5 flex items-center justify-between">
        <T c="text-[14px] font-bold">Transactions</T>
        <T c="text-[11px] text-slate-400">{txns.length} entries</T>
      </Box>
      <ChipRail c="mt-2.5" items={filters} value={filter} onChange={setFilter} />
      <Box c="mt-3 gap-2">
        {shown.length === 0 && (
          <EmptyState icon={ReceiptText} title="No transactions here" body="Order payments, reservations and refunds will appear in your ledger." />
        )}
        {shown.map((txn) => {
          const kind = txnKinds[txn.type];
          return (
            <Press key={txn.id} c="flex items-center gap-3 rounded-2xl border border-border/80 bg-white p-3" onPress={() => router.push(`/wallet/${txn.id}`)}>
              <Box c={`flex h-9 w-9 items-center justify-center rounded-xl ${kind.tile}`}>
                <Icon as={kind.sign === "+" ? ArrowDownLeft : ArrowUpRight} c={`h-4 w-4 ${kind.icon}`} />
              </Box>
              <Box c="min-w-0 flex-1">
                <T c="truncate text-[12.5px] font-semibold">{kind.label}</T>
                <T c="mt-0.5 truncate text-[10.5px] text-slate-400">
                  {date(txn.createdAt)} · {time(txn.createdAt)}{txn.orderReference ? ` · ${txn.orderReference}` : ""}
                </T>
              </Box>
              <Box c="shrink-0 items-end">
                <T c={`text-[12.5px] font-bold ${kind.text}`}>{kind.sign}{money(txn.amount)}</T>
                <T c="text-[9.5px] font-medium uppercase tracking-wide text-slate-400">{txn.status}</T>
              </Box>
            </Press>
          );
        })}
      </Box>

      <Dialog open={adding} onClose={() => setAdding(false)}>
        <T c="text-center text-[16px] font-extrabold">Add funds</T>
        <T c="mt-1.5 text-center text-[12px] leading-relaxed text-muted-foreground">
          Card and transfer top-ups are being connected for the public launch. Every new student starts with a {money(app.welcomeCredit)} welcome
          credit, and orders are paid from that balance.
        </T>
        <Box c="mt-4 gap-2">
          {app.topUps.map((amount) => (
            <Box key={amount} c="flex items-center justify-between rounded-xl border border-dashed border-border px-3.5 py-2.5">
              <T c="text-[12.5px] font-semibold text-slate-600">{money(amount)}</T>
              <Box c="rounded-full bg-slate-100 px-2 py-0.5"><T c="text-[10px] font-semibold text-slate-500">Coming soon</T></Box>
            </Box>
          ))}
        </Box>
        <Box c="mt-3 flex items-start gap-1.5 rounded-xl bg-amber-50 px-3 py-2">
          <Icon as={Info} c="mt-0.5 h-3 w-3 text-amber-700" />
          <T c="flex-1 text-[10.5px] leading-relaxed text-amber-700">
            You can already complete full print orders with your welcome credit. Refunds return to this wallet.
          </T>
        </Box>
      </Dialog>
    </Screen>
  );
}
