"use client";

import { useState } from "react";
import { ago, uid } from "@shared/format";
import { adminRole } from "@shared/labels";
import type { AdminRole, AdminUser } from "@shared/types";
import { useAdmin } from "@/components/admin";
import { useStore } from "@/components/providers";
import { Card, Confirm, DataTable, Field, FilterBar, Modal, PageHeader, Status } from "@/components/ui";

const roles: Record<AdminRole, { summary: string; scopes: string[] }> = {
  super: { summary: "Everything, including configuration and admin permissions.", scopes: ["Shops", "Verification", "Orders", "Students", "Finance"] },
  operations: { summary: "Shop verification, order oversight, campuses and representatives.", scopes: ["Shops", "Verification", "Orders", "Universities", "Reps"] },
  verification: { summary: "Reviews shop applications only.", scopes: ["Verification", "Shops"] },
  finance: { summary: "Transactions, refunds, settlements and financial reports. Cannot approve shops.", scopes: ["Finance", "Refunds", "Settlements", "Reports"] },
  support: { summary: "Support cases, disputes and student account reviews.", scopes: ["Support", "Disputes", "Students"] },
  marketing: { summary: "Sponsored campaigns and announcements.", scopes: ["Campaigns", "Announcements", "Reports"] },
};
const state_ = { active: { text: "Active", tone: "success" }, invited: { text: "Invited", tone: "info" }, disabled: { text: "Suspended", tone: "danger" } } as const;

export default function Team() {
  const { state, dispatch, toast } = useStore();
  const { actor, admin } = useAdmin();
  const [editing, setEditing] = useState<AdminUser | null>(null);
  const [change, setChange] = useState<AdminUser | null>(null);
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const rows = state.admins.filter((a) => (!role || a.role === role) && (!status || a.status === status) &&
    `${a.name} ${a.email}`.toLowerCase().includes(query.trim().toLowerCase()));
  const isNew = editing && !state.admins.some((a) => a.id === editing.id);
  return (
    <>
      <PageHeader title="Team and roles">
        <button className="btn btn-primary" onClick={() => setEditing({ id: uid("ad"), name: "", email: "", role: "operations", status: "invited" })}>Invite administrator</button>
      </PageHeader>
      <p className="text-sm text-muted">Role based access for the operations team. Permissions are enforced by the backend, not the interface.</p>
      <Card title="Role permissions" action={<span className="text-sm text-muted">What each role can do in the console</span>}>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {(Object.keys(roles) as AdminRole[]).map((r) => (
            <div key={r} className="rounded-box border border-base-300 p-4">
              <p className="font-semibold">{adminRole[r]}</p>
              <p className="mt-1 text-sm text-muted">{roles[r].summary}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">{roles[r].scopes.map((s) => <span key={s} className="badge badge-ghost">{s}</span>)}</div>
            </div>
          ))}
        </div>
      </Card>
      <FilterBar query={query} onQuery={setQuery} placeholder="Search administrators" results={rows.length} noun="administrator"
        active={(role ? 1 : 0) + (status ? 1 : 0)} onReset={() => { setQuery(""); setRole(""); setStatus(""); }}>
        <Field label="Role">
          <select className="select" value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="">All roles</option>{Object.entries(adminRole).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </Field>
        <Field label="Status">
          <select className="select" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All</option>{Object.entries(state_).map(([id, s]) => <option key={id} value={id}>{s.text}</option>)}
          </select>
        </Field>
      </FilterBar>
      <DataTable rows={rows} empty="Invite the people who run operations, finance, support and marketing" columns={[
        { head: "Administrator", cell: (a) => <><p className="font-semibold">{a.name}</p><p className="text-sm text-muted">{a.email}</p></> },
        { head: "Role", cell: (a) => adminRole[a.role] },
        { head: "Permissions", cell: (a) => `${roles[a.role].scopes.length} scopes` },
        { head: "Last active", cell: (a) => (a.lastLogin ? ago(a.lastLogin) : "Never") },
        { head: "Status", cell: (a) => <Status label={state_[a.status]} /> },
        { head: "", cell: (a) => a.id !== admin.id && (
          <div className="flex justify-end gap-2">
            <button className="btn btn-sm" onClick={() => setEditing(a)}>Edit</button>
            <button className="btn btn-sm" onClick={() => setChange(a)}>{a.status === "disabled" ? "Reactivate" : "Suspend"}</button>
          </div>), align: "right" },
      ]} />
      <Modal open={!!editing} title={isNew ? "Invite administrator" : "Edit administrator"} onClose={() => setEditing(null)}>
        {editing && (
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); dispatch({ type: "saveAdmin", admin: editing, actor }); toast(isNew ? `${editing.name} invited` : "Saved"); setEditing(null); }}>
            <Field label="Full name"><input required className="input w-full" value={editing.name} placeholder="e.g. Grace Okonkwo" onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></Field>
            <Field label="Work email"><input required type="email" className="input w-full" value={editing.email} onChange={(e) => setEditing({ ...editing, email: e.target.value })} /></Field>
            <Field label="Role" hint={roles[editing.role].summary}>
              <select className="select w-full" value={editing.role} onChange={(e) => setEditing({ ...editing, role: e.target.value as AdminRole })}>
                {Object.entries(adminRole).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
              </select>
            </Field>
            <button className="btn btn-primary btn-block">{isNew ? "Send invite" : "Save"}</button>
          </form>
        )}
      </Modal>
      <Confirm open={!!change} title={change?.status === "disabled" ? "Reactivate this administrator?" : "Suspend this administrator?"} danger={change?.status !== "disabled"}
        body={change ? `${change.name}. This is recorded in the audit log.` : ""} action={change?.status === "disabled" ? "Reactivate" : "Suspend"}
        onConfirm={() => { if (change) { dispatch({ type: "saveAdmin", admin: { ...change, status: change.status === "disabled" ? "active" : "disabled" }, actor }); toast(`${change.name} updated`); } }}
        onClose={() => setChange(null)} />
    </>
  );
}
