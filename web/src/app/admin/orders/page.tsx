"use client";

import { useState } from "react";
import { orderStatus, paymentStatus } from "@shared/labels";
import type { OrderStatus } from "@shared/types";
import { useAdminOrderColumns, useScope } from "@/components/admin";
import { OrderList } from "@/components/order-list";
import { useStore } from "@/components/providers";
import { PageHeader, Stats } from "@/components/ui";

export default function Orders() {
  const { state } = useStore();
  const { campus } = useScope();
  const columns = useAdminOrderColumns();
  const [pay, setPay] = useState("");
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
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm text-muted">Payment
          <select className="select select-sm" value={pay} onChange={(e) => setPay(e.target.value)}>
            <option value="">All payment states</option>
            {Object.entries(paymentStatus).map(([id, s]) => <option key={id} value={id}>{s.text}</option>)}
          </select>
        </label>
        <span className="text-sm text-muted">Admins cannot move an order through a state the shop must own.</span>
      </div>
      <OrderList key={`${pay}${campus}`} orders={state.orders.filter((o) => (!pay || o.payment === pay) && (campus === "all" || state.shops.find((s) => s.id === o.shopId)?.campus === campus))} columns={columns} href={(o) => `/admin/orders/${o.id}`} statuses={Object.keys(orderStatus) as OrderStatus[]} />
    </>
  );
}
