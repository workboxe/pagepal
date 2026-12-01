"use client";

import Link from "next/link";
import { useState } from "react";
import { ago, dateTime, money, plural } from "@shared/format";
import { orderStatus, rejectReasons } from "@shared/labels";
import { permissions, readyEstimate, shopActions } from "@shared/orders";
import { specLine } from "@shared/pricing";
import { studentById } from "@shared/store";
import type { Order } from "@shared/types";
import { documentName } from "./order";
import { useStore } from "./providers";
import { Field, Modal, Status, type Column } from "./ui";

export function useShop() {
  const { state } = useStore();
  const member = state.staff.find((s) => s.id === state.session?.userId)!;
  const shop = state.shops.find((s) => s.id === member.shopId)!;
  const orders = state.orders
    .filter((o) => o.shopId === shop.id && o.status !== "awaiting_payment")
    .sort((a, b) => b.createdAt - a.createdAt);
  return { shop, member, orders, areas: permissions[member.role] };
}

// The value a date and time field expects, in this computer's time.
const localInput = (at: number) => new Date(at - new Date(at).getTimezoneOffset() * 60_000).toISOString().slice(0, 16);

export function OrderActions({ order, size = "" }: { order: Order; size?: string }) {
  const { dispatch, toast } = useStore();
  const { member } = useShop();
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState(rejectReasons[0]);
  const [note, setNote] = useState("");
  const [readyAt, setReadyAt] = useState("");
  const { shop } = useShop();
  const next = shopActions[order.status];
  if (!next || !permissions[member.role].includes("orders")) return null;
  return (
    <div className="flex flex-wrap gap-3">
      <button className={`btn btn-accent ${size}`} onClick={() => {
        // Accepting asks for the ready time first, starting from the shop's usual turnaround.
        if (next.to === "accepted") return setReadyAt(localInput(Date.now() + shop.turnaroundMin * 60_000));
        dispatch({ type: "move", orderId: order.id, to: next.to, by: "shop", actor: member.name });
        toast(`${order.code}: ${orderStatus[next.to].text.toLowerCase()}`);
      }}>{next.label}</button>
      {order.status === "submitted" && <button className={`btn ${size}`} onClick={() => setRejecting(true)}>Reject</button>}
      <Modal open={!!readyAt} title={`Accept ${order.code}`} onClose={() => setReadyAt("")}>
        <form className="space-y-4" onSubmit={(e) => {
          e.preventDefault();
          const readyBy = new Date(readyAt).getTime();
          if (!(readyBy > Date.now())) return toast("Choose a time later than now");
          dispatch({ type: "move", orderId: order.id, to: "accepted", by: "shop", actor: member.name, readyBy });
          toast(`${order.code} accepted`);
          setReadyAt("");
        }}>
          <Field label="Ready by" hint="The student sees this time">
            <input type="datetime-local" required className="input" value={readyAt} onChange={(e) => setReadyAt(e.target.value)} />
          </Field>
          <button className="btn btn-accent btn-block">Accept order</button>
        </form>
      </Modal>
      <Modal open={rejecting} title={`Reject ${order.code}`} onClose={() => setRejecting(false)}>
        <form className="space-y-4" onSubmit={(e) => {
          e.preventDefault();
          dispatch({ type: "move", orderId: order.id, to: "rejected", by: "shop", actor: member.name, reason: note.trim() ? `${reason}: ${note.trim()}` : reason });
          toast(`${order.code} rejected`);
          setRejecting(false);
        }}>
          <Field label="Reason">
            <select className="select" value={reason} onChange={(e) => setReason(e.target.value)}>
              {rejectReasons.map((r) => <option key={r}>{r}</option>)}
            </select>
          </Field>
          <Field label="Note to the student" hint={`${note.length} of 200`}>
            <textarea className="textarea" maxLength={200} rows={3} required={reason === "Other"} value={note} onChange={(e) => setNote(e.target.value)} />
          </Field>
          <p className="text-sm text-muted">The reserved money returns to the student, who can choose another shop.</p>
          <button className="btn btn-error btn-block">Reject order</button>
        </form>
      </Modal>
    </div>
  );
}

export function OrderCard({ order }: { order: Order }) {
  const { state } = useStore();
  const student = studentById(state, order.studentId);
  return (
    <article className="surface space-y-5 p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-lg font-semibold">{order.code}</p>
          <p className="text-sm text-muted">{student?.name}, {ago(order.submittedAt ?? order.createdAt)}</p>
        </div>
        <div className="text-right">
          <p className="text-lg font-semibold">{money(order.quote.printing)}</p>
          <Status label={orderStatus[order.status]} />
          {readyEstimate(order) && <p className="text-sm text-muted">Ready by {dateTime(order.readyBy!)}</p>}
        </div>
      </div>
      <ul className="space-y-2">
        {order.items.map((file) => (
          <li key={file.id}>
            <p className="truncate font-medium">{file.name}</p>
            <p className="text-sm text-muted">{plural(file.pages, "page")}, {specLine(file.config)}</p>
          </li>
        ))}
      </ul>
      {order.note && <p className="inner bg-base-200 p-4 text-sm">{order.note}</p>}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <OrderActions order={order} />
        <Link href={`/shop/orders/${order.id}`} className="btn btn-ghost">Full details</Link>
      </div>
    </article>
  );
}

export function useOrderColumns(): Column<Order>[] {
  const { state } = useStore();
  return [
    { head: "Order", cell: (o) => <span className="font-semibold">{o.code}</span> },
    { head: "Student", cell: (o) => studentById(state, o.studentId)?.name },
    { head: "Document", cell: (o) => <span className="block max-w-56 truncate">{documentName(o)}</span> },
    { head: "Status", cell: (o) => <Status label={orderStatus[o.status]} /> },
    { head: "Placed", cell: (o) => <span className="whitespace-nowrap text-muted">{ago(o.createdAt)}</span> },
    { head: "Amount", cell: (o) => money(o.quote.printing), align: "right" },
  ];
}
