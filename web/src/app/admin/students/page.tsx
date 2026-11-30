"use client";

import { useState } from "react";
import { date } from "@shared/format";
import { useStore } from "@/components/providers";
import { DataTable, PageHeader, Stats, Status } from "@/components/ui";

export default function Students() {
  const { state } = useStore();
  const [query, setQuery] = useState("");
  const [now] = useState(() => Date.now());
  const rows = state.students.filter((s) => `${s.name} ${s.email} ${s.username} ${s.matric}`.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <>
      <PageHeader title="Students" />
      <Stats items={[
        { label: "All students", value: state.students.length },
        { label: "Active", value: state.students.filter((s) => s.status === "active").length },
        { label: "Joined this week", value: state.students.filter((s) => s.joinedAt > now - 7 * 86_400_000).length },
      ]} />
      <input type="search" className="input max-w-sm" placeholder="Search students" aria-label="Search students" value={query} onChange={(e) => setQuery(e.target.value)} />
      <DataTable rows={rows} href={(s) => `/admin/students/${s.id}`} empty="No students match" columns={[
        { head: "Student", cell: (s) => <><p className="font-semibold">{s.name}</p><p className="text-sm text-muted">{s.email}</p></> },
        { head: "Username", cell: (s) => `@${s.username}` },
        { head: "Joined", cell: (s) => date(s.joinedAt) },
        { head: "State", cell: (s) => <Status label={s.status === "active" ? { text: "Active", tone: "success" } : { text: "Suspended", tone: "danger" }} /> },
        { head: "Orders", cell: (s) => state.orders.filter((o) => o.studentId === s.id).length, align: "right" },
      ]} />
    </>
  );
}
