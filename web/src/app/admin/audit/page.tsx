"use client";

import { useState } from "react";
import { dateTime } from "@shared/format";
import { useStore } from "@/components/providers";
import { DataTable, Field, FilterBar, PageHeader } from "@/components/ui";
import { downloadCsv } from "@/lib/csv";

// The first word of an action names the kind of thing that changed.
const resourceOf = (action: string) =>
  /shop|verification|review/i.test(action) ? "Print shop" : /student/i.test(action) ? "Student" : /campaign|announcement/i.test(action) ? "Marketing"
    : /fee|refund|payment|withdraw/i.test(action) ? "Finance" : /admin|role/i.test(action) ? "Admin" : /campus|universit/i.test(action) ? "Network" : "Platform";

export default function Audit() {
  const { state, toast } = useStore();
  const [query, setQuery] = useState("");
  const [resource, setResource] = useState("");
  const rows = state.audit.filter((a) => (!resource || resourceOf(a.action) === resource) &&
    `${a.actor} ${a.action} ${a.target} ${a.detail ?? ""}`.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <>
      <PageHeader title="Audit log">
        <button className="btn" onClick={() => {
          downloadCsv("audit-log.csv", rows.map((a) => ({ administrator: a.actor, action: a.action, resource: resourceOf(a.action), target: a.target, detail: a.detail ?? "", when: dateTime(a.at) })));
          toast("Audit log exported");
        }}>Export log</button>
      </PageHeader>
      <p className="text-sm text-muted">Every sensitive action, who did it and what changed. Entries are append only: nobody can edit or delete history.</p>
      <FilterBar query={query} onQuery={setQuery} placeholder="Search the log" results={rows.length} noun="entry" active={resource ? 1 : 0}
        onReset={() => { setQuery(""); setResource(""); }}>
        <Field label="Resource">
          <select className="select" value={resource} onChange={(e) => setResource(e.target.value)}>
            <option value="">All resources</option>
            {["Print shop", "Student", "Marketing", "Finance", "Admin", "Network", "Platform"].map((r) => <option key={r}>{r}</option>)}
          </select>
        </Field>
      </FilterBar>
      <DataTable key={`${query}${resource}`} rows={rows} empty="Sensitive actions appear here as administrators work" pageSize={15} columns={[
        { head: "When", cell: (a) => <span className="whitespace-nowrap">{dateTime(a.at)}</span> },
        { head: "Administrator", cell: (a) => a.actor },
        { head: "Action", cell: (a) => a.action },
        { head: "Resource", cell: (a) => <><p>{a.target}</p><p className="text-sm text-muted">{resourceOf(a.action)}</p></> },
        { head: "Change detail", cell: (a) => <span className="text-muted">{a.detail}</span> },
      ]} />
    </>
  );
}
