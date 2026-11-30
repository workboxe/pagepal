"use client";

import { useState } from "react";
import { orderStatus } from "@shared/labels";
import { studentById } from "@shared/store";
import type { Order, OrderStatus } from "@shared/types";
import { useStore } from "./providers";
import { DataTable, Field, FilterBar, type Column } from "./ui";

const sorts = {
  newest: (a: Order, b: Order) => b.createdAt - a.createdAt,
  oldest: (a: Order, b: Order) => a.createdAt - b.createdAt,
  high: (a: Order, b: Order) => b.quote.total - a.quote.total,
  low: (a: Order, b: Order) => a.quote.total - b.quote.total,
};

export function OrderList({ orders, columns, href, statuses, initialQuery = "", defaultDays = 0 }: {
  orders: Order[]; columns: Column<Order>[]; href: (o: Order) => string; statuses: OrderStatus[];
  initialQuery?: string; defaultDays?: number;
}) {
  const { state } = useStore();
  const initial = { query: initialQuery, status: "", color: "", days: defaultDays, sort: "newest" as keyof typeof sorts };
  const [filter, setFilter] = useState(initial);
  const set = (patch: Partial<typeof filter>) => setFilter((f) => ({ ...f, ...patch }));

  const query = filter.query.trim().toLowerCase();
  const since = filter.days ? Date.now() - filter.days * 86_400_000 : 0;
  const rows = orders
    .filter((o) => statuses.includes(o.status) && o.createdAt >= since)
    .filter((o) => !filter.status || o.status === filter.status)
    .filter((o) => !filter.color || o.items.some((i) => i.config.color === filter.color))
    .filter((o) => !query || [o.code, studentById(state, o.studentId)?.name ?? "", ...o.items.map((i) => i.name)]
      .some((v) => v.toLowerCase().includes(query)))
    .sort(sorts[filter.sort]);

  const active = [filter.status, filter.color, filter.days !== initial.days, filter.sort !== initial.sort].filter(Boolean).length;
  return (
    <div className="space-y-4">
      <FilterBar query={filter.query} onQuery={(query) => set({ query })} placeholder="Search by order, student or file"
        results={rows.length} noun="order" active={active} onReset={() => setFilter({ ...initial, query: "" })}>
        <Field label="Status">
          <select className="select" value={filter.status} onChange={(e) => set({ status: e.target.value })}>
            <option value="">All statuses</option>
            {statuses.map((s) => <option key={s} value={s}>{orderStatus[s].text}</option>)}
          </select>
        </Field>
        <Field label="Print type">
          <select className="select" value={filter.color} onChange={(e) => set({ color: e.target.value })}>
            <option value="">All print types</option>
            <option value="bw">Black and white</option>
            <option value="colour">Colour</option>
          </select>
        </Field>
        <Field label="Period">
          <select className="select" value={filter.days} onChange={(e) => set({ days: Number(e.target.value) })}>
            <option value={0}>All time</option>
            <option value={1}>Last 24 hours</option>
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
          </select>
        </Field>
        <Field label="Sort by">
          <select className="select" value={filter.sort} onChange={(e) => set({ sort: e.target.value as keyof typeof sorts })}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="high">Highest amount</option>
            <option value="low">Lowest amount</option>
          </select>
        </Field>
      </FilterBar>
      <DataTable rows={rows} columns={columns} href={href} empty="No orders match" />
    </div>
  );
}
