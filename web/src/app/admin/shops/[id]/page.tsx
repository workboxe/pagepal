"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { DocumentTextIcon } from "@heroicons/react/24/outline";
import { area } from "@shared/data";
import { date, money } from "@shared/format";
import { intake, staffRole, verification } from "@shared/labels";
import { shopBalance } from "@shared/store";
import { accountLabel, ShopMenu, useAdminOrderColumns, VerificationActions } from "@/components/admin";
import { useStore } from "@/components/providers";
import { Card, DataTable, Empty, PageHeader, Rows, Stats, Status, Tabs } from "@/components/ui";
import { percent } from "@/lib/stats";

type Tab = "overview" | "services" | "orders" | "performance" | "employees" | "documents";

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
      <PageHeader title={shop.name} back="/admin/shops"><VerificationActions shop={shop} /><ShopMenu shop={shop} /></PageHeader>
      <p className="-mt-2 flex flex-wrap items-center gap-x-4 text-sm text-muted">
        <span>{shop.campus ?? shop.location}, {shop.university ?? "No university"}, registered {date(shop.joinedAt)}</span>
        <Status label={verification[shop.verification]} /><Status label={accountLabel[shop.account ?? "active"]} />
      </p>
      <Tabs value={tab} onChange={setTab} items={[
        { id: "overview", label: "Overview" }, { id: "services", label: "Services and pricing" }, { id: "orders", label: "Orders", count: orders.length },
        { id: "performance", label: "Performance" }, { id: "employees", label: "Employees" }, { id: "documents", label: "Verification documents" },
      ]} />
      {tab === "overview" && (
        <>
          <Stats items={[
            { label: "Orders", value: orders.length },
            { label: "Earned", value: money(balance.earned) },
            { label: "Rejected", value: percent(count("rejected"), orders.length) },
            { label: "Rating", value: shop.reviews ? `${shop.rating} (${shop.reviews})` : "No ratings" },
          ]} />
          <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
            <Card title="Details">
              <Rows items={[
                ["Verification", <Status key="v" label={verification[shop.verification]} />],
                ["Intake", <Status key="i" label={intake[shop.intake]} />],
                ["Owner", shop.ownerName], ["Email", shop.email], ["Phone", shop.phone],
                ["Location", shop.location], ["Address", shop.address ?? "Not given"], ["Joined", date(shop.joinedAt)],
                ["Turnaround", `${shop.turnaroundMin} min`], ["Reviewed by", shop.reviewedBy ?? "Unassigned"],
              ]} />
              <a className="btn btn-block mt-5" target="_blank" rel="noreferrer"
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${shop.location}, ${area.city}`)}`}>Open in Maps</a>
            </Card>
            <Card title="Administrator review notes">
              <p className="text-sm">{shop.reviewNotes || "No notes recorded yet."}</p>
              <div className="mt-5"><Rows items={[["Verification", <Status key="v" label={verification[shop.verification]} />], ["Account", <Status key="a" label={accountLabel[shop.account ?? "active"]} />], ["Lifetime orders", orders.length]]} /></div>
            </Card>
          </div>
        </>
      )}
      {tab === "orders" && <DataTable rows={orders} columns={columns} href={(o) => `/admin/orders/${o.id}`} empty="No orders yet" />}
      {tab === "services" && (
        <div className="grid items-start gap-4 lg:grid-cols-2">
          <Card title="Supported services"><Rows items={shop.services.filter((s) => s.category !== "finishing").map((s) => [s.name, s.available ? `${money(s.price)} ${s.unit}` : "Unavailable"])} /></Card>
          <Card title="Finishing"><Rows items={shop.services.filter((s) => s.category === "finishing").map((s) => [s.name, s.available ? `${money(s.price)} ${s.unit}` : "Unavailable"])} />
            <p className="mt-4 text-xs text-muted">Shop prices are set by the business and reviewed against campus averages.</p></Card>
        </div>
      )}
      {tab === "performance" && (
        <>
          <Stats items={[
            { label: "Orders", value: orders.length, hint: "Lifetime" },
            { label: "Completion rate", value: percent(count("completed"), orders.length), hint: `${count("completed")} of ${orders.length}` },
            { label: "Rejection rate", value: percent(count("rejected"), orders.length), hint: `${count("rejected")} rejected` },
            { label: "Revenue generated", value: money(balance.earned + balance.pending), hint: "Printing sales through the platform" },
          ]} />
        </>
      )}
      {tab === "employees" && (
        <Card title="Authorised employees">
          <p className="-mt-3 mb-4 text-sm text-muted">Employees can accept and fulfil orders for this shop.</p>
          <Rows items={state.staff.filter((s) => s.shopId === shop.id && s.status !== "revoked").map((s) => [`${s.name} (${s.email})`, `${staffRole[s.role].text}, ${s.status}`])} />
          {!state.staff.some((s) => s.shopId === shop.id) && <p className="text-sm text-muted">No employees added yet</p>}
        </Card>
      )}
      {tab === "documents" && (
        <div className="grid items-start gap-4 lg:grid-cols-2">
          <Card title="Verification evidence">
            <ul className="space-y-4">
              {(shop.documents ?? []).map((d) => (
                <li key={d.name} className="flex items-center gap-4">
                  <DocumentTextIcon className="size-7 text-info" />
                  <span className="flex-1 font-medium">{d.name}</span>
                  <span className={`text-sm ${d.status === "verified" ? "text-success" : d.status === "rejected" ? "text-error" : "text-warning"}`}>{d.status === "verified" ? "Verified" : d.status === "rejected" ? "Rejected" : "Pending"}</span>
                </li>
              ))}
              {!(shop.documents ?? []).length && <li className="text-sm text-muted">No documents submitted.</li>}
            </ul>
            <p className="mt-4 text-xs text-muted">Document access is restricted and logged against your admin account.</p>
          </Card>
          <Card title="Review outcome">
            <Rows items={[["Status", <Status key="s" label={verification[shop.verification]} />], ["Reviewed by", shop.reviewedBy ?? "Unassigned"]]} />
            <p className="mt-4 rounded-box bg-base-200 p-3 text-sm">{shop.reviewNotes || "No reviewer notes."}</p>
            <p className="mt-3 text-sm text-muted">{shop.verification === "approved" ? "Visible to students and eligible for orders." : "Not visible to students until approved."}</p>
          </Card>
        </div>
      )}
    </>
  );
}
