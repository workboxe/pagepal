"use client";

import { useState } from "react";
import { dateTime, money } from "@shared/format";
import { ledgerKind, paymentStatus } from "@shared/labels";
import { walletOf } from "@shared/wallet";
import { useAdmin } from "@/components/admin";
import { useStore } from "@/components/providers";
import { Card, DataTable, PageHeader, Rows, Stats, Status, Tabs } from "@/components/ui";

type Tab = "transactions" | "ledger" | "withdrawals" | "reconciliation";

export default function Payments() {
  const { state, dispatch } = useStore();
  const { actor } = useAdmin();
  const [tab, setTab] = useState<Tab>("transactions");
  const sum = (list: typeof state.orders, key: "total" | "printing" | "platformFee") => list.reduce((n, o) => n + o.quote[key], 0);
  const paid = state.orders.filter((o) => o.payment === "paid");
  const refunded = state.orders.filter((o) => o.payment === "refunded");
  const wallets = state.students.map((s) => walletOf(state.ledger, s.id));
  const held = wallets.reduce((n, w) => n + w.total, 0);
  const reserved = wallets.reduce((n, w) => n + w.reserved, 0);
  const columns = [
    { head: "Order", cell: (o: (typeof paid)[number]) => <span className="font-semibold">{o.code}</span> },
    { head: "Date", cell: (o: (typeof paid)[number]) => dateTime(o.createdAt) },
    { head: "Funded by", cell: (o: (typeof paid)[number]) => o.paidWith === "wallet" ? "Wallet balance" : o.paidWith ? "Card or transfer" : "Not paid" },
    { head: "State", cell: (o: (typeof paid)[number]) => <Status label={paymentStatus[o.payment]} /> },
    { head: "Fee", cell: (o: (typeof paid)[number]) => money(o.quote.platformFee), align: "right" as const },
    { head: "Total", cell: (o: (typeof paid)[number]) => money(o.quote.total), align: "right" as const },
  ];
  return (
    <>
      <PageHeader title="Payments" />
      <Stats items={[
        { label: "Debited", value: money(sum(paid, "total")) },
        { label: "Owed to shops", value: money(sum(paid, "printing")) },
        { label: "Platform fees", value: money(sum(paid, "platformFee")) },
        { label: "Refunded", value: money(sum(refunded, "total")) },
        { label: "Held in student wallets", value: money(held) },
        { label: "Reserved for waiting orders", value: money(reserved) },
      ]} />
      <Tabs value={tab} onChange={setTab} items={[
        { id: "transactions", label: "Transactions" }, { id: "ledger", label: "Ledger" },
        { id: "withdrawals", label: "Withdrawals", count: state.withdrawals.filter((w) => w.status === "processing").length },
        { id: "reconciliation", label: "Reconciliation" },
      ]} />
      {tab === "transactions" && <DataTable key={tab} rows={state.orders.filter((o) => o.payment !== "unpaid")} columns={columns} href={(o) => `/admin/orders/${o.id}`} />}
      {tab === "ledger" && (
        <DataTable key={tab} rows={state.ledger} empty="No money has moved" columns={[
          { head: "Reference", cell: (l) => <span className="font-semibold">{l.reference}</span> },
          { head: "Date", cell: (l) => <span className="whitespace-nowrap">{dateTime(l.at)}</span> },
          { head: "Entry", cell: (l) => ledgerKind[l.kind] },
          { head: "Order", cell: (l) => state.orders.find((o) => o.id === l.orderId)?.code },
          { head: "Student", cell: (l) => state.students.find((x) => x.id === l.studentId)?.name },
          { head: "Shop", cell: (l) => state.shops.find((x) => x.id === l.shopId)?.name },
          { head: "State", cell: (l) => <Status label={{ text: l.status[0].toUpperCase() + l.status.slice(1), tone: l.status === "completed" ? "success" : l.status === "failed" ? "danger" : "warning" }} /> },
          { head: "Amount", cell: (l) => money(l.amount), align: "right" },
        ]} />
      )}
      {tab === "withdrawals" && (
        <DataTable key={tab} rows={state.withdrawals} empty="No withdrawals" columns={[
          { head: "Shop", cell: (w) => state.shops.find((s) => s.id === w.shopId)?.name },
          { head: "Requested", cell: (w) => dateTime(w.at) },
          { head: "Amount", cell: (w) => money(w.amount) },
          { head: "State", cell: (w) => <Status label={{ text: w.status[0].toUpperCase() + w.status.slice(1), tone: w.status === "paid" ? "success" : w.status === "failed" ? "danger" : "warning" }} /> },
          { head: "", cell: (w) => w.status === "processing" && (
            <div className="flex justify-end gap-2">
              <button className="btn btn-sm btn-primary" onClick={() => dispatch({ type: "settleWithdrawal", id: w.id, ok: true, actor })}>Mark paid</button>
              <button className="btn btn-sm" onClick={() => dispatch({ type: "settleWithdrawal", id: w.id, ok: false, actor })}>Mark failed</button>
            </div>
          ), align: "right" },
        ]} />
      )}
      {tab === "reconciliation" && (
        <Card title="Paid orders">
          <Rows items={[
            ["Student debits", money(sum(paid, "total"))],
            ["Shop share", money(sum(paid, "printing"))],
            ["Platform share", money(sum(paid, "platformFee"))],
            ["Difference", money(sum(paid, "total") - sum(paid, "printing") - sum(paid, "platformFee"))],
            ["Payments awaiting confirmation", state.orders.filter((o) => o.payment === "pending").length],
          ]} />
          <p className="mt-5 text-sm text-muted">A live version compares these figures with the payment provider statement.</p>
        </Card>
      )}
    </>
  );
}
