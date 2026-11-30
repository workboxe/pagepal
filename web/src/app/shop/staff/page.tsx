"use client";

import { useState } from "react";
import { uid } from "@shared/format";
import { staffRole } from "@shared/labels";
import type { Staff, StaffRole, } from "@shared/types";
import { useStore } from "@/components/providers";
import { useShop } from "@/components/shop";
import { Card, Confirm, DataTable, Field, Modal, PageHeader, Rows, Status } from "@/components/ui";

const roles: StaffRole[] = ["manager", "operator", "counter"];

export default function StaffPage() {
  const { state, dispatch, toast } = useStore();
  const { shop } = useShop();
  const [invite, setInvite] = useState<Staff | null>(null);
  const [revoking, setRevoking] = useState<Staff | null>(null);
  const team = state.staff.filter((s) => s.shopId === shop.id && s.status !== "revoked");
  const save = (staff: Staff) => dispatch({ type: "saveStaff", staff });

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
        { head: "State", cell: (s) => <Status label={s.status === "active" ? { text: "Active", tone: "success" } : { text: "Invited", tone: "warning" }} /> },
        { head: "", cell: (s) => s.role !== "owner" && <button className="btn btn-ghost btn-sm text-error" onClick={() => setRevoking(s)}>Remove</button>, align: "right" },
      ]} />
      <Card title="What each role can do">
        <Rows items={Object.values(staffRole).map((r) => [r.text, r.can])} />
        <p className="mt-4 text-sm text-muted">Each person signs in with their own email. To try a role, sign out and sign in with that email.</p>
      </Card>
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
      <Confirm open={!!revoking} title="Remove staff member" body={`${revoking?.name} will lose access straight away.`} action="Remove" danger
        onClose={() => setRevoking(null)} onConfirm={() => revoking && save({ ...revoking, status: "revoked" })} />
    </>
  );
}
