"use client";

import Link from "next/link";
import { money } from "@shared/format";
import { useStore } from "@/components/providers";
import { Card, Empty, PageHeader, Stats } from "@/components/ui";

const median = (values: number[]) => {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
};

export default function Marketplace() {
  const { state } = useStore();
  const approved = state.shops.filter((s) => s.verification === "approved");
  const rated = approved.filter((s) => s.rating > 0);
  const waiting = state.shops.filter((s) => ["pending", "under_review", "needs_info"].includes(s.verification));
  const prices = approved.map((s) => s.services.find((x) => x.key === "bw_a4")?.price).filter((p): p is number => !!p);
  const orders = (id: string) => state.orders.filter((o) => o.shopId === id).length;
  const top = [...approved].sort((a, b) => orders(b.id) - orders(a.id)).slice(0, 5);
  const campuses = state.campuses.filter((c) => c.status !== "inactive");
  return (
    <>
      <PageHeader title="Marketplace">
        <Link href="/admin/shops" className="btn">Open shop directory</Link>
      </PageHeader>
      <p className="text-sm text-muted">Shop supply, campus coverage and pricing benchmarks.</p>
      <Stats items={[
        { label: "Verified shops", value: approved.length, hint: `${state.shops.length} registered in total` },
        { label: "Average rating", value: rated.length ? (rated.reduce((n, s) => n + s.rating, 0) / rated.length).toFixed(1) : "None", hint: `${rated.length} shops rated` },
        { label: "Median black and white price", value: prices.length ? money(median(prices)) : "None", hint: "Per side, approved shops" },
        { label: "Awaiting verification", value: waiting.length, hint: "Hidden from students" },
      ]} />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Top performing shops" action={<span className="text-sm text-muted">By lifetime orders</span>}>
          {!top.length && <Empty title="No verified shops yet" art="empty" />}
          <ul className="divide-y divide-base-300">
            {top.map((s) => (
              <li key={s.id}>
                <Link href={`/admin/shops/${s.id}`} className="flex items-center justify-between gap-3 py-3 hover:text-primary">
                  <span><span className="block font-semibold">{s.name}</span><span className="text-sm text-muted">{s.campus ?? s.location}</span></span>
                  <span className="text-right text-sm tabular-nums">{orders(s.id)} orders<span className="block text-muted">{s.rating ? s.rating.toFixed(1) : "Not rated"}</span></span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Campus coverage" action={<Link href="/admin/verification" className="btn btn-ghost btn-sm">{waiting.length} in verification</Link>}>
          <ul className="space-y-4">
            {campuses.map((c) => {
              const count = approved.filter((s) => s.campus === c.shortName).length;
              return (
                <li key={c.id}>
                  <div className="flex justify-between text-sm"><span className="font-medium">{c.name}</span><span className="text-muted">{count} approved shops</span></div>
                  <progress className="progress progress-primary mt-2 w-full" value={Math.max(4, (count / Math.max(1, approved.length)) * 100)} max={100} />
                </li>
              );
            })}
          </ul>
        </Card>
      </div>
      <Card title="Supply by campus" action={<span className="text-sm text-muted">Where students have choice, and where they do not yet</span>}>
        <ul className="divide-y divide-base-300">
          {campuses.map((c) => {
            const all = state.shops.filter((s) => s.campus === c.shortName);
            const live = all.filter((s) => s.verification === "approved" && s.intake === "accepting");
            return (
              <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <span><span className="block font-semibold">{c.name}</span><span className="text-sm text-muted">{all.length} registered, {live.length} accepting orders</span></span>
                <span className={`text-sm font-semibold ${live.length >= 3 ? "text-success" : "text-warning"}`}>{live.length >= 3 ? "Healthy supply" : "Needs more shops"}</span>
              </li>
            );
          })}
        </ul>
      </Card>
    </>
  );
}
