"use client";

import { useState } from "react";
import { useStore } from "@/components/providers";
import { OrderCard, useAcceptance, useShop } from "@/components/shop";
import { Empty, PageHeader, Switch, Tabs } from "@/components/ui";

type Tab = "decide" | "scheduled" | "all";

export default function NewOrders() {
  const { dispatch } = useStore();
  const { shop, orders } = useShop();
  const window = useAcceptance();
  const [tab, setTab] = useState<Tab>("decide");
  // Oldest first, so the queue stays fair.
  const all = orders.filter((o) => o.status === "submitted").sort((a, b) => (a.submittedAt ?? 0) - (b.submittedAt ?? 0));
  const open = window.state === "eligible";
  // Outside the window an order is queued safely and waits for the next one.
  const list = tab === "all" ? all : tab === "decide" ? (open ? all : []) : (open ? [] : all);
  const simulate = <button className="btn" onClick={() => dispatch({ type: "simulateOrder", shopId: shop.id })}>Simulate new order</button>;
  return (
    <>
      <PageHeader title="Incoming orders">{simulate}</PageHeader>
      <div className={`inner p-4 text-sm ${open ? "bg-success/15" : "bg-warning/15"}`} role="status">
        <p className="font-medium">{window.note}</p>
        <p className="text-muted">Orders can be accepted from the shop's opening time until the platform cutoff. Orders placed outside it are queued safely and wait for the next window.</p>
      </div>
      <Switch label="Enforce the acceptance window" hint="When on, orders cannot be accepted outside the window."
        checked={!!shop.enforceWindow} onChange={(v) => dispatch({ type: "updateShop", shopId: shop.id, patch: { enforceWindow: v } })} />
      <Tabs value={tab} onChange={setTab} items={[
        { id: "decide", label: "Needs decision", count: open ? all.length : 0 },
        { id: "scheduled", label: "Scheduled", count: open ? 0 : all.length },
        { id: "all", label: "All", count: all.length },
      ]} />
      {list.length ? (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">{list.map((o) => <OrderCard key={o.id} order={o} />)}</div>
      ) : (
        <div className="surface"><Empty title={tab === "scheduled" ? "No scheduled orders" : "Your inbox is clear"} /></div>
      )}
    </>
  );
}
