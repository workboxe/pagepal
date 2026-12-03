"use client";

import { useState } from "react";
import type { Campus, University } from "@shared/types";
import { uid } from "@shared/format";
import { useAdmin } from "@/components/admin";
import { useStore } from "@/components/providers";
import { Card, Confirm, Empty, Field, Modal, PageHeader, Stats, Status } from "@/components/ui";

const universityStatus: Record<University["status"], { text: string; tone: "success" | "info" | "neutral" | "warning" }> = {
  live: { text: "Live", tone: "success" }, onboarding: { text: "Onboarding", tone: "info" },
  planned: { text: "Planned", tone: "neutral" }, paused: { text: "Paused", tone: "warning" },
};
const campusStatus: Record<Campus["status"], { text: string; tone: "success" | "info" | "neutral" | "warning" }> = {
  active: { text: "Active", tone: "success" }, inactive: { text: "Inactive", tone: "neutral" }, planned: { text: "Planned", tone: "info" },
};

export default function Universities() {
  const { state, dispatch, toast } = useStore();
  const { actor } = useAdmin();
  const [picked, setPicked] = useState<string | null>(null);
  const [editing, setEditing] = useState<Campus | null>(null);
  const [toggle, setToggle] = useState<Campus | null>(null);
  const university = state.universities.find((u) => u.id === picked) ?? state.universities[0];
  const campuses = university ? state.campuses.filter((c) => c.universityId === university.id) : [];
  const shopsIn = (c: Campus) => state.shops.filter((s) => s.campus === c.shortName).length;
  const studentsIn = (c: Campus) => state.students.filter((s) => s.campus === c.shortName).length;
  const live = university?.status === "live";
  return (
    <>
      <PageHeader title="Universities and campuses" />
      <p className="text-sm text-muted">The pilot is live. Expansion universities stay in the pipeline until their shops are verified.</p>
      <div className="grid gap-4 lg:grid-cols-[18rem_1fr]">
        <Card title="Universities">
          <ul className="space-y-2">
            {state.universities.map((u) => (
              <li key={u.id}>
                <button onClick={() => setPicked(u.id)} className={`w-full rounded-box border p-3 text-left ${u.id === university?.id ? "border-primary bg-base-200" : "border-base-300"}`}>
                  <span className="flex items-center justify-between gap-2"><span className="font-semibold">{u.shortName}</span><Status label={universityStatus[u.status]} /></span>
                  <span className="text-sm text-muted">{u.name}</span>
                </button>
              </li>
            ))}
          </ul>
        </Card>
        {university ? (
          <div className="space-y-4">
            <Card>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div><h2 className="text-lg font-semibold">{university.name}</h2><p className="text-sm text-muted">{university.type} university, {university.state}, {campuses.length} campuses</p></div>
                <select className="select" aria-label="University status" value={university.status}
                  onChange={(e) => { dispatch({ type: "saveUniversity", university: { ...university, status: e.target.value as University["status"] }, actor }); toast("Status changed"); }}>
                  {Object.entries(universityStatus).map(([id, s]) => <option key={id} value={id}>{s.text}</option>)}
                </select>
              </div>
              <div className="mt-5">
                <Stats items={[
                  { label: "Students", value: live ? state.students.length : 0 },
                  { label: "Shops", value: live ? state.shops.length : 0 },
                  { label: "Orders", value: live ? state.orders.length : 0 },
                  { label: "Campuses", value: campuses.length },
                ]} />
              </div>
              {university.notes && <p className="mt-4 text-sm text-muted">{university.notes}</p>}
            </Card>
            <Card title="Campus locations" action={
              <button className="btn btn-primary btn-sm" onClick={() => setEditing({ id: uid("cp"), universityId: university.id, name: "", shortName: "", state: university.state, address: "", repName: "", status: "active" })}>Add campus</button>}>
              <p className="-mt-3 mb-4 text-sm text-muted">Active campuses accept student orders.</p>
              {!campuses.length && <Empty title="No campuses added for this university yet" art="empty" />}
              <ul className="divide-y divide-base-300">
                {campuses.map((c) => (
                  <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                    <div className="min-w-0"><p className="font-semibold">{c.name}</p><p className="text-sm text-muted">{c.address || c.state}</p></div>
                    <div className="text-sm text-muted">{studentsIn(c)} students, {shopsIn(c)} shops</div>
                    <div className="text-sm">{c.repName || "No rep"}</div>
                    <Status label={campusStatus[c.status]} />
                    <div className="flex gap-2">
                      <button className="btn btn-sm" onClick={() => setEditing(c)}>Edit</button>
                      <button className="btn btn-sm" onClick={() => setToggle(c)}>{c.status === "active" ? "Deactivate" : "Activate"}</button>
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        ) : <Card><Empty title="No universities yet" art="empty" /></Card>}
      </div>
      <Modal open={!!editing} title={editing && state.campuses.some((c) => c.id === editing.id) ? "Edit campus" : "Add campus"} onClose={() => setEditing(null)}>
        {editing && (
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); dispatch({ type: "saveCampus", campus: editing, actor }); toast("Campus saved"); setEditing(null); }}>
            <Field label="Campus name"><input required className="input w-full" value={editing.name} placeholder="e.g. Main campus" onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Short name"><input required className="input w-full" value={editing.shortName} onChange={(e) => setEditing({ ...editing, shortName: e.target.value })} /></Field>
              <Field label="State"><input className="input w-full" value={editing.state} onChange={(e) => setEditing({ ...editing, state: e.target.value })} /></Field>
            </div>
            <Field label="Address"><input className="input w-full" value={editing.address} onChange={(e) => setEditing({ ...editing, address: e.target.value })} /></Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Campus representative"><input className="input w-full" value={editing.repName} onChange={(e) => setEditing({ ...editing, repName: e.target.value })} /></Field>
              <Field label="Status">
                <select className="select w-full" value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value as Campus["status"] })}>
                  {Object.entries(campusStatus).map(([id, s]) => <option key={id} value={id}>{s.text}</option>)}
                </select>
              </Field>
            </div>
            <button className="btn btn-primary btn-block">Save campus</button>
          </form>
        )}
      </Modal>
      <Confirm open={!!toggle} title={toggle?.status === "active" ? "Deactivate this campus?" : "Activate this campus?"} danger={toggle?.status === "active"}
        body={toggle ? `${toggle.name}. This is recorded in the audit log.` : ""} action={toggle?.status === "active" ? "Deactivate" : "Activate"}
        onConfirm={() => { if (toggle) { dispatch({ type: "saveCampus", campus: { ...toggle, status: toggle.status === "active" ? "inactive" : "active" }, actor }); toast(`${toggle.name} updated`); } }}
        onClose={() => setToggle(null)} />
    </>
  );
}
