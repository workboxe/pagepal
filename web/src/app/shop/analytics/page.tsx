"use client";

import { useState } from "react";
import { money } from "@shared/format";
import { orderStatus } from "@shared/labels";
import { optionLabel } from "@shared/pricing";
import { useShop } from "@/components/shop";
import { Bars, Card, Meters, PageHeader, Stats, Tabs } from "@/components/ui";
import { byDay, percent, printSales, startOfDay, tally } from "@/lib/stats";

export default function Analytics() {
  const { orders } = useShop();
  const [days, setDays] = useState<"1" | "7" | "30">("7");
  const span = Number(days);
  const list = orders.filter((o) => o.createdAt >= startOfDay() - (span - 1) * 86_400_000);
  const count = (status: string) => list.filter((o) => o.status === status).length;
  const paid = list.filter((o) => o.payment === "paid");
  const minutes = list.filter((o) => o.status === "completed").map((o) => {
    const ready = o.events.find((e) => e.status === "ready");
    return ready ? (ready.at - o.createdAt) / 60000 : 0;
  });
  const missed = count("rejected") + count("expired");
  const students = tally(list, (o) => o.studentId);
  const files = list.flatMap((o) => o.items);
  const hours = Array.from({ length: 8 }, (_, i) => 7 + i * 2);

  return (
    <>
      <PageHeader title="Analytics">
        <Tabs value={days} onChange={setDays} items={[{ id: "1", label: "Today" }, { id: "7", label: "7 days" }, { id: "30", label: "30 days" }]} />
      </PageHeader>
      <Stats items={[
        { label: "Orders", value: list.length },
        { label: "Sales", value: money(printSales(list)) },
        { label: "Average order", value: money(paid.length ? Math.round(printSales(list) / paid.length) : 0) },
        { label: "Acceptance", value: percent(list.length - missed, list.length) },
        { label: "Average time to ready", value: minutes.length ? `${Math.round(minutes.reduce((a, b) => a + b, 0) / minutes.length)} min` : "No data" },
        { label: "Repeat students", value: students.filter((s) => s.value > 1).length },
      ]} />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card title="Sales"><Bars data={byDay(orders, Math.max(7, span), printSales)} format={money} /></Card>
        <Card title="Orders"><Bars data={byDay(orders, Math.max(7, span), (l) => l.length)} /></Card>
        <Card title="Order status"><Meters data={tally(list, (o) => orderStatus[o.status].text)} /></Card>
        <Card title="Print type"><Meters data={tally(files, (f) => optionLabel("color", f.config.color))} /></Card>
        <Card title="Finishing"><Meters data={tally(files, (f) => optionLabel("finishing", f.config.finishing))} /></Card>
        <Card title="Busiest hours">
          <Bars data={hours.map((h) => ({ label: `${h}h`, value: list.filter((o) => {
            const hour = new Date(o.createdAt + 3_600_000).getUTCHours();
            return hour >= h && hour < h + 2;
          }).length }))} />
        </Card>
      </div>
    </>
  );
}
