"use client";

import { useState } from "react";
import { verification } from "@shared/labels";
import type { Verification } from "@shared/types";
import { useShopColumns } from "@/components/admin";
import { useStore } from "@/components/providers";
import { DataTable, Field, FilterBar, PageHeader, Stats } from "@/components/ui";

export default function Shops() {
  const { state } = useStore();
  const columns = useShopColumns();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<Verification | "">("");
  const rows = state.shops.filter((s) => (!status || s.verification === status) &&
    `${s.name} ${s.ownerName} ${s.location}`.toLowerCase().includes(query.trim().toLowerCase()));
  const count = (v: Verification) => state.shops.filter((s) => s.verification === v).length;
  return (
    <>
      <PageHeader title="Print shops" />
      <Stats items={[
        { label: "All shops", value: state.shops.length },
        { label: "Approved", value: count("approved") },
        { label: "Awaiting review", value: count("pending") + count("under_review") },
        { label: "Suspended", value: count("suspended") },
      ]} />
      <FilterBar query={query} onQuery={setQuery} placeholder="Search shops" results={rows.length} noun="shop"
        active={status ? 1 : 0} onReset={() => { setQuery(""); setStatus(""); }}>
        <Field label="Verification">
          <select className="select" value={status} onChange={(e) => setStatus(e.target.value as Verification | "")}>
            <option value="">All verification states</option>
            {Object.entries(verification).map(([id, v]) => <option key={id} value={id}>{v.text}</option>)}
          </select>
        </Field>
      </FilterBar>
      <DataTable rows={rows} columns={columns} href={(s) => `/admin/shops/${s.id}`} empty="No shops match" />
    </>
  );
}
