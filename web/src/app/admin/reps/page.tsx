"use client";

import { useState } from "react";
import { date, uid } from "@shared/format";
import type { Rep } from "@shared/types";
import { useAdmin } from "@/components/admin";
import { useStore } from "@/components/providers";
import { Confirm, DataTable, Field, FilterBar, Modal, PageHeader, Stats, Status } from "@/components/ui";

const label = { active: { text: "Active", tone: "success" }, pending: { text: "Pending", tone: "warning" }, suspended: { text: "Suspended", tone: "danger" } } as const;

export default function Reps() {
  const { state, dispatch, toast } = useStore();
  const { actor } = useAdmin();
  const [editing, setEditing] = useState<Rep | null>(null);
  const [change, setChange] = useState<{ rep: Rep; status: Rep["status"] } | null>(null);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [campus, setCampus] = useState("");
  const rows = state.reps.filter((r) => (!status || r.status === status) && (!campus || r.campus === campus) &&
    `${r.name} ${r.email} ${r.campus ?? ""} ${r.phone ?? ""}`.toLowerCase().includes(query.trim().toLowerCase()));
  const isNew = editing && !state.reps.some((r) => r.id === editing.id);
  const blank = (): Rep => ({ id: uid("r"), name: "", email: "", area: "", status: "pending", phone: "", campus: state.campuses[0]?.shortName, notes: "", referrals: 0, shopsOnboarded: 0, joinedAt: Date.now() });
  return (
    <>
      <PageHeader title="Campus representatives"><button className="btn btn-primary" onClick={() => setEditing(blank())}>Add representative</button></PageHeader>
      <p className="text-sm text-muted">Representatives recruit students and onboard shops on their assigned campus.</p>
      <Stats items={[
        { label: "Active reps", value: state.reps.filter((r) => r.status === "active").length },
        { label: "Awaiting approval", value: state.reps.filter((r) => r.status === "pending").length },
        { label: "Referrals brought", value: state.reps.reduce((n, r) => n + (r.referrals ?? 0), 0) },
      ]} />
      <FilterBar query={query} onQuery={setQuery} placeholder="Search by name, email or campus" results={rows.length} noun="representative"
        active={(status ? 1 : 0) + (campus ? 1 : 0)} onReset={() => { setQuery(""); setStatus(""); setCampus(""); }}>
        <Field label="Status"><select className="select" value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All</option>{Object.entries(label).map(([id, s]) => <option key={id} value={id}>{s.text}</option>)}</select></Field>
        <Field label="Campus"><select className="select" value={campus} onChange={(e) => setCampus(e.target.value)}><option value="">All campuses</option>{state.campuses.map((c) => <option key={c.id} value={c.shortName}>{c.name}</option>)}</select></Field>
      </FilterBar>
      <DataTable rows={rows} empty="Add a representative for each campus you launch" columns={[
        { head: "Representative", cell: (r) => <><p className="font-semibold">{r.name}</p><p className="text-sm text-muted">{r.email}</p></> },
        { head: "Campus", cell: (r) => <><p>{r.campus ?? "Not set"}</p><p className="text-sm text-muted">{r.area}</p></> },
        { head: "Contact", cell: (r) => r.phone || "Not set" },
        { head: "Referrals", cell: (r) => r.referrals ?? 0, align: "right" },
        { head: "Shops onboarded", cell: (r) => r.shopsOnboarded ?? 0, align: "right" },
        { head: "Status", cell: (r) => <Status label={label[r.status]} /> },
        { head: "Joined", cell: (r) => (r.joinedAt ? date(r.joinedAt) : "Not set") },
        { head: "", cell: (r) => (
          <div className="flex justify-end gap-2">
            <button className="btn btn-sm" onClick={() => setEditing(r)}>Edit</button>
            {r.status !== "active" && <button className="btn btn-sm" onClick={() => setChange({ rep: r, status: "active" })}>Approve</button>}
            {r.status !== "suspended" && <button className="btn btn-sm" onClick={() => setChange({ rep: r, status: "suspended" })}>Suspend</button>}
          </div>), align: "right" },
      ]} />
      <Modal open={!!editing} title={isNew ? "Add campus representative" : "Edit representative"} onClose={() => setEditing(null)}>
        {editing && (
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); dispatch({ type: "saveRep", rep: editing, actor }); toast(isNew ? "Representative added and awaiting approval" : "Saved"); setEditing(null); }}>
            <Field label="Full name"><input required className="input w-full" value={editing.name} placeholder="e.g. Chidera Okafor" onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Email"><input required type="email" className="input w-full" value={editing.email} onChange={(e) => setEditing({ ...editing, email: e.target.value })} /></Field>
              <Field label="Phone"><input className="input w-full" value={editing.phone ?? ""} onChange={(e) => setEditing({ ...editing, phone: e.target.value })} /></Field>
            </div>
            <Field label="Campus">
              <select className="select w-full" value={editing.campus} onChange={(e) => setEditing({ ...editing, campus: e.target.value, area: editing.area || e.target.value })}>
                {state.campuses.map((c) => <option key={c.id} value={c.shortName}>{c.name}</option>)}
              </select>
            </Field>
            <Field label="Area covered"><input required className="input w-full" value={editing.area} onChange={(e) => setEditing({ ...editing, area: e.target.value })} /></Field>
            <Field label="Notes"><textarea className="textarea w-full" rows={2} value={editing.notes ?? ""} placeholder="Level, department, community reach" onChange={(e) => setEditing({ ...editing, notes: e.target.value })} /></Field>
            <button className="btn btn-primary btn-block">{isNew ? "Add representative" : "Save"}</button>
          </form>
        )}
      </Modal>
      <Confirm open={!!change} title={change?.status === "active" ? `Approve ${change.rep.name}?` : `Suspend ${change?.rep.name ?? ""}?`} danger={change?.status === "suspended"}
        body={change?.status === "active" ? "They get representative access for their assigned campus." : "They lose representative access until reactivated."}
        action={change?.status === "active" ? "Approve" : "Suspend"}
        onConfirm={() => { if (change) { dispatch({ type: "saveRep", rep: { ...change.rep, status: change.status }, actor }); toast(`${change.rep.name} updated`); } }} onClose={() => setChange(null)} />
    </>
  );
}
