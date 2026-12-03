"use client";

import { useState } from "react";
import { uid } from "@shared/format";
import { staffRole } from "@shared/labels";
import type { Staff, StaffRole, } from "@shared/types";
import { useStore } from "@/components/providers";
import { useShop } from "@/components/shop";
import { Card, Confirm, DataTable, Field, Modal, PageHeader, Rows, Status, Switch } from "@/components/ui";

const roles: StaffRole[] = ["manager", "operator", "counter"];
const permissionList: [string, string][] = [
  ["view_orders", "View orders"], ["accept_orders", "Accept orders"], ["move_jobs", "Move jobs through stages"],
  ["download", "Download documents"], ["analytics", "View analytics"], ["services", "Manage services and pricing"],
  ["profile", "Edit shop profile"], ["staff", "Manage staff"], ["settings", "Manage settings"],
];
const all = permissionList.map(([id]) => id);
const defaults: Record<string, string[]> = {
  owner: all, manager: all, operator: ["view_orders", "accept_orders", "move_jobs", "download"], counter: ["view_orders"],
};

export default function StaffPage() {
  const { state, dispatch, toast } = useStore();
  const { shop, member } = useShop();
  const [invite, setInvite] = useState<Staff | null>(null);
  const [revoking, setRevoking] = useState<Staff | null>(null);
  const team = state.staff.filter((s) => s.shopId === shop.id);
  const [access, setAccess] = useState<Staff | null>(null);
  const save = (staff: Staff) => dispatch({ type: "saveStaff", staff, actor: member.name });

  return (
    <>
      <PageHeader title="Staff and roles">
        <button className="btn btn-primary" onClick={() => setInvite({ id: uid("sf"), shopId: shop.id, name: "", email: "", role: "operator", status: "invited" })}>Invite staff</button>
      </PageHeader>
      <DataTable rows={team} columns={[
        { head: "Name", cell: (s) => <><p className="font-medium">{s.name}</p><p className="text-sm text-muted">{s.email}</p></> },
        { head: "Role", cell: (s) => s.role === "owner" ? staffRole.owner.text : (
          <select className="select select-sm min-w-40" aria-label={`Role for ${s.name}`} value={s.role} onChange={(e) => save({ ...s, role: e.target.value as StaffRole })}>
            {roles.map((r) => <option key={r} value={r}>{staffRole[r].text}</option>)}
          </select>
        ) },
        { head: "State", cell: (s) => <Status label={s.status === "active" ? { text: "Active", tone: "success" } : s.status === "invited" ? { text: "Invited", tone: "warning" } : { text: "Disabled", tone: "danger" }} /> },
        { head: "", cell: (s) => s.role !== "owner" && (
          <div className="flex justify-end gap-2">
            <button className="btn btn-sm" onClick={() => setAccess(s)}>Permissions</button>
            {s.status === "revoked"
              ? <button className="btn btn-sm" onClick={() => save({ ...s, status: "active" })}>Restore</button>
              : <button className="btn btn-ghost btn-sm text-error" onClick={() => setRevoking(s)}>Disable</button>}
          </div>
        ), align: "right" },
      ]} />
      <Card title="What each role can do">
        <Rows items={Object.values(staffRole).map((r) => [r.text, r.can])} />
        <p className="mt-4 text-sm text-muted">Each person signs in with their own email. To try a role, sign out and sign in with that email.</p>
      </Card>
      <Modal open={!!access} title="Permissions" onClose={() => setAccess(null)}>
        {access && (
          <div className="space-y-1">
            <p className="mb-2 text-sm text-muted">{access.name} can do the following.</p>
            {permissionList.map(([id, label]) => {
              const on = (access.permissions ?? defaults[access.role] ?? []).includes(id);
              return <Switch key={id} label={label} checked={on} onChange={(v) => {
                const current = access.permissions ?? defaults[access.role] ?? [];
                const next = { ...access, permissions: v ? [...current, id] : current.filter((p) => p !== id) };
                setAccess(next);
                save(next);
              }} />;
            })}
          </div>
        )}
      </Modal>
      <Modal open={!!invite} title="Invite staff" onClose={() => setInvite(null)}>
        {invite && (
          <form className="space-y-4" onSubmit={(e) => {
            e.preventDefault();
            if (state.staff.some((s) => s.status !== "revoked" && s.email.toLowerCase() === invite.email.toLowerCase()))
              return toast("That email is already on a team");
            save(invite);
            toast("Invite sent");
            setInvite(null);
          }}>
            <Field label="Name"><input required className="input" value={invite.name} onChange={(e) => setInvite({ ...invite, name: e.target.value })} /></Field>
            <Field label="Email"><input type="email" required className="input" value={invite.email} onChange={(e) => setInvite({ ...invite, email: e.target.value })} /></Field>
            <Field label="Role" hint={staffRole[invite.role].can}>
              <select className="select" value={invite.role} onChange={(e) => setInvite({ ...invite, role: e.target.value as StaffRole })}>
                {roles.map((r) => <option key={r} value={r}>{staffRole[r].text}</option>)}
              </select>
            </Field>
            <button className="btn btn-primary btn-block">Send invite</button>
          </form>
        )}
      </Modal>
      <Confirm open={!!revoking} title="Disable staff member" body={`${revoking?.name} will lose access straight away.`} action="Disable" danger
        onClose={() => setRevoking(null)} onConfirm={() => revoking && save({ ...revoking, status: "revoked" })} />
    </>
  );
}
