"use client";

import { useState } from "react";
import { orderStatus } from "@shared/labels";
import type { OrderStatus } from "@shared/types";
import { useAdminOrderColumns } from "@/components/admin";
import { OrderList } from "@/components/order-list";
import { useStore } from "@/components/providers";
import { PageHeader, Stats } from "@/components/ui";

export default function Orders() {
  const { state } = useStore();
  const columns = useAdminOrderColumns();
  const [now] = useState(() => Date.now());
  const count = (...s: OrderStatus[]) => state.orders.filter((o) => s.includes(o.status)).length;
  return (
    <>
      <PageHeader title="Orders" />
      <Stats items={[
        { label: "All orders", value: state.orders.length },
        { label: "Last 24 hours", value: state.orders.filter((o) => o.createdAt > now - 86_400_000).length },
        { label: "In progress", value: count("submitted", "accepted", "printing", "ready") },
        { label: "Collected", value: count("completed") },
        { label: "Rejected", value: count("rejected") },
        // Nothing times out. This only shows what may need a nudge.
        { label: "Waiting over an hour", value: state.orders.filter((o) => o.status === "submitted" && (o.submittedAt ?? o.createdAt) < now - 3_600_000).length },
      ]} />
      <OrderList orders={state.orders} columns={columns} href={(o) => `/admin/orders/${o.id}`} statuses={Object.keys(orderStatus) as OrderStatus[]} />
    </>
  );
}
