"use client";

import { OrderCard, useShop } from "@/components/shop";
import { Empty, PageHeader, Stats } from "@/components/ui";

export default function Queue() {
  const { orders } = useShop();
  const list = orders.filter((o) => ["accepted", "printing"].includes(o.status)).sort((a, b) => a.createdAt - b.createdAt);
  const delayed = list.filter((o) => Date.now() - o.createdAt > 2 * 3_600_000);
  return (
    <>
      <PageHeader title="Printing queue" />
      <Stats items={[
        { label: "Active", value: list.length },
        { label: "Waiting to print", value: list.filter((o) => o.status === "accepted").length },
        { label: "Printing", value: list.filter((o) => o.status === "printing").length },
        { label: "Delayed", value: delayed.length, hint: "Over 2 hours old" },
      ]} />
      {list.length ? (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">{list.map((o) => <OrderCard key={o.id} order={o} />)}</div>
      ) : (
        <div className="surface"><Empty title="Nothing is waiting to print" art="print" /></div>
      )}
    </>
  );
}
