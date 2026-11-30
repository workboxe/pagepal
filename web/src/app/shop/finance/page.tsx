"use client";

import { useState } from "react";
import { dateTime, money, naira } from "@shared/format";
import { shopBalance } from "@shared/store";
import type { Tone } from "@shared/labels";
import { useStore } from "@/components/providers";
import { useShop } from "@/components/shop";
import { Card, DataTable, Field, Modal, PageHeader, Rows, Stats, Status, Tabs } from "@/components/ui";

const tones: Record<string, Tone> = { paid: "success", processing: "warning", failed: "danger" };

export default function Finance() {
  const { state, dispatch, toast } = useStore();
  const { shop, orders } = useShop();
  const balance = shopBalance(state, shop.id);
  const bank = state.banks.find((b) => b.shopId === shop.id);
  const [tab, setTab] = useState<"earnings" | "withdrawals">("earnings");
  const [dialog, setDialog] = useState<"withdraw" | "bank" | null>(null);
  const [amount, setAmount] = useState("");
  const [account, setAccount] = useState({ bank: "", number: "", holder: "" });
  const withdrawals = state.withdrawals.filter((w) => w.shopId === shop.id);

  return (
    <>
      <PageHeader title="Wallet and payouts">
        <button className="btn" onClick={() => { setAccount(bank ?? { bank: "", number: "", holder: shop.name }); setDialog("bank"); }}>Bank account</button>
        <button className="btn btn-accent" disabled={!bank || balance.available <= 0} onClick={() => { setAmount(String(balance.available / 100)); setDialog("withdraw"); }}>Withdraw</button>
      </PageHeader>
      <Stats items={[
        { label: "Available", value: money(balance.available), hint: "From collected orders" },
        { label: "Pending", value: money(balance.pending), hint: "Paid, not yet collected" },
        { label: "Processing", value: money(balance.processing) },
        { label: "Paid out", value: money(balance.paidOut) },
        { label: "Total earned", value: money(balance.earned) },
      ]} />
      <Card title="Payout account">
        {bank ? <Rows items={[["Bank", bank.bank], ["Account number", `•••• ${bank.number.slice(-4)}`], ["Account name", bank.holder]]} />
          : <p className="text-sm text-muted">Add a bank account to withdraw your earnings.</p>}
      </Card>
      <Tabs value={tab} onChange={setTab} items={[{ id: "earnings", label: "Earnings" }, { id: "withdrawals", label: "Withdrawals" }]} />
      {tab === "earnings" ? (
        <DataTable key="earnings" rows={orders.filter((o) => o.payment === "paid" && !["rejected", "expired"].includes(o.status))} empty="No earnings yet"
          href={(o) => `/shop/orders/${o.id}`} columns={[
            { head: "Order", cell: (o) => <span className="font-semibold">{o.code}</span> },
            { head: "Date", cell: (o) => dateTime(o.createdAt) },
            { head: "State", cell: (o) => <Status label={o.status === "completed" ? { text: "Earned", tone: "success" } : { text: "Pending", tone: "warning" }} /> },
            { head: "Amount", cell: (o) => money(o.quote.printing), align: "right" },
          ]} />
      ) : (
        <DataTable key="withdrawals" rows={withdrawals} empty="No withdrawals yet" columns={[
          { head: "Date", cell: (w) => dateTime(w.at) },
          { head: "State", cell: (w) => <Status label={{ text: w.status[0].toUpperCase() + w.status.slice(1), tone: tones[w.status] }} /> },
          { head: "Amount", cell: (w) => money(w.amount), align: "right" },
        ]} />
      )}
      <Modal open={dialog === "withdraw"} title="Withdraw earnings" onClose={() => setDialog(null)}>
        <form className="space-y-4" onSubmit={(e) => {
          e.preventDefault();
          dispatch({ type: "withdraw", shopId: shop.id, amount: naira(Number(amount)) });
          toast("Withdrawal requested");
          setDialog(null);
          setTab("withdrawals");
        }}>
          <Field label="Amount in naira" hint={`Up to ${money(balance.available)}`}>
            <input type="number" required min={1} max={balance.available / 100} step="0.01" className="input input-lg" value={amount} onChange={(e) => setAmount(e.target.value)} />
          </Field>
          <button className="btn btn-primary btn-block">Request withdrawal</button>
        </form>
      </Modal>
      <Modal open={dialog === "bank"} title="Bank account" onClose={() => setDialog(null)}>
        <form className="space-y-4" onSubmit={(e) => {
          e.preventDefault();
          dispatch({ type: "saveBank", bank: { shopId: shop.id, ...account } });
          toast("Bank account saved");
          setDialog(null);
        }}>
          <p className="text-sm text-muted">Demo only. Do not enter real bank details.</p>
          <Field label="Bank"><input required className="input" value={account.bank} onChange={(e) => setAccount({ ...account, bank: e.target.value })} /></Field>
          <Field label="Account number"><input required inputMode="numeric" pattern="\d{10}" title="10 digits" className="input" value={account.number} onChange={(e) => setAccount({ ...account, number: e.target.value })} /></Field>
          <Field label="Account name"><input required className="input" value={account.holder} onChange={(e) => setAccount({ ...account, holder: e.target.value })} /></Field>
          <button className="btn btn-primary btn-block">Save account</button>
        </form>
      </Modal>
    </>
  );
}
