"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { DocumentTextIcon } from "@heroicons/react/24/outline";
import { school } from "@shared/data";
import { date, money } from "@shared/format";
import { intake, staffRole, verification } from "@shared/labels";
import { shopBalance } from "@shared/store";
import { useAdminOrderColumns, VerificationActions } from "@/components/admin";
import { useStore } from "@/components/providers";
import { Card, DataTable, Empty, PageHeader, Rows, Stats, Status, Tabs } from "@/components/ui";
import { percent } from "@/lib/stats";

type Tab = "overview" | "orders" | "services" | "verification";

export default function ShopDetail() {
  const { state } = useStore();
  const { id } = useParams<{ id: string }>();
  const [tab, setTab] = useState<Tab>("overview");
  const columns = useAdminOrderColumns();
  const shop = state.shops.find((s) => s.id === id);
  if (!shop) return <><PageHeader title="Shop" back="/admin/shops" /><div className="surface"><Empty title="This shop was not found" /></div></>;
  const orders = state.orders.filter((o) => o.shopId === shop.id).sort((a, b) => b.createdAt - a.createdAt);
  const count = (status: string) => orders.filter((o) => o.status === status).length;
  const balance = shopBalance(state, shop.id);

  return (
    <>
      <PageHeader title={shop.name} back="/admin/shops"><VerificationActions shop={shop} /></PageHeader>
      <Tabs value={tab} onChange={setTab} items={[
        { id: "overview", label: "Overview" }, { id: "orders", label: "Orders", count: orders.length },
        { id: "services", label: "Services" }, { id: "verification", label: "Verification" },
      ]} />
      {tab === "overview" && (
        <>
          <Stats items={[
            { label: "Orders", value: orders.length },
            { label: "Earned", value: money(balance.earned) },
            { label: "Rejected", value: percent(count("rejected"), orders.length) },
            { label: "Timed out", value: percent(count("expired"), orders.length) },
            { label: "Rating", value: shop.reviews ? `${shop.rating} (${shop.reviews})` : "No ratings" },
          ]} />
          <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
            <Card title="Details">
              <Rows items={[
                ["Verification", <Status key="v" label={verification[shop.verification]} />],
                ["Intake", <Status key="i" label={intake[shop.intake]} />],
                ["Owner", shop.ownerName], ["Email", shop.email], ["Phone", shop.phone],
                ["Location", `${shop.location}, ${school.short}`], ["Joined", date(shop.joinedAt)],
                ["Turnaround", `${shop.turnaroundMin} min`],
              ]} />
              <a className="btn btn-block mt-5" target="_blank" rel="noreferrer"
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${shop.location}, ${school.name}`)}`}>Open in Maps</a>
            </Card>
            <Card title="Team">
              <Rows items={state.staff.filter((s) => s.shopId === shop.id && s.status !== "revoked").map((s) => [s.name, staffRole[s.role].text])} />
              {!state.staff.some((s) => s.shopId === shop.id) && <p className="text-sm text-muted">No team members yet</p>}
            </Card>
          </div>
        </>
      )}
      {tab === "orders" && <DataTable rows={orders} columns={columns} href={(o) => `/admin/orders/${o.id}`} empty="No orders yet" />}
      {tab === "services" && (
        <Card><Rows items={shop.services.map((s) => [s.name, s.available ? `${money(s.price)} ${s.unit}` : "Unavailable"])} /></Card>
      )}
      {tab === "verification" && (
        <Card title="Submitted evidence">
          <ul className="space-y-4">
            {["Business registration", "Shop front photo", "Interior photo", "Owner identification"].map((name) => (
              <li key={name} className="flex items-center gap-4">
                <DocumentTextIcon className="size-7 text-primary" />
                <span className="flex-1 font-medium">{name}</span>
                <span className="text-sm text-muted">Sample file</span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </>
  );
}
