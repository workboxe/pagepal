"use client";

import { useState } from "react";
import { uid } from "@shared/format";
import type { Campaign, CampaignStatus } from "@shared/types";
import { useAdmin } from "@/components/admin";
import { useStore } from "@/components/providers";
import { Confirm, DataTable, Field, FilterBar, Modal, PageHeader, Stats, Status } from "@/components/ui";
import { percent } from "@/lib/stats";

const categories = ["Scholarship", "Internship", "Graduate programme", "Competition", "Hackathon", "Fellowship", "Campus event", "Student discount", "Product", "Announcement"];
const label: Record<CampaignStatus, { text: string; tone: "success" | "warning" | "neutral" | "info" | "danger" }> = {
  active: { text: "Live", tone: "success" }, pending: { text: "Pending", tone: "warning" }, paused: { text: "Paused", tone: "info" },
  draft: { text: "Draft", tone: "neutral" }, ended: { text: "Expired", tone: "neutral" }, rejected: { text: "Rejected", tone: "danger" },
};
const blank = (): Campaign => ({ id: uid("a"), title: "", sponsor: "", category: "Scholarship", body: "", status: "pending", impressions: 0, clicks: 0, destinationUrl: "", startDate: "", endDate: "" });

export default function Sponsored() {
  const { state, dispatch, toast } = useStore();
  const { actor } = useAdmin();
  const [editing, setEditing] = useState<Campaign | null>(null);
  const [change, setChange] = useState<{ c: Campaign; to: CampaignStatus; title: string; body: string; danger?: boolean } | null>(null);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [category, setCategory] = useState("");
  const rows = state.campaigns.filter((c) => (!status || c.status === status) && (!category || c.category === category) &&
    `${c.title} ${c.sponsor} ${c.category}`.toLowerCase().includes(query.trim().toLowerCase()));
  const views = state.campaigns.reduce((n, c) => n + c.impressions, 0);
  const taps = state.campaigns.reduce((n, c) => n + c.clicks, 0);
  const ask = (c: Campaign, to: CampaignStatus, title: string, body: string, danger = false) => setChange({ c, to, title, body, danger });
  return (
    <>
      <PageHeader title="Advertising and opportunities"><button className="btn btn-primary" onClick={() => setEditing(blank())}>New campaign</button></PageHeader>
      <p className="text-sm text-muted">Sponsored scholarships, internships and campus offers. Every placement is labelled, never interrupts checkout and never changes shop ranking.</p>
      <Stats items={[
        { label: "Total campaigns", value: state.campaigns.length },
        { label: "Live now", value: state.campaigns.filter((c) => c.status === "active").length },
        { label: "Pending approval", value: state.campaigns.filter((c) => c.status === "pending").length },
        { label: "Engagement rate", value: views ? percent(taps, views) : "None" },
      ]} />
      <FilterBar query={query} onQuery={setQuery} placeholder="Search campaigns by title, organisation or category" results={rows.length} noun="campaign"
        active={(status ? 1 : 0) + (category ? 1 : 0)} onReset={() => { setQuery(""); setStatus(""); setCategory(""); }}>
        <Field label="Status"><select className="select" value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All</option>{Object.entries(label).map(([id, s]) => <option key={id} value={id}>{s.text}</option>)}</select></Field>
        <Field label="Category"><select className="select" value={category} onChange={(e) => setCategory(e.target.value)}><option value="">All</option>{categories.map((c) => <option key={c}>{c}</option>)}</select></Field>
      </FilterBar>
      <DataTable rows={rows} empty="Create a sponsored opportunity for students on the pilot campus" columns={[
        { head: "Campaign", cell: (c) => <><p className="font-semibold">{c.title}</p><p className="text-sm text-muted">{c.sponsor}</p></> },
        { head: "Category", cell: (c) => c.category },
        { head: "Placement", cell: (c) => c.campus ?? "All campuses" },
        { head: "Impressions", cell: (c) => c.impressions, align: "right" },
        { head: "Clicks", cell: (c) => c.clicks, align: "right" },
        { head: "CTR", cell: (c) => (c.impressions ? percent(c.clicks, c.impressions) : "None"), align: "right" },
        { head: "Runs until", cell: (c) => c.endDate || "Open ended" },
        { head: "Status", cell: (c) => <Status label={label[c.status]} /> },
        { head: "", cell: (c) => (
          <div className="flex justify-end gap-2">
            <button className="btn btn-sm" onClick={() => setEditing(c)}>Edit</button>
            {c.status === "pending" && <button className="btn btn-sm" onClick={() => ask(c, "active", "Approve this campaign?", "It goes live to students with the sponsored label attached.")}>Approve</button>}
            {c.status === "pending" && <button className="btn btn-sm" onClick={() => ask(c, "rejected", "Reject this campaign?", "It will not be shown to students.", true)}>Reject</button>}
            {c.status === "active" && <button className="btn btn-sm" onClick={() => ask(c, "paused", "Pause campaign?", "It stops showing to students immediately.")}>Pause</button>}
            {c.status === "paused" && <button className="btn btn-sm" onClick={() => ask(c, "active", "Resume campaign?", "It returns to student placements.")}>Resume</button>}
            {["active", "paused", "pending"].includes(c.status) && <button className="btn btn-sm" onClick={() => ask(c, "ended", "End this campaign?", "It is archived and can no longer show.", true)}>End</button>}
          </div>), align: "right" },
      ]} />
      <Modal open={!!editing} title={editing && state.campaigns.some((c) => c.id === editing.id) ? "Edit campaign" : "New campaign"} onClose={() => setEditing(null)}>
        {editing && (
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); dispatch({ type: "saveCampaign", campaign: editing, actor }); toast("Campaign saved"); setEditing(null); }}>
            <Field label="Campaign title"><input required className="input w-full" value={editing.title} placeholder="e.g. Annual scholarship 2027" onChange={(e) => setEditing({ ...editing, title: e.target.value })} /></Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Organisation"><input required className="input w-full" value={editing.sponsor} onChange={(e) => setEditing({ ...editing, sponsor: e.target.value })} /></Field>
              <Field label="Category"><select className="select w-full" value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })}>{categories.map((c) => <option key={c}>{c}</option>)}</select></Field>
            </div>
            <Field label="Description"><textarea required className="textarea w-full" rows={3} value={editing.body} placeholder="What is the offer, who is eligible, what should a student do?" onChange={(e) => setEditing({ ...editing, body: e.target.value })} /></Field>
            <Field label="Destination link"><input type="url" className="input w-full" value={editing.destinationUrl ?? ""} placeholder="https://" onChange={(e) => setEditing({ ...editing, destinationUrl: e.target.value })} /></Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Start date"><input type="date" className="input w-full" value={editing.startDate ?? ""} onChange={(e) => setEditing({ ...editing, startDate: e.target.value })} /></Field>
              <Field label="End date"><input type="date" className="input w-full" value={editing.endDate ?? ""} onChange={(e) => setEditing({ ...editing, endDate: e.target.value })} /></Field>
            </div>
            <p className="text-xs text-muted">New campaigns start as pending. Approve one to place it in student placements.</p>
            <button className="btn btn-primary btn-block">Save campaign</button>
          </form>
        )}
      </Modal>
      <Confirm open={!!change} title={change?.title ?? ""} body={change?.body} danger={change?.danger} action="Confirm" onClose={() => setChange(null)}
        onConfirm={() => { if (change) { dispatch({ type: "saveCampaign", campaign: { ...change.c, status: change.to }, actor }); toast(`${change.c.title}: ${label[change.to].text.toLowerCase()}`); } }} />
    </>
  );
}
