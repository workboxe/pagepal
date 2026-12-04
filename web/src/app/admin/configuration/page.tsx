"use client";

import { useState } from "react";
import { dateTime } from "@shared/format";
import type { PlatformConfig } from "@shared/types";
import { useAdmin } from "@/components/admin";
import { useStore } from "@/components/providers";
import { FeeManager } from "@/components/fees";
import { Card, Confirm, Field, PageHeader, Switch } from "@/components/ui";

const fileTypes = ["pdf", "docx", "pptx", "jpg", "png"];
const methods = ["card", "bank transfer", "wallet"];

export default function Configuration() {
  const { state, dispatch, toast } = useStore();
  const { actor } = useAdmin();
  const [form, setForm] = useState<PlatformConfig>(state.config);
  const [asking, setAsking] = useState(false);
  const set = (patch: Partial<PlatformConfig>) => setForm({ ...form, ...patch });
  const pick = (key: "fileTypes" | "paymentMethods", value: string) => {
    const list = form[key] ?? [];
    set({ [key]: list.includes(value) ? list.filter((v) => v !== value) : [...list, value] });
  };
  const number = (key: keyof PlatformConfig, label: string, hint?: string) => (
    <Field label={label} hint={hint}>
      <input type="number" min={0} className="input w-full" value={(form[key] as number | undefined) ?? 0} onChange={(e) => set({ [key]: Number(e.target.value) })} />
    </Field>
  );
  const chips = (key: "fileTypes" | "paymentMethods", options: string[]) => (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = (form[key] ?? []).includes(o);
        return <button type="button" key={o} onClick={() => pick(key, o)} aria-pressed={on} className={`btn btn-sm capitalize ${on ? "btn-primary" : ""}`}>{o}</button>;
      })}
    </div>
  );
  return (
    <>
      <PageHeader title="Platform configuration">
        <button className="btn btn-primary" onClick={() => setAsking(true)}>Save changes</button>
      </PageHeader>
      <p className="text-sm text-muted">Fees, upload rules, order windows and maintenance. Every change is audited with your name.</p>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Platform fees">
          <p className="-mt-3 mb-4 text-sm text-muted">The per document fee is published below. The service fee is charged on top of printing.</p>
          {number("serviceFeePercent", "Service fee (%)")}
          <p className="mt-3 text-xs text-muted">{state.config.updatedBy ? `Last updated by ${state.config.updatedBy}, ${dateTime(state.config.updatedAt ?? 0)}` : "Not changed yet"}</p>
        </Card>
        <Card title="Uploads">
          <div className="space-y-4">
            {number("maxUploadMb", "Maximum file size (MB)")}
            <Field label="Supported file types">{chips("fileTypes", fileTypes)}</Field>
            <Field label="Payment methods">{chips("paymentMethods", methods)}</Field>
          </div>
        </Card>
        <Card title="Order rules">
          <div className="grid gap-4 sm:grid-cols-2">
            {number("acceptanceWindowMins", "Shop acceptance window (minutes)")}
            {number("autoCancelMins", "Auto cancel unaccepted orders (minutes)")}
          </div>
          <div className="mt-4 space-y-3">
            <Switch label="Push notifications" checked={!!form.pushEnabled} onChange={(v) => set({ pushEnabled: v })} />
            <Switch label="Email notifications" checked={!!form.emailEnabled} onChange={(v) => set({ emailEnabled: v })} />
          </div>
        </Card>
        <Card title="Maintenance">
          <div className="space-y-4">
            <Switch label="Maintenance mode" hint="Students see the message instead of ordering." checked={form.maintenance} onChange={(v) => set({ maintenance: v })} />
            <Field label="Maintenance message">
              <textarea className="textarea w-full" rows={3} value={form.maintenanceMessage ?? ""} onChange={(e) => set({ maintenanceMessage: e.target.value })} />
            </Field>
          </div>
        </Card>
      </div>
      <FeeManager />
      <Confirm open={asking} title="Save configuration changes?" body="Rule changes apply to new orders at once and are recorded in the audit log."
        action="Save" onConfirm={() => { dispatch({ type: "saveConfig", config: form, actor }); toast("Configuration saved and audited"); }} onClose={() => setAsking(false)} />
    </>
  );
}
