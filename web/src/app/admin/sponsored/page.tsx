"use client";

import { useState } from "react";
import { uid } from "@shared/format";
import type { Campaign } from "@shared/types";
import { useAdmin } from "@/components/admin";
import { useStore } from "@/components/providers";
import { DataTable, Field, Modal, PageHeader, Status } from "@/components/ui";
import { percent } from "@/lib/stats";

const blank = (): Campaign => ({ id: uid("a"), title: "", sponsor: "", category: "Scholarship", body: "", status: "draft", impressions: 0, clicks: 0 });

export default function Sponsored() {
  const { state, dispatch, toast } = useStore();
  const { actor } = useAdmin();
  const [editing, setEditing] = useState<Campaign | null>(null);
  const text = (key: "title" | "sponsor", label: string) => editing && (
    <Field label={label}><input required className="input" value={editing[key]} onChange={(e) => setEditing({ ...editing, [key]: e.target.value })} /></Field>
  );
  return (
    <>
      <PageHeader title="Sponsored content"><button className="btn btn-primary" onClick={() => setEditing(blank())}>New campaign</button></PageHeader>
      <p className="text-sm text-muted">Placements are always labelled, never use student documents and never change shop ranking.</p>
      <DataTable rows={state.campaigns} empty="No campaigns" columns={[
        { head: "Campaign", cell: (c) => <><p className="font-semibold">{c.title}</p><p className="text-sm text-muted">{c.sponsor}, {c.category}</p></> },
        { head: "State", cell: (c) => <Status label={c.status === "active" ? { text: "Active", tone: "success" } : c.status === "paused" ? { text: "Paused", tone: "warning" } : { text: "Draft", tone: "neutral" }} /> },
        { head: "Views", cell: (c) => c.impressions, align: "right" },
        { head: "Taps", cell: (c) => c.clicks, align: "right" },
        { head: "Rate", cell: (c) => percent(c.clicks, c.impressions), align: "right" },
        { head: "", cell: (c) => <button className="btn btn-sm" onClick={() => setEditing(c)}>Edit</button>, align: "right" },
      ]} />
      <Modal open={!!editing} title="Campaign" onClose={() => setEditing(null)}>
        {editing && (
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); dispatch({ type: "saveCampaign", campaign: editing, actor }); toast("Saved"); setEditing(null); }}>
            {text("title", "Title")}
            {text("sponsor", "Sponsor")}
            <Field label="Category">
              <select className="select" value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })}>
                {["Scholarship", "Internship", "Competition", "Event", "Product or service"].map((c) => <option key={c}>{c}</option>)}
              </select>
            </Field>
            <Field label="Message"><textarea required className="textarea" rows={3} value={editing.body} onChange={(e) => setEditing({ ...editing, body: e.target.value })} /></Field>
            <Field label="State">
              <select className="select" value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value as Campaign["status"] })}>
                <option value="draft">Draft</option><option value="active">Active</option><option value="paused">Paused</option>
              </select>
            </Field>
            <button className="btn btn-primary btn-block">Save campaign</button>
          </form>
        )}
      </Modal>
    </>
  );
}
