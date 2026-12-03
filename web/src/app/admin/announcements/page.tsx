"use client";

import { useState } from "react";
import { dateTime } from "@shared/format";
import type { Announcement, AnnouncementAudience } from "@shared/types";
import { useAdmin } from "@/components/admin";
import { useStore } from "@/components/providers";
import { Confirm, DataTable, Field, FilterBar, Modal, PageHeader, Stats, Status } from "@/components/ui";

const audiences: Record<AnnouncementAudience, string> = {
  students: "All students", shops: "Print shop owners", everyone: "Everyone", universities: "Specific universities",
  campuses: "Specific campuses", employees: "Shop employees", reps: "Campus representatives",
};
const channels = { in_app: "In app", push: "Push notification", email: "Email", banner: "In app banner" };
const stateLabel = { published: { text: "Published", tone: "success" }, scheduled: { text: "Scheduled", tone: "info" }, expired: { text: "Expired", tone: "neutral" } } as const;

const blank = { title: "", message: "", audience: "students" as AnnouncementAudience, channel: "in_app" as Announcement["channel"], publishAt: "", expiresAt: "" };
const stamp = (value: string) => (value ? new Date(value).getTime() : undefined);

export default function Announcements() {
  const { state, dispatch, toast } = useStore();
  const { actor } = useAdmin();
  const [form, setForm] = useState<typeof blank | null>(null);
  const [publish, setPublish] = useState<Announcement | null>(null);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [audience, setAudience] = useState("");
  const [now] = useState(() => Date.now());
  const current = (a: Announcement) => (a.expiresAt && a.expiresAt < now ? "expired" : a.status ?? "published");
  const rows = state.announcements.filter((a) => (!status || current(a) === status) && (!audience || a.audience === audience) &&
    `${a.title} ${a.message}`.toLowerCase().includes(query.trim().toLowerCase()));
  const count = (s: string) => state.announcements.filter((a) => current(a) === s).length;
  return (
    <>
      <PageHeader title="Announcements"><button className="btn btn-primary" onClick={() => setForm({ ...blank })}>New announcement</button></PageHeader>
      <p className="text-sm text-muted">Platform wide communication. Order notifications stay separate from promotional messages.</p>
      <Stats items={[
        { label: "Published", value: count("published") }, { label: "Scheduled", value: count("scheduled") },
        { label: "Push enabled", value: state.announcements.filter((a) => a.channel === "push").length },
      ]} />
      <FilterBar query={query} onQuery={setQuery} placeholder="Search announcements" results={rows.length} noun="announcement"
        active={(status ? 1 : 0) + (audience ? 1 : 0)} onReset={() => { setQuery(""); setStatus(""); setAudience(""); }}>
        <Field label="Status">
          <select className="select" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All</option>{Object.entries(stateLabel).map(([id, s]) => <option key={id} value={id}>{s.text}</option>)}
          </select>
        </Field>
        <Field label="Audience">
          <select className="select" value={audience} onChange={(e) => setAudience(e.target.value)}>
            <option value="">All</option>{Object.entries(audiences).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </Field>
      </FilterBar>
      <DataTable rows={rows} empty="Publish a welcome message for the launch cohort" columns={[
        { head: "Announcement", cell: (a) => <><p className="font-semibold">{a.title}</p><p className="text-sm text-muted">{a.message}</p></> },
        { head: "Audience", cell: (a) => audiences[a.audience] },
        { head: "Channel", cell: (a) => channels[a.channel] },
        { head: "Publishes", cell: (a) => dateTime(a.publishAt ?? a.at) },
        { head: "Expires", cell: (a) => (a.expiresAt ? dateTime(a.expiresAt) : "No expiry") },
        { head: "Status", cell: (a) => <Status label={stateLabel[current(a)]} /> },
        { head: "", cell: (a) => current(a) === "scheduled" ? <button className="btn btn-sm" onClick={() => setPublish(a)}>Publish now</button> : null, align: "right" },
      ]} />
      <Modal open={!!form} title="New announcement" onClose={() => setForm(null)}>
        {form && (
          <form className="space-y-4" onSubmit={(e) => {
            e.preventDefault();
            const { title, message, audience: a, channel, publishAt, expiresAt } = form;
            dispatch({ type: "announce", announcement: { title, message, audience: a, channel, publishAt: stamp(publishAt), expiresAt: stamp(expiresAt) }, actor });
            if (channel === "banner") dispatch({ type: "saveConfig", config: { ...state.config, bannerEnabled: true, bannerText: message }, actor });
            toast(stamp(publishAt) && stamp(publishAt)! > Date.now() ? "Announcement scheduled" : "Announcement published");
            setForm(null);
          }}>
            <Field label="Title"><input required className="input w-full" value={form.title} placeholder="e.g. Faster pickup this week" onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
            <Field label="Message"><textarea required className="textarea w-full" rows={3} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} /></Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Audience">
                <select className="select w-full" value={form.audience} onChange={(e) => setForm({ ...form, audience: e.target.value as AnnouncementAudience })}>
                  {Object.entries(audiences).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
                </select>
              </Field>
              <Field label="Channel">
                <select className="select w-full" value={form.channel} onChange={(e) => setForm({ ...form, channel: e.target.value as Announcement["channel"] })}>
                  {Object.entries(channels).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
                </select>
              </Field>
              <Field label="Publish at (optional)"><input type="datetime-local" className="input w-full" value={form.publishAt} onChange={(e) => setForm({ ...form, publishAt: e.target.value })} /></Field>
              <Field label="Expires at"><input type="datetime-local" className="input w-full" value={form.expiresAt} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} /></Field>
            </div>
            <p className="text-xs text-muted">Promotional messages never replace critical order notifications.</p>
            <button className="btn btn-primary btn-block">{form.publishAt ? "Schedule announcement" : "Publish announcement"}</button>
          </form>
        )}
      </Modal>
      <Confirm open={!!publish} title="Publish this announcement?" body={publish ? `It goes out to ${audiences[publish.audience].toLowerCase()} now.` : ""} action="Publish now"
        onConfirm={() => { if (publish) { dispatch({ type: "publishAnnouncement", id: publish.id, actor }); toast("Announcement published"); } }} onClose={() => setPublish(null)} />
    </>
  );
}
