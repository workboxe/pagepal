"use client";

import { useState } from "react";
import { date, money } from "@shared/format";
import { useScope } from "@/components/admin";
import { useStore } from "@/components/providers";
import { DataTable, Field, FilterBar, PageHeader, Stats, Status } from "@/components/ui";

const levels = ["100L", "200L", "300L", "400L", "500L"];

export default function Students() {
  const { state } = useStore();
  const { campus: scope } = useScope();
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState("");
  const [account, setAccount] = useState("");
  const [campus, setCampus] = useState("");
  const [now] = useState(() => Date.now());
  const inScope = state.students.filter((s) => scope === "all" || s.campus === scope);
  const rows = inScope.filter((s) => (!level || s.level === level) && (!account || s.status === account) && (!campus || s.campus === campus) &&
    `${s.name} ${s.email} ${s.username} ${s.matric} ${s.department ?? ""} ${s.campus ?? ""}`.toLowerCase().includes(query.trim().toLowerCase()));
  const mine = (id: string) => state.orders.filter((o) => o.studentId === id);
  return (
    <>
      <PageHeader title="Students" />
      <p className="text-sm text-muted">Undergraduate accounts on the platform. Contact details are visible to administrators only.</p>
      <Stats items={[
        { label: "All students", value: inScope.length },
        { label: "Active", value: inScope.filter((s) => s.status === "active").length },
        { label: "Joined this week", value: inScope.filter((s) => s.joinedAt > now - 7 * 86_400_000).length },
      ]} />
      <FilterBar query={query} onQuery={setQuery} placeholder="Search by name, email, department or campus" results={rows.length} noun="student"
        active={(level ? 1 : 0) + (account ? 1 : 0) + (campus ? 1 : 0)} onReset={() => { setQuery(""); setLevel(""); setAccount(""); setCampus(""); }}>
        <Field label="Level"><select className="select" value={level} onChange={(e) => setLevel(e.target.value)}><option value="">All levels</option>{levels.map((l) => <option key={l}>{l}</option>)}</select></Field>
        <Field label="Account"><select className="select" value={account} onChange={(e) => setAccount(e.target.value)}><option value="">All</option><option value="active">Active</option><option value="suspended">Suspended</option></select></Field>
        <Field label="Campus"><select className="select" value={campus} onChange={(e) => setCampus(e.target.value)}><option value="">All campuses</option>{state.campuses.map((c) => <option key={c.id} value={c.shortName}>{c.name}</option>)}</select></Field>
      </FilterBar>
      <DataTable rows={rows} href={(s) => `/admin/students/${s.id}`} empty="No students match" columns={[
        { head: "Student", cell: (s) => <><p className="font-semibold">{s.name}</p><p className="text-sm text-muted">{s.email}</p></> },
        { head: "Campus", cell: (s) => <><p>{s.campus ?? "Not set"}</p><p className="text-sm text-muted">{s.department ?? ""}</p></> },
        { head: "Level", cell: (s) => s.level ?? "Not set" },
        { head: "Orders", cell: (s) => mine(s.id).length, align: "right" },
        { head: "Spend", cell: (s) => money(mine(s.id).filter((o) => o.payment === "paid").reduce((n, o) => n + o.quote.total, 0)), align: "right" },
        { head: "Account", cell: (s) => <Status label={s.status === "active" ? { text: "Active", tone: "success" } : { text: "Suspended", tone: "danger" }} /> },
        { head: "Joined", cell: (s) => date(s.joinedAt) },
      ]} />
    </>
  );
}
