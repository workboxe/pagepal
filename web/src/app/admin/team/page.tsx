"use client";

import { useState } from "react";
import { ago, uid } from "@shared/format";
import { adminRole } from "@shared/labels";
import type { AdminRole, AdminUser } from "@shared/types";
import { useAdmin } from "@/components/admin";
import { useStore } from "@/components/providers";
import { DataTable, Field, Modal, PageHeader, Status, Switch } from "@/components/ui";

export default function Team() {
  const { state, dispatch, toast } = useStore();
  const { actor, admin } = useAdmin();
  const [editing, setEditing] = useState<AdminUser | null>(null);
  return (
    <>
      <PageHeader title="Team and roles">
        <button className="btn btn-primary" onClick={() => setEditing({ id: uid("ad"), name: "", email: "", role: "support", status: "active" })}>Add admin</button>
      </PageHeader>
      <DataTable rows={state.admins} columns={[
        { head: "Name", cell: (a) => <><p className="font-semibold">{a.name}</p><p className="text-sm text-muted">{a.email}</p></> },
        { head: "Role", cell: (a) => adminRole[a.role] },
        { head: "State", cell: (a) => <Status label={a.status === "active" ? { text: "Active", tone: "success" } : { text: "Disabled", tone: "neutral" }} /> },
        { head: "Last sign in", cell: (a) => a.lastLogin ? ago(a.lastLogin) : "Never" },
        { head: "", cell: (a) => a.id !== admin.id && <button className="btn btn-sm" onClick={() => setEditing(a)}>Edit</button>, align: "right" },
      ]} />
      <Modal open={!!editing} title="Admin user" onClose={() => setEditing(null)}>
        {editing && (
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); dispatch({ type: "saveAdmin", admin: editing, actor }); toast("Saved"); setEditing(null); }}>
            <Field label="Name"><input required className="input" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></Field>
            <Field label="Email"><input required type="email" className="input" value={editing.email} onChange={(e) => setEditing({ ...editing, email: e.target.value })} /></Field>
            <Field label="Role">
              <select className="select" value={editing.role} onChange={(e) => setEditing({ ...editing, role: e.target.value as AdminRole })}>
                {Object.entries(adminRole).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
              </select>
            </Field>
            <Switch label="Active" checked={editing.status === "active"} onChange={(v) => setEditing({ ...editing, status: v ? "active" : "disabled" })} />
            <button className="btn btn-primary btn-block">Save</button>
          </form>
        )}
      </Modal>
    </>
  );
}
