"use client";

import { useState } from "react";
import { date, money, naira } from "@shared/format";
import { activeFee, platformFee } from "@shared/pricing";
import { useAdmin } from "@/components/admin";
import { useStore } from "@/components/providers";
import { Card, DataTable, Field, PageHeader, Rows, Status } from "@/components/ui";

export default function Fees() {
  const { state, dispatch, toast } = useStore();
  const { actor } = useAdmin();
  const current = activeFee(state.fees);
  const [today] = useState(() => new Date().toISOString().slice(0, 10));
  const [form, setForm] = useState({ first: String(current.first / 100), additional: String(current.additional / 100), from: today, note: "" });
  const draft = { ...current, first: naira(Number(form.first)), additional: naira(Number(form.additional)) };
  return (
    <>
      <PageHeader title="Platform fees" />
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
        <Card title="Current fee per order">
          <Rows items={[1, 2, 3, 4, 5].map((n) => [`${n} ${n === 1 ? "document" : "documents"}`, money(platformFee(n, current))])} />
        </Card>
        <Card title="Publish a new version">
          <form className="space-y-4" onSubmit={(e) => {
            e.preventDefault();
            const from = form.from === today ? Date.now() : Date.parse(`${form.from}T00:00:00+01:00`);
            dispatch({ type: "publishFee", first: draft.first, additional: draft.additional, effectiveFrom: from, note: form.note, actor });
            setForm({ ...form, note: "" });
            toast("Fee version published");
          }}>
            <div className="grid grid-cols-2 gap-3">
              <Field label="First document"><input required type="number" min={0} className="input" value={form.first} onChange={(e) => setForm({ ...form, first: e.target.value })} /></Field>
              <Field label="Each one after"><input required type="number" min={0} className="input" value={form.additional} onChange={(e) => setForm({ ...form, additional: e.target.value })} /></Field>
            </div>
            <Field label="Takes effect"><input required type="date" min={today} className="input" value={form.from} onChange={(e) => setForm({ ...form, from: e.target.value })} /></Field>
            <Field label="Reason for the change"><input required className="input" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} /></Field>
            <p className="text-sm text-muted">Three documents would cost {money(platformFee(3, draft))}. Existing orders keep the fee they were quoted.</p>
            <button className="btn btn-primary btn-block">Publish</button>
          </form>
        </Card>
      </div>
      <DataTable rows={state.fees.map((f) => ({ ...f, id: String(f.version) }))} columns={[
        { head: "Version", cell: (f) => f.version },
        { head: "Effective", cell: (f) => date(f.effectiveFrom) },
        { head: "First", cell: (f) => money(f.first) },
        { head: "Additional", cell: (f) => money(f.additional) },
        { head: "Reason", cell: (f) => f.note },
        { head: "State", cell: (f) => <Status label={f.version === current.version ? { text: "In use", tone: "success" } : f.effectiveFrom > Date.now() ? { text: "Scheduled", tone: "info" } : { text: "Replaced", tone: "neutral" }} /> },
      ]} />
    </>
  );
}
