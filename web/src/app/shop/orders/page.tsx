"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { OrderList } from "@/components/order-list";
import { useOrderColumns, useShop } from "@/components/shop";
import { PageHeader } from "@/components/ui";

function Orders() {
  const { orders } = useShop();
  const query = useSearchParams().get("q") ?? "";
  return (
    <OrderList key={query} orders={orders} columns={useOrderColumns()} href={(o) => `/shop/orders/${o.id}`} initialQuery={query}
      statuses={["submitted", "accepted", "printing", "ready", "completed", "rejected", "expired", "cancelled"]} />
  );
}

export default function Page() {
  return (
    <>
      <PageHeader title="All orders" />
      <Suspense><Orders /></Suspense>
    </>
  );
}
