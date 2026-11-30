"use client";

import { money } from "@shared/format";
import { optionLabel } from "@shared/pricing";
import { useStore } from "@/components/providers";
import { Bars, Card, Meters, PageHeader, Stats } from "@/components/ui";
import { byDay, percent, tally } from "@/lib/stats";

export default function Analytics() {
  const { state } = useStore();
  const orders = state.orders;
  const submitted = orders.filter((o) => o.events.some((e) => e.status === "submitted"));
  const reached = (status: string) => orders.filter((o) => o.events.some((e) => e.status === status)).length;
  const repeat = tally(submitted, (o) => o.studentId);
  const week = orders.filter((o) => o.status === "completed" && o.createdAt > Date.now() - 7 * 86_400_000);
  return (
    <>
      <PageHeader title="Analytics" />
      <Stats items={[
        { label: "Fulfilled this week", value: week.length, hint: "North star measure" },
        { label: "Completion", value: percent(reached("completed"), submitted.length), hint: "Target 90%" },
        { label: "Acceptance", value: percent(reached("accepted"), submitted.length), hint: "Target 90%" },
        { label: "Repeat students", value: percent(repeat.filter((r) => r.value > 1).length, repeat.length), hint: "Target 25%" },
        { label: "Fee revenue", value: money(orders.filter((o) => o.payment === "paid").reduce((n, o) => n + o.quote.platformFee, 0)) },
      ]} />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card title="Order funnel">
          <Meters data={[["Created", orders.length], ["Paid", submitted.length], ["Accepted", reached("accepted")], ["Ready", reached("ready")], ["Collected", reached("completed")]]
            .map(([label, value]) => ({ label: String(label), value: Number(value) }))} />
        </Card>
        <Card title="Orders in the last 14 days"><Bars data={byDay(orders, 14, (l) => l.length)} /></Card>
        <Card title="Orders by shop"><Meters data={tally(submitted, (o) => state.shops.find((s) => s.id === o.shopId)?.name ?? "")} /></Card>
        <Card title="Services used"><Meters data={tally(submitted.flatMap((o) => o.items), (f) => `${f.config.paper} ${optionLabel("color", f.config.color)}`)} /></Card>
      </div>
    </>
  );
}
