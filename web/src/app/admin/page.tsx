"use client";

import Link from "next/link";
import { useState } from "react";
import { ago, money } from "@shared/format";
import { orderStatus } from "@shared/labels";
import { useAdminOrderColumns } from "@/components/admin";
import { useStore } from "@/components/providers";
import { Bars, Card, DataTable, Meters, PageHeader, Stats, Tabs } from "@/components/ui";
import { byDay, tally } from "@/lib/stats";

export default function Dashboard() {
  const { state } = useStore();
  const [days, setDays] = useState<"7" | "30">("7");
  const columns = useAdminOrderColumns();
  const since = Date.now() - Number(days) * 86_400_000;
  const orders = state.orders.filter((o) => o.createdAt >= since).sort((a, b) => b.createdAt - a.createdAt);
  const paid = orders.filter((o) => o.payment === "paid");
  const value = (list: typeof orders) => list.filter((o) => o.payment === "paid").reduce((n, o) => n + o.quote.total, 0);

  return (
    <>
      <PageHeader title="Dashboard">
        <Tabs value={days} onChange={setDays} items={[{ id: "7", label: "7 days" }, { id: "30", label: "30 days" }]} />
      </PageHeader>
      <Stats items={[
        { label: "Fulfilled orders", value: orders.filter((o) => o.status === "completed").length, href: "/admin/orders" },
        { label: "Transaction value", value: money(value(orders)), href: "/admin/payments" },
        { label: "Platform fees", value: money(paid.reduce((n, o) => n + o.quote.platformFee, 0)), href: "/admin/fees" },
        { label: "Active shops", value: state.shops.filter((s) => s.verification === "approved").length, href: "/admin/shops" },
        { label: "Students", value: state.students.length, href: "/admin/students" },
        { label: "Awaiting verification", value: state.shops.filter((s) => ["pending", "under_review"].includes(s.verification)).length, href: "/admin/verification" },
      ]} />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card title="Orders"><Bars data={byDay(state.orders, Number(days), (l) => l.length)} /></Card>
        <Card title="Transaction value"><Bars data={byDay(state.orders, Number(days), value)} format={money} /></Card>
        <Card title="Order status"><Meters data={tally(orders, (o) => orderStatus[o.status].text)} /></Card>
        <Card title="Recent activity" action={<Link href="/admin/audit" className="btn btn-ghost btn-sm">Audit log</Link>}>
          <ul className="space-y-4">
            {state.audit.slice(0, 6).map((a) => (
              <li key={a.id} className="flex justify-between gap-4 text-sm">
                <span><span className="font-medium">{a.actor}</span> <span className="text-muted">{a.action.toLowerCase()}, {a.target}</span></span>
                <span className="shrink-0 text-muted">{ago(a.at)}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
      <div className="space-y-4">
        <h2 className="font-semibold">Recent orders</h2>
        <DataTable rows={orders} columns={columns} href={(o) => `/admin/orders/${o.id}`} pageSize={6} />
      </div>
    </>
  );
}
