"use client";

import { OrderList } from "@/components/order-list";
import { useOrderColumns, useShop } from "@/components/shop";
import { PageHeader } from "@/components/ui";
import { useStore } from "@/components/providers";

export default function History() {
  const { state } = useStore();
  const { orders } = useShop();
  return (
    <>
      <PageHeader title="Order history" />
      <OrderList orders={orders} columns={useOrderColumns()} href={(o) => `/shop/orders/${o.id}`} defaultDays={30}
        statuses={["completed", "rejected", "expired", "cancelled"]} />
      <p className="text-sm text-muted">Documents are removed {state.config.retentionDays} days after an order closes.</p>
    </>
  );
}
