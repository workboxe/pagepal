"use client";

import { money } from "@shared/format";
import { optionLabel } from "@shared/pricing";
import { useState } from "react";
import { useStore } from "@/components/providers";
import { Bars, Card, Meters, PageHeader, Stats } from "@/components/ui";
import { downloadCsv } from "@/lib/csv";
import { byDay, percent, tally } from "@/lib/stats";

export default function Analytics() {
  const { state, toast } = useStore();
  const [days, setDays] = useState(30);
  const [shopId, setShopId] = useState("");
  const [now] = useState(() => Date.now());
  const orders = state.orders.filter((o) => o.createdAt > now - days * 86_400_000 && (!shopId || o.shopId === shopId));
  const submitted = orders.filter((o) => o.events.some((e) => e.status === "submitted"));
  const reached = (status: string) => orders.filter((o) => o.events.some((e) => e.status === status)).length;
  const repeat = tally(submitted, (o) => o.studentId);
  const week = orders.filter((o) => o.status === "completed" && o.createdAt > Date.now() - 7 * 86_400_000);
  return (
    <>
      <PageHeader title="Analytics">
        <select className="select" aria-label="Date range" value={days} onChange={(e) => setDays(Number(e.target.value))}>
          <option value={7}>Last 7 days</option><option value={30}>Last 30 days</option><option value={90}>Last 90 days</option>
        </select>
        <select className="select" aria-label="Print shop" value={shopId} onChange={(e) => setShopId(e.target.value)}>
          <option value="">All print shops</option>{state.shops.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <button className="btn" onClick={() => {
          downloadCsv("orders-report.csv", orders.map((o) => ({ order: o.code, shop: state.shops.find((s) => s.id === o.shopId)?.name ?? "", status: o.status, payment: o.payment, total: (o.quote.total / 100).toFixed(2) })));
          toast("Report downloaded");
        }}>Download report</button>
      </PageHeader>
      <p className="text-sm text-muted">{orders.length} orders in view. Filter platform performance, then download the underlying rows.</p>
      <Stats items={[
        { label: "Fulfilled this week", value: week.length, hint: "North star measure" },
        { label: "Completion", value: percent(reached("completed"), submitted.length), hint: "Target 90%" },
        { label: "Acceptance", value: percent(reached("accepted"), submitted.length), hint: "Target 90%" },
        { label: "Repeat students", value: percent(repeat.filter((r) => r.value > 1).length, repeat.length), hint: "Target 25%" },
        { label: "Average order value", value: orders.length ? money(Math.round(orders.reduce((n, o) => n + o.quote.total, 0) / orders.length)) : "None" },
        { label: "Fee revenue", value: money(orders.filter((o) => o.payment === "paid").reduce((n, o) => n + o.quote.platformFee, 0)) },
      ]} />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card title="Order funnel">
          <Meters data={[["Created", orders.length], ["Paid", submitted.length], ["Accepted", reached("accepted")], ["Ready", reached("ready")], ["Collected", reached("completed")]]
            .map(([label, value]) => ({ label: String(label), value: Number(value) }))} />
        </Card>
        <Card title="Orders over time"><Bars data={byDay(orders, Math.min(days, 30), (l) => l.length)} /></Card>
        <Card title="Orders by status"><Meters data={tally(orders, (o) => o.status)} /></Card>
        <Card title="Orders by shop"><Meters data={tally(submitted, (o) => state.shops.find((s) => s.id === o.shopId)?.name ?? "")} /></Card>
        <Card title="Services used"><Meters data={tally(submitted.flatMap((o) => o.items), (f) => `${f.config.paper} ${optionLabel("color", f.config.color)}`)} /></Card>
      </div>
    </>
  );
}
