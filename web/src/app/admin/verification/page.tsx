"use client";

import { useState } from "react";
import { CheckCircleIcon, DocumentTextIcon } from "@heroicons/react/24/outline";
import { ago } from "@shared/format";
import { verification } from "@shared/labels";
import type { Shop, Verification } from "@shared/types";
import { useAdmin } from "@/components/admin";
import { useStore } from "@/components/providers";
import { Empty, PageHeader, Stats, Status, Tabs } from "@/components/ui";

const stages: Verification[] = ["pending", "under_review", "needs_info", "approved", "rejected"];
const stageLabel: Record<string, string> = { pending: "New applications", under_review: "Awaiting review", needs_info: "Additional information", approved: "Approved", rejected: "Rejected" };

const checks = (s: Shop) => [
  { label: "Business name and owner captured", done: !!s.ownerName },
  { label: "Contact phone and email reachable", done: !!(s.phone && s.email) },
  { label: "Trading address matches campus", done: !!(s.address || s.location) },
  { label: "All documents uploaded", done: (s.documents ?? []).length >= 2 },
  { label: "Documents verified", done: (s.documents ?? []).length > 0 && (s.documents ?? []).every((d) => d.status === "verified") },
  { label: "Services and pricing provided", done: s.services.length > 0 },
];

export default function VerificationQueue() {
  const { state, dispatch, toast } = useStore();
  const { actor } = useAdmin();
  const [tab, setTab] = useState<Verification>("pending");
  const [picked, setPicked] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const list = state.shops.filter((s) => s.verification === tab);
  const shop = list.find((s) => s.id === picked) ?? list[0];
  const decide = (value: Verification, done: string) => {
    if (!shop) return;
    dispatch({ type: "setVerification", shopId: shop.id, value, actor, reason: note.trim() || undefined, notes: note.trim() || undefined });
    toast(`${shop.name}: ${done}`);
    setNote(""); setPicked(null);
  };
  return (
    <>
      <PageHeader title="Shop verification" />
      <p className="text-sm text-muted">Approve only shops whose documents and campus presence check out. Unapproved shops stay hidden from students.</p>
      <Stats items={stages.map((id) => ({ label: stageLabel[id], value: state.shops.filter((s) => s.verification === id).length }))} />
      <Tabs value={tab} onChange={(v) => { setTab(v); setPicked(null); }} items={stages.map((id) => ({ id, label: stageLabel[id], count: state.shops.filter((s) => s.verification === id).length }))} />
      <div className="grid items-start gap-4 lg:grid-cols-[20rem_1fr]">
        <div className="surface divide-y divide-base-300">
          <p className="p-4 text-sm font-semibold">{stageLabel[tab]}, {list.length}</p>
          {!list.length && <p className="p-4 text-sm text-muted">Nothing in this stage. A quiet queue is a good queue.</p>}
          {list.map((s) => (
            <button key={s.id} onClick={() => { setPicked(s.id); setNote(""); }} className={`block w-full p-4 text-left ${s.id === shop?.id ? "bg-base-200" : ""}`}>
              <p className="font-semibold">{s.name}</p>
              <p className="text-sm text-muted">{s.campus ?? s.location}, applied {ago(s.joinedAt)}</p>
              <Status label={verification[s.verification]} />
            </button>
          ))}
        </div>
        {shop ? (
          <div className="space-y-4">
            <div className="surface space-y-5 p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div><h2 className="text-lg font-semibold">{shop.name}</h2><p className="text-sm text-muted">{shop.ownerName}, {shop.phone}, {shop.campus ?? shop.location}</p></div>
                <Status label={verification[shop.verification]} />
              </div>
              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <p className="mb-3 text-sm font-semibold">Verification checklist</p>
                  <ul className="space-y-2 text-sm">
                    {checks(shop).map((c) => (
                      <li key={c.label} className="flex items-center gap-2">
                        <CheckCircleIcon className={`size-5 ${c.done ? "text-success" : "text-base-300"}`} /><span className={c.done ? "" : "text-muted"}>{c.label}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 text-xs text-muted">{checks(shop).filter((c) => c.done).length} of {checks(shop).length} checks complete</p>
                </div>
                <div>
                  <p className="mb-3 text-sm font-semibold">Submitted documents</p>
                  <ul className="space-y-2 text-sm">
                    {(shop.documents ?? []).map((d) => (
                      <li key={d.name} className="flex items-center justify-between gap-3"><span className="flex items-center gap-2"><DocumentTextIcon className="size-5 text-info" />{d.name}</span>
                        <span className={d.status === "verified" ? "text-success" : d.status === "rejected" ? "text-error" : "text-warning"}>{d.status === "verified" ? "Verified" : d.status === "rejected" ? "Rejected" : "Pending"}</span></li>
                    ))}
                    {!(shop.documents ?? []).length && <li className="text-muted">No documents submitted.</li>}
                  </ul>
                  <p className="mt-3 text-xs text-muted">Document views are logged. Do not download unless a decision depends on it.</p>
                </div>
              </div>
            </div>
            <div className="surface space-y-4 p-6">
              <label className="block space-y-2"><span className="text-sm font-semibold">Internal review note</span>
                <textarea className="textarea w-full" rows={3} value={note} placeholder="What did you verify? What is missing?" onChange={(e) => setNote(e.target.value)} /></label>
              <div className="flex flex-wrap gap-3">
                <button className="btn btn-primary" onClick={() => decide("approved", "approved and activated")}>Approve and activate</button>
                <button className="btn" disabled={!note.trim()} onClick={() => decide("needs_info", "more information requested")}>Request information</button>
                <button className="btn" disabled={!note.trim()} onClick={() => decide("rejected", "application rejected")}>Reject</button>
              </div>
              <p className="text-xs text-muted">Requesting information or rejecting needs a note, which the shop sees. Approved shops become visible to students at once.</p>
            </div>
          </div>
        ) : <div className="surface"><Empty title="Select an application to review it" art="done" /></div>}
      </div>
    </>
  );
}
