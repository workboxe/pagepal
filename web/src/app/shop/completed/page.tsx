"use client";

import { useOrderColumns, useShop } from "@/components/shop";
import { DataTable, PageHeader, Stats } from "@/components/ui";
import { money } from "@shared/format";

export default function Completed() {
  const { orders } = useShop();
  const done = orders.filter((o) => o.status === "completed").sort((a, b) => b.createdAt - a.createdAt);
  const pages = done.reduce((sum, o) => sum + o.items.reduce((n, i) => n + i.pages * i.config.copies, 0), 0);
  return (
    <>
      <PageHeader title="Completed orders" />
      <Stats items={[
        { label: "Completed", value: done.length },
        { label: "Verified revenue", value: money(done.reduce((s, o) => s + o.quote.printing, 0)) },
        { label: "Pages printed", value: pages },
        { label: "Pickup verified", value: done.filter((o) => o.collectedBy).length },
      ]} />
      <DataTable rows={done} columns={useOrderColumns()} href={(o) => `/shop/orders/${o.id}`} empty="No completed orders yet" />
    </>
  );
}
