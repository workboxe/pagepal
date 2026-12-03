"use client";

import Link from "next/link";
import { useState } from "react";
import { verification } from "@shared/labels";
import type { Verification } from "@shared/types";
import { ShopMenu, useScope, useShopColumns } from "@/components/admin";
import { useStore } from "@/components/providers";
import { DataTable, Field, FilterBar, PageHeader, Stats } from "@/components/ui";

export default function Shops() {
  const { state } = useStore();
  const { campus: scope } = useScope();
  const columns = [...useShopColumns(), { head: "", cell: (s: typeof state.shops[number]) => <ShopMenu shop={s} />, align: "right" as const }];
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<Verification | "">("");
  const [account, setAccount] = useState("");
  const [campus, setCampus] = useState("");
  const inScope = state.shops.filter((s) => scope === "all" || s.campus === scope);
  const rows = inScope.filter((s) => (!status || s.verification === status) && (!account || (s.account ?? "active") === account) && (!campus || s.campus === campus) &&
    `${s.name} ${s.ownerName} ${s.location} ${s.email} ${s.campus ?? ""}`.toLowerCase().includes(query.trim().toLowerCase()));
  const count = (...v: Verification[]) => inScope.filter((s) => v.includes(s.verification)).length;
  return (
    <>
      <PageHeader title="Print shops">
        <Link href="/admin/verification" className="btn">Verification queue</Link>
      </PageHeader>
      <p className="text-sm text-muted">Every registered print business, its verification state and account standing.</p>
      <Stats items={[
        { label: "Verified shops", value: count("approved") },
        { label: "In verification", value: count("pending", "under_review", "needs_info") },
        { label: "Suspended", value: inScope.filter((s) => s.account === "suspended" || s.verification === "suspended").length },
        { label: "All shops", value: inScope.length },
      ]} />
      <FilterBar query={query} onQuery={setQuery} placeholder="Search by shop, owner, campus or email" results={rows.length} noun="shop"
        active={(status ? 1 : 0) + (account ? 1 : 0) + (campus ? 1 : 0)} onReset={() => { setQuery(""); setStatus(""); setAccount(""); setCampus(""); }}>
        <Field label="Verification">
          <select className="select" value={status} onChange={(e) => setStatus(e.target.value as Verification | "")}>
            <option value="">All verification states</option>
            {Object.entries(verification).map(([id, v]) => <option key={id} value={id}>{v.text}</option>)}
          </select>
        </Field>
        <Field label="Account">
          <select className="select" value={account} onChange={(e) => setAccount(e.target.value)}>
            <option value="">All accounts</option><option value="active">Active</option><option value="inactive">Inactive</option><option value="suspended">Suspended</option>
          </select>
        </Field>
        <Field label="Campus">
          <select className="select" value={campus} onChange={(e) => setCampus(e.target.value)}>
            <option value="">All campuses</option>{state.campuses.map((c) => <option key={c.id} value={c.shortName}>{c.name}</option>)}
          </select>
        </Field>
      </FilterBar>
      <DataTable rows={rows} columns={columns} href={(s) => `/admin/shops/${s.id}`} empty="No print shops match" />
    </>
  );
}
