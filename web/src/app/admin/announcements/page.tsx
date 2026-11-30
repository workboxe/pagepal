"use client";

import { useState } from "react";
import { dateTime } from "@shared/format";
import type { Announcement } from "@shared/types";
import { useAdmin } from "@/components/admin";
import { useStore } from "@/components/providers";
import { Card, DataTable, Field, PageHeader } from "@/components/ui";

const audiences = { students: "Students", shops: "Print shops", everyone: "Everyone" };
const channels = { push: "Push", email: "Email", banner: "In app banner" };

export default function Announcements() {
  const { state, dispatch, toast } = useStore();
  const { actor } = useAdmin();
  const empty = { title: "", message: "", audience: "students" as Announcement["audience"], channel: "push" as Announcement["channel"] };
  const [form, setForm] = useState(empty);
  return (
    <>
      <PageHeader title="Announcements" />
      <Card title="Send an announcement">
        <form className="max-w-2xl space-y-4" onSubmit={(e) => {
          e.preventDefault();
          dispatch({ type: "announce", announcement: form, actor });
          if (form.channel === "banner") dispatch({ type: "saveConfig", config: { ...state.config, bannerEnabled: true, bannerText: form.message }, actor });
          setForm(empty);
          toast("Announcement sent");
        }}>
          <Field label="Title"><input required className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
          <Field label="Message"><textarea required className="textarea" rows={3} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} /></Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Audience">
              <select className="select" value={form.audience} onChange={(e) => setForm({ ...form, audience: e.target.value as Announcement["audience"] })}>
                {Object.entries(audiences).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
              </select>
            </Field>
            <Field label="Channel">
              <select className="select" value={form.channel} onChange={(e) => setForm({ ...form, channel: e.target.value as Announcement["channel"] })}>
                {Object.entries(channels).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
              </select>
            </Field>
          </div>
          <button className="btn btn-primary px-8">Send</button>
        </form>
      </Card>
      <DataTable rows={state.announcements} empty="Nothing sent yet" columns={[
        { head: "Announcement", cell: (a) => <><p className="font-semibold">{a.title}</p><p className="text-sm text-muted">{a.message}</p></> },
        { head: "Audience", cell: (a) => audiences[a.audience] },
        { head: "Channel", cell: (a) => channels[a.channel] },
        { head: "Sent", cell: (a) => dateTime(a.at) },
        { head: "Reach", cell: (a) => a.reach, align: "right" },
      ]} />
    </>
  );
}
