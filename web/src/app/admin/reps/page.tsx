"use client";

import { useState } from "react";
import { uid } from "@shared/format";
import type { Rep } from "@shared/types";
import { useAdmin } from "@/components/admin";
import { useStore } from "@/components/providers";
import { DataTable, Field, Modal, PageHeader, Status, Switch } from "@/components/ui";

export default function Reps() {
  const { state, dispatch, toast } = useStore();
  const { actor } = useAdmin();
  const [editing, setEditing] = useState<Rep | null>(null);
  return (
    <>
      <PageHeader title="Campus representatives">
        <button className="btn btn-primary" onClick={() => setEditing({ id: uid("r"), name: "", email: "", area: "", status: "active" })}>Add representative</button>
      </PageHeader>
      <DataTable rows={state.reps} columns={[
        { head: "Name", cell: (r) => <><p className="font-semibold">{r.name}</p><p className="text-sm text-muted">{r.email}</p></> },
        { head: "Area covered", cell: (r) => r.area },
        { head: "State", cell: (r) => <Status label={r.status === "active" ? { text: "Active", tone: "success" } : { text: "Suspended", tone: "danger" }} /> },
        { head: "", cell: (r) => <button className="btn btn-sm" onClick={() => setEditing(r)}>Edit</button>, align: "right" },
      ]} />
      <Modal open={!!editing} title="Representative" onClose={() => setEditing(null)}>
        {editing && (
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); dispatch({ type: "saveRep", rep: editing, actor }); toast("Saved"); setEditing(null); }}>
            <Field label="Name"><input required className="input" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></Field>
            <Field label="Email"><input required type="email" className="input" value={editing.email} onChange={(e) => setEditing({ ...editing, email: e.target.value })} /></Field>
            <Field label="Area covered"><input required className="input" value={editing.area} onChange={(e) => setEditing({ ...editing, area: e.target.value })} /></Field>
            <Switch label="Active" checked={editing.status === "active"} onChange={(v) => setEditing({ ...editing, status: v ? "active" : "suspended" })} />
            <button className="btn btn-primary btn-block">Save</button>
          </form>
        )}
      </Modal>
    </>
  );
}
