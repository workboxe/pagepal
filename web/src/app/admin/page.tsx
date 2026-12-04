"use client";

import Link from "next/link";
import { useState } from "react";
import { ago, money } from "@shared/format";
import { orderStatus } from "@shared/labels";
import { useAdmin, useAdminOrderColumns, useScope } from "@/components/admin";
import { useStore } from "@/components/providers";
import { Bars, Card, DataTable, Meters, PageHeader, Stats, Tabs } from "@/components/ui";
import { byDay, startOfDay, tally } from "@/lib/stats";

export default function Dashboard() {
  const { state, dispatch, toast } = useStore();
  const { actor } = useAdmin();
  const { campus } = useScope();
  const [days, setDays] = useState<"7" | "30">("7");
  const columns = useAdminOrderColumns();
  const since = Date.now() - Number(days) * 86_400_000;
  const inCampus = (shopId: string) => campus === "all" || state.shops.find((s) => s.id === shopId)?.campus === campus;
  const orders = state.orders.filter((o) => o.createdAt >= since && inCampus(o.shopId)).sort((a, b) => b.createdAt - a.createdAt);
  const shops = state.shops.filter((s) => campus === "all" || s.campus === campus);
  const everyOrder = state.orders.filter((o) => inCampus(o.shopId));
  const paid = orders.filter((o) => o.payment === "paid");
  const waiting = state.shops.filter((s) => (s.verification === "pending" || s.verification === "under_review") && (campus === "all" || s.campus === campus));
  const openCases = state.cases.filter((c) => !c.assignee && !["resolved", "closed"].includes(c.status));
  const value = (list: typeof orders) => list.filter((o) => o.payment === "paid").reduce((n, o) => n + o.quote.total, 0);

  return (
    <>
      <PageHeader title={`${new Date().getHours() < 12 ? "Good morning" : new Date().getHours() < 17 ? "Good afternoon" : "Good evening"}, ${actor.split(" ")[0]}`}>
        <Tabs value={days} onChange={setDays} items={[{ id: "7", label: "7 days" }, { id: "30", label: "30 days" }]} />
      </PageHeader>
      <Stats items={[
        { label: "Students", value: state.students.filter((s) => campus === "all" || s.campus === campus).length, href: "/admin/students" },
        { label: "Print shops", value: shops.length, hint: `${shops.filter((s) => s.verification === "approved").length} active`, href: "/admin/shops" },
        { label: "Total orders", value: everyOrder.length, href: "/admin/orders" },
        { label: "Orders today", value: everyOrder.filter((o) => o.createdAt >= startOfDay()).length, href: "/admin/orders" },
        { label: "Disputes and cases", value: state.cases.filter((c) => !["resolved", "closed"].includes(c.status)).length, hint: `${openCases.length} unassigned`, href: "/admin/support" },
        { label: "Fulfilled orders", value: orders.filter((o) => o.status === "completed").length, href: "/admin/orders" },
        { label: "Transaction value", value: money(value(orders)), href: "/admin/payments" },
        { label: "Platform fees", value: money(paid.reduce((n, o) => n + o.quote.platformFee, 0)), href: "/admin/configuration" },
        { label: "Awaiting verification", value: state.shops.filter((s) => ["pending", "under_review", "needs_info"].includes(s.verification)).length, href: "/admin/verification" },
      ]} />
      <p className="-mt-2 flex items-center gap-2 text-sm text-muted"><span className="size-2 rounded-full bg-success" />All systems operational, {campus === "all" ? "all campuses" : campus}</p>
      <Card title="Action required" action={<span className="text-sm text-muted">{waiting.length + openCases.length} items need an owner</span>}>
        {!waiting.length && !openCases.length && <p className="text-sm text-muted">Nothing needs an owner right now.</p>}
        <ul className="divide-y divide-base-300">
          {waiting.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <span><span className="block font-semibold">{s.name}</span><span className="text-sm text-muted">Shop verification, applied {ago(s.joinedAt)}</span></span>
              <span className="flex gap-2">
                <Link href="/admin/verification" className="btn btn-sm">Review</Link>
                <button className="btn btn-sm btn-primary" onClick={() => { dispatch({ type: "setVerification", shopId: s.id, value: "approved", actor }); toast(`${s.name} approved`); }}>Approve</button>
              </span>
            </li>
          ))}
          {openCases.map((c) => (
            <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <span><span className="block font-semibold">{c.code}</span><span className="text-sm text-muted">{c.subject}</span></span>
              <button className="btn btn-sm" onClick={() => { dispatch({ type: "updateCase", caseId: c.id, patch: { assignee: actor, status: "in_progress" }, actor }); toast(`${c.code} assigned to you`); }}>Assign to me</button>
            </li>
          ))}
        </ul>
      </Card>
      <Card title="Campus health">
        <ul className="grid gap-3 md:grid-cols-3">
          {state.campuses.map((c) => (
            <li key={c.id} className="rounded-box border border-base-300 p-4">
              <p className="font-semibold">{c.name}</p>
              <p className="text-sm text-muted">{state.shops.filter((s) => s.campus === c.shortName && s.verification === "approved").length} verified shops, {state.students.filter((s) => s.campus === c.shortName).length} students</p>
            </li>
          ))}
        </ul>
      </Card>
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
