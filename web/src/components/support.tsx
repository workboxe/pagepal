"use client";

import { useState } from "react";
import { PaperAirplaneIcon } from "@heroicons/react/24/outline";
import { dateTime } from "@shared/format";
import { priority, supportCategories } from "@shared/labels";
import { currentName } from "@shared/store";
import type { Priority, SupportCase } from "@shared/types";
import { useStore } from "./providers";
import { Card, Field, Modal } from "./ui";

export function Thread({ item }: { item: SupportCase }) {
  const { state, dispatch } = useStore();
  const [text, setText] = useState("");
  const [internal, setInternal] = useState(false);
  const role = state.session!.role;
  const messages = item.messages.filter((m) => role === "admin" || !m.internal);
  return (
    <Card title="Conversation">
      <ul className="space-y-4">
        {messages.map((m) => (
          <li key={m.id} className={`flex flex-col ${m.role === role ? "items-end" : "items-start"}`}>
            <div className={`inner max-w-[85%] px-4 py-3 text-sm ${m.internal ? "border border-dashed border-warning" : m.role === role ? "bg-primary text-primary-content" : "bg-base-200"}`}>{m.text}</div>
            <span className="mt-1 text-xs text-muted">{m.author}, {dateTime(m.at)}{m.internal ? ", internal note" : ""}</span>
          </li>
        ))}
      </ul>
      {item.status === "closed" ? (
        <p className="mt-6 text-sm text-muted">This case is closed.</p>
      ) : (
        <form className="mt-6 space-y-3" onSubmit={(e) => {
          e.preventDefault();
          if (!text.trim()) return;
          dispatch({ type: "replyCase", caseId: item.id, author: currentName(state), role, text: text.trim(), internal });
          setText("");
        }}>
          <div className="flex gap-3">
            <input className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a reply" aria-label="Reply" />
            <button className="btn btn-primary btn-circle" aria-label="Send"><PaperAirplaneIcon className="size-5" /></button>
          </div>
          {role === "admin" && (
            <label className="flex items-center gap-3 text-sm">
              <input type="checkbox" className="checkbox checkbox-sm" checked={internal} onChange={(e) => setInternal(e.target.checked)} />
              Internal note, hidden from the requester
            </label>
          )}
        </form>
      )}
    </Card>
  );
}

export function NewCase({ open, onClose, orders }: { open: boolean; onClose: () => void; orders: { id: string; code: string }[] }) {
  const { dispatch, toast } = useStore();
  const empty = { category: supportCategories[0], priority: "P3" as Priority, subject: "", orderId: "", text: "" };
  const [form, setForm] = useState(empty);
  return (
    <Modal open={open} title="New support case" onClose={onClose}>
      <form className="space-y-4" onSubmit={(e) => {
        e.preventDefault();
        const { text, orderId, ...rest } = form;
        dispatch({ type: "createCase", case: { ...rest, orderId: orderId || undefined }, text });
        toast("Case submitted");
        setForm(empty);
        onClose();
      }}>
        <Field label="Category">
          <select className="select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            {supportCategories.map((c) => <option key={c}>{c}</option>)}
          </select>
        </Field>
        <Field label="Priority">
          <select className="select" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as Priority })}>
            {Object.entries(priority).map(([id, p]) => <option key={id} value={id}>{p.text}</option>)}
          </select>
        </Field>
        <Field label="Related order">
          <select className="select" value={form.orderId} onChange={(e) => setForm({ ...form, orderId: e.target.value })}>
            <option value="">None</option>
            {orders.map((o) => <option key={o.id} value={o.id}>{o.code}</option>)}
          </select>
        </Field>
        <Field label="Subject"><input required className="input" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} /></Field>
        <Field label="What happened"><textarea required className="textarea" rows={4} value={form.text} onChange={(e) => setForm({ ...form, text: e.target.value })} /></Field>
        <button className="btn btn-primary btn-block">Submit case</button>
      </form>
    </Modal>
  );
}
