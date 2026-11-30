"use client";

import { useState } from "react";
import { ago, plural } from "@shared/format";
import { matchesPickup } from "@shared/orders";
import { studentById } from "@shared/store";
import type { Order } from "@shared/types";
import { documentName, pageCount } from "@/components/order";
import { useStore } from "@/components/providers";
import { useShop } from "@/components/shop";
import { Confirm, Empty, PageHeader } from "@/components/ui";

export default function Pickup() {
  const { state, dispatch, toast } = useStore();
  const { orders, member } = useShop();
  const [input, setInput] = useState("");
  const [selected, setSelected] = useState<Order | null>(null);
  const ready = orders.filter((o) => o.status === "ready");
  const matches = ready.filter((o) => matchesPickup(o, studentById(state, o.studentId)?.username ?? "", input));
  const shown = input.trim() ? matches : ready;

  return (
    <>
      <PageHeader title="Pickup" />
      <div className="surface space-y-3 p-6">
        <label className="block font-medium" htmlFor="lookup">Find the student by username, order number or pickup code</label>
        <input id="lookup" className="input input-lg max-w-xl" placeholder="adaobi" autoComplete="off" value={input} onChange={(e) => setInput(e.target.value)} />
        <p className="text-sm text-muted">Scanning the student QR code types the pickup code here.</p>
        {input.trim() && (
          <p role="status" className={`text-sm font-semibold ${matches.length ? "text-success" : "text-error"}`}>
            {matches.length ? `${plural(matches.length, "order")} verified` : "No ready order matches"}
          </p>
        )}
      </div>
      {!shown.length && <div className="surface"><Empty title="No orders to hand over" art="done" /></div>}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {shown.map((o) => {
          const student = studentById(state, o.studentId);
          const verified = matches.includes(o);
          return (
            <article key={o.id} className={`surface flex flex-wrap items-center justify-between gap-4 p-6 ${verified ? "border-success" : ""}`}>
              <div className="min-w-0">
                <p className="text-lg font-semibold">{o.code}</p>
                <p className="font-medium">{student?.name} <span className="text-muted">@{student?.username}</span></p>
                <p className="truncate text-sm text-muted">{documentName(o)}, {plural(pageCount(o), "page")}, ready {ago(o.events.at(-1)?.at ?? o.createdAt)}</p>
              </div>
              <button className="btn btn-accent" disabled={!verified} onClick={() => setSelected(o)}>Mark collected</button>
            </article>
          );
        })}
      </div>
      <Confirm open={!!selected} title="Confirm handover" action="Confirm handover" onClose={() => setSelected(null)}
        body={selected ? `Hand ${selected.code} to ${studentById(state, selected.studentId)?.name}.` : ""}
        onConfirm={() => {
          if (!selected) return;
          dispatch({ type: "move", orderId: selected.id, to: "completed", by: "shop", actor: member.name });
          toast(`${selected.code} collected`);
          setInput("");
        }} />
    </>
  );
}
