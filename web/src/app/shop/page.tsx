"use client";

import Link from "next/link";
import { useState } from "react";
import { ago, date, money } from "@shared/format";
import { useStore } from "@/components/providers";
import { useOrderColumns, useShop } from "@/components/shop";
import { Bars, Card, DataTable, PageHeader, Stats, Tabs } from "@/components/ui";
import { byDay, printSales, startOfDay } from "@/lib/stats";
import { shopBalance } from "@shared/store";
import type { OrderStatus } from "@shared/types";

export default function Overview() {
  const { state, dispatch, toast } = useStore();
  const { shop, member, orders, areas } = useShop();
  const [tab, setTab] = useState<OrderStatus>("submitted");
  const columns = useOrderColumns();
  const list = (...statuses: OrderStatus[]) => orders.filter((o) => statuses.includes(o.status));
  const today = orders.filter((o) => o.createdAt >= startOfDay());
  const oldest = (items: typeof orders) => (items.length ? `Oldest ${ago(Math.min(...items.map((o) => o.createdAt)))}` : undefined);

  return (
    <>
      <PageHeader title={`Hello, ${member.name.split(" ")[0]}`}>
        <span className="text-sm text-muted">{date(Date.now())}</span>
        {areas.includes("orders") && (
          <button className="btn" onClick={() => {
            dispatch({ type: "simulateOrder", shopId: shop.id });
            toast("A new demo order arrived");
          }}>Simulate new order</button>
        )}
      </PageHeader>
      <Stats items={[
        { label: "New orders", value: list("submitted").length, hint: oldest(list("submitted")), href: "/shop/new" },
        { label: "In progress", value: list("accepted", "printing").length, href: "/shop/queue" },
        { label: "Ready for pickup", value: list("ready").length, hint: oldest(list("ready")), href: "/shop/pickup" },
        { label: "Completed today", value: today.filter((o) => o.status === "completed").length },
        ...(areas.includes("money") ? [
          { label: "Sales today", value: money(printSales(today)) },
          { label: "Pending earnings", value: money(shopBalance(state, shop.id).pending), href: "/shop/finance" },
        ] : []),
      ]} />
      {areas.includes("orders") ? (
        <>
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Tabs value={tab} onChange={setTab} items={[
                { id: "submitted", label: "New", count: list("submitted").length },
                { id: "printing", label: "Printing", count: list("printing").length },
                { id: "ready", label: "Ready", count: list("ready").length },
              ]} />
              <Link href="/shop/orders" className="btn btn-ghost">View all orders</Link>
            </div>
            <DataTable rows={list(tab)} columns={columns} href={(o) => `/shop/orders/${o.id}`} empty="No orders here" pageSize={5} />
          </div>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card title="Orders in the last 7 days"><Bars data={byDay(orders, 7, (l) => l.length)} /></Card>
            {areas.includes("money") && <Card title="Sales in the last 7 days"><Bars data={byDay(orders, 7, printSales)} format={money} /></Card>}
          </div>
        </>
      ) : (
        <Link href="/shop/pickup" className="btn btn-primary btn-lg">Go to pickup</Link>
      )}
    </>
  );
}
