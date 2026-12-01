import * as Clipboard from "expo-clipboard";
import { router, useLocalSearchParams } from "expo-router";
import { ArrowDownLeft, ArrowUpRight, Copy, ReceiptText } from "lucide-react-native";
import { date, money, time } from "@/data/format";
import { txnKinds } from "@/data/status";
import { useAccount } from "@/data/store";
import { Box, Icon, Press, T } from "@/ui/base";
import { Button, Card, EmptyState } from "@/ui/kit";
import { Header, Screen } from "@/ui/screen";
import { useToast } from "@/ui/toast";
import { font } from "@/ui/theme";

function Row({ label, value, mono, first, onPress }: { label: string; value: string; mono?: boolean; first?: boolean; onPress?: () => void }) {
  return (
    <Box c={`flex items-center justify-between gap-3 px-4 py-3 ${first ? "" : "border-t border-border/70"}`}>
      <T c="text-[11.5px] text-slate-500">{label}</T>
      {onPress ? (
        <Press accessibilityRole="link" hitSlop={8} onPress={onPress}><T c="text-[11.5px] font-semibold text-primary">{value}</T></Press>
      ) : (
        <T selectable c="truncate text-[11.5px] font-medium text-slate-700" style={mono ? { fontFamily: font.mono } : undefined}>{value}</T>
      )}
    </Box>
  );
}

export default function TransactionDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { txns } = useAccount();
  const toast = useToast();
  const txn = txns.find((t) => t.id === id);
  if (!txn) {
    return (
      <Screen header={<Header title="Transaction" fallback="/wallet" />}>
        <Box c="mt-4"><EmptyState icon={ReceiptText} title="Transaction not found" body="It is not on this account." /></Box>
      </Screen>
    );
  }
  const kind = txnKinds[txn.type];
  const copy = () => Clipboard.setStringAsync(txn.reference).then(() => toast("Reference copied"));

  return (
    <Screen header={<Header title="Transaction" subtitle={date(txn.createdAt)} fallback="/wallet" />}>
      <Box c="mt-5 items-center rounded-2xl border border-border bg-white px-5 py-7">
        <Box c={`flex h-12 w-12 items-center justify-center rounded-2xl ${kind.tile}`}>
          <Icon as={kind.sign === "+" ? ArrowDownLeft : ArrowUpRight} c={`h-5 w-5 ${kind.icon}`} />
        </Box>
        <T c={`mt-3 text-[26px] font-extrabold ${kind.text}`}>{kind.sign}{money(txn.amount)}</T>
        <T c="mt-1 text-[12.5px] font-semibold text-slate-700">{kind.label}</T>
        <Box c="mt-2 rounded-full bg-slate-100 px-2.5 py-1"><T c="text-[10px] font-bold uppercase tracking-wide text-slate-500">{txn.status}</T></Box>
      </Box>
      <Card>
        <Row first label="Description" value={txn.description} />
        <Row label="Date" value={`${date(txn.createdAt)} · ${time(txn.createdAt)}`} />
        <Row label="Reference" value={txn.reference} mono />
        {txn.orderReference && <Row label="Related order" value={txn.orderReference} onPress={() => router.push(`/orders/${txn.orderId}`)} />}
        <Row label="Balance after" value={money(txn.balanceAfter)} />
      </Card>
      <Box c="mt-4">
        <Button icon={Copy} label="Copy reference" onPress={copy} c="border border-border bg-white" text="text-slate-600" size="py-3" textSize="text-[12px]" />
      </Box>
      <T c="mt-4 text-center text-[10.5px] leading-relaxed text-slate-400">
        Every wallet movement is recorded in your ledger. Balances only change through orders, reservations and refunds.
      </T>
    </Screen>
  );
}
