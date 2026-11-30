"use client";

import { useState } from "react";
import { dateTime, money } from "@shared/format";
import { paymentStatus } from "@shared/labels";
import { walletBalance } from "@shared/store";
import { useAdmin } from "@/components/admin";
import { useStore } from "@/components/providers";
import { Card, DataTable, PageHeader, Rows, Stats, Status, Tabs } from "@/components/ui";

type Tab = "transactions" | "refunds" | "withdrawals" | "reconciliation";

export default function Payments() {
  const { state, dispatch } = useStore();
  const { actor } = useAdmin();
  const [tab, setTab] = useState<Tab>("transactions");
  const sum = (list: typeof state.orders, key: "total" | "printing" | "platformFee") => list.reduce((n, o) => n + o.quote[key], 0);
  const paid = state.orders.filter((o) => o.payment === "paid");
  const refunded = state.orders.filter((o) => o.payment === "refunded");
  // Paid orders the shop could not fulfil still need a decision from the student.
  const waiting = paid.filter((o) => ["rejected", "expired"].includes(o.status));
  const wallets = state.wallets.reduce((n, w) => n + walletBalance(state, w.studentId), 0);
  const columns = [
    { head: "Order", cell: (o: (typeof paid)[number]) => <span className="font-semibold">{o.code}</span> },
    { head: "Date", cell: (o: (typeof paid)[number]) => dateTime(o.createdAt) },
    { head: "Method", cell: (o: (typeof paid)[number]) => o.paidWith === "wallet" ? "Wallet" : "Card or transfer" },
    { head: "State", cell: (o: (typeof paid)[number]) => <Status label={paymentStatus[o.payment]} /> },
    { head: "Fee", cell: (o: (typeof paid)[number]) => money(o.quote.platformFee), align: "right" as const },
    { head: "Total", cell: (o: (typeof paid)[number]) => money(o.quote.total), align: "right" as const },
  ];
  return (
    <>
      <PageHeader title="Payments" />
      <Stats items={[
        { label: "Collected", value: money(sum(paid, "total")) },
        { label: "Owed to shops", value: money(sum(paid, "printing")) },
        { label: "Platform fees", value: money(sum(paid, "platformFee")) },
        { label: "Refunded", value: money(sum(refunded, "total")) },
        { label: "Held in student wallets", value: money(wallets) },
      ]} />
      <Tabs value={tab} onChange={setTab} items={[
        { id: "transactions", label: "Transactions" }, { id: "refunds", label: "Refunds", count: waiting.length },
        { id: "withdrawals", label: "Withdrawals", count: state.withdrawals.filter((w) => w.status === "processing").length },
        { id: "reconciliation", label: "Reconciliation" },
      ]} />
      {tab === "transactions" && <DataTable key={tab} rows={state.orders.filter((o) => o.payment !== "unpaid")} columns={columns} href={(o) => `/admin/orders/${o.id}`} />}
      {tab === "refunds" && (
        <>
          <DataTable key={tab} rows={waiting} empty="No refunds waiting" href={(o) => `/admin/orders/${o.id}`} columns={[
            ...columns.slice(0, 2),
            { head: "Reason", cell: (o) => o.reason },
            { head: "Total", cell: (o) => money(o.quote.total) },
            { head: "", cell: (o) => <button className="btn btn-sm btn-primary" onClick={() => dispatch({ type: "refund", orderId: o.id, actor })}>Refund</button> },
          ]} />
          <h2 className="font-semibold">Refunded</h2>
          <DataTable rows={refunded} columns={columns} empty="No refunds yet" href={(o) => `/admin/orders/${o.id}`} />
        </>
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
            ["Student payments", money(sum(paid, "total"))],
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
