"use client";

import { useState } from "react";
import { ago } from "@shared/format";
import { caseStatus, priority } from "@shared/labels";
import type { CaseStatus } from "@shared/types";
import { useStore } from "@/components/providers";
import { NewCase } from "@/components/support";
import { DataTable, Field, FilterBar, PageHeader, Stats, Status } from "@/components/ui";

export default function Support() {
  const { state } = useStore();
  const [status, setStatus] = useState<CaseStatus | "">("");
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const count = (s: CaseStatus) => state.cases.filter((c) => c.status === s).length;
  const rows = state.cases
    .filter((c) => (!status || c.status === status) && `${c.code} ${c.subject} ${c.requesterName}`.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => a.priority.localeCompare(b.priority) || b.createdAt - a.createdAt);
  return (
    <>
      <PageHeader title="Support and disputes"><button className="btn btn-primary" onClick={() => setOpen(true)}>New case</button></PageHeader>
      <Stats items={(["open", "in_progress", "awaiting", "escalated", "resolved"] as const).map((s) => ({ label: caseStatus[s].text, value: count(s) }))} />
      <FilterBar query={query} onQuery={setQuery} placeholder="Search cases" results={rows.length} noun="case"
        active={status ? 1 : 0} onReset={() => { setQuery(""); setStatus(""); }}>
        <Field label="Status">
          <select className="select" value={status} onChange={(e) => setStatus(e.target.value as CaseStatus | "")}>
            <option value="">All statuses</option>
            {Object.entries(caseStatus).map(([id, s]) => <option key={id} value={id}>{s.text}</option>)}
          </select>
        </Field>
      </FilterBar>
      <DataTable rows={rows} empty="No cases" href={(c) => `/admin/support/${c.id}`} columns={[
        { head: "Case", cell: (c) => <><p className="font-semibold">{c.code}</p><p className="text-sm text-muted">{c.subject}</p></> },
        { head: "From", cell: (c) => c.requesterName },
        { head: "Priority", cell: (c) => <Status label={priority[c.priority]} /> },
        { head: "Status", cell: (c) => <Status label={caseStatus[c.status]} /> },
        { head: "Owner", cell: (c) => c.assignee ?? "Unassigned" },
        { head: "Opened", cell: (c) => ago(c.createdAt) },
      ]} />
      <NewCase open={open} onClose={() => setOpen(false)} orders={state.orders} />
    </>
  );
}
