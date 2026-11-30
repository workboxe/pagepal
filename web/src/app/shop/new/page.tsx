"use client";

import { useStore } from "@/components/providers";
import { OrderCard, useShop } from "@/components/shop";
import { Empty, PageHeader } from "@/components/ui";

export default function NewOrders() {
  const { dispatch } = useStore();
  const { shop, orders } = useShop();
  // Oldest first, so the queue stays fair.
  const list = orders.filter((o) => o.status === "submitted").sort((a, b) => (a.submittedAt ?? 0) - (b.submittedAt ?? 0));
  const simulate = <button className="btn" onClick={() => dispatch({ type: "simulateOrder", shopId: shop.id })}>Simulate new order</button>;
  return (
    <>
      <PageHeader title="New orders">{simulate}</PageHeader>
      {list.length ? (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">{list.map((o) => <OrderCard key={o.id} order={o} />)}</div>
      ) : (
        <div className="surface"><Empty title="Your inbox is clear" /></div>
      )}
    </>
  );
}
