"use client";

import { useState } from "react";
import { dateTime } from "@shared/format";
import { useStore } from "@/components/providers";
import { DataTable, FilterBar, PageHeader } from "@/components/ui";

export default function Audit() {
  const { state } = useStore();
  const [query, setQuery] = useState("");
  const rows = state.audit.filter((a) => `${a.actor} ${a.action} ${a.target} ${a.detail ?? ""}`.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <>
      <PageHeader title="Audit log" />
      <FilterBar query={query} onQuery={setQuery} placeholder="Search the log" results={rows.length} noun="entry" onReset={() => setQuery("")} />
      <DataTable key={query} rows={rows} empty="No entries" pageSize={15} columns={[
        { head: "When", cell: (a) => <span className="whitespace-nowrap">{dateTime(a.at)}</span> },
        { head: "Who", cell: (a) => a.actor },
        { head: "Action", cell: (a) => a.action },
        { head: "Target", cell: (a) => a.target },
        { head: "Detail", cell: (a) => <span className="text-muted">{a.detail}</span> },
      ]} />
    </>
  );
}
