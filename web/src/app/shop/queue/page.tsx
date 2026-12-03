"use client";

import { useState } from "react";
import { OrderCard, useShop } from "@/components/shop";
import { useStore } from "@/components/providers";
import { Empty, PageHeader, Stats } from "@/components/ui";

export default function Queue() {
  const { state } = useStore();
  const { shop, orders } = useShop();
  const [q, setQ] = useState("");
  const [stage, setStage] = useState("all");
  const [staff, setStaff] = useState("all");
  const [rush, setRush] = useState(false);
  const [sort, setSort] = useState("oldest");
  const team = state.staff.filter((s) => s.shopId === shop.id);
  const base = orders.filter((o) => ["accepted", "printing", "finishing", "ready"].includes(o.status) && o.status !== "ready");
  const list = base
    .filter((o) => stage === "all" || o.status === stage)
    .filter((o) => staff === "all" || (staff === "none" ? !o.assignedTo : o.assignedTo === staff))
    .filter((o) => !rush || o.priority)
    .filter((o) => !q || `${o.code} ${state.students.find((s) => s.id === o.studentId)?.name ?? ""}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => (sort === "oldest" ? a.createdAt - b.createdAt : b.createdAt - a.createdAt));
  const delayed = base.filter((o) => Date.now() - o.createdAt > 2 * 3_600_000);
  return (
    <>
      <PageHeader title="Order queue" />
      <Stats items={[
        { label: "Active", value: base.length },
        { label: "Accepted", value: base.filter((o) => o.status === "accepted").length },
        { label: "Printing", value: base.filter((o) => o.status === "printing").length },
        { label: "Finishing", value: base.filter((o) => o.status === "finishing").length },
        { label: "Delayed", value: delayed.length, hint: "Over 2 hours old" },
      ]} />
      <div className="flex flex-wrap items-center gap-3">
        <input className="input" placeholder="Search order or student" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="select" aria-label="Stage" value={stage} onChange={(e) => setStage(e.target.value)}>
          <option value="all">All stages</option>
          <option value="accepted">Accepted</option>
          <option value="printing">Printing</option>
          <option value="finishing">Finishing</option>
        </select>
        <select className="select" aria-label="Staff" value={staff} onChange={(e) => setStaff(e.target.value)}>
          <option value="all">All staff</option>
          <option value="none">Unassigned</option>
          {team.map((s) => <option key={s.id} value={s.name}>{s.name}</option>)}
        </select>
        <select className="select" aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="oldest">Oldest first</option>
          <option value="newest">Newest first</option>
        </select>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="toggle" checked={rush} onChange={(e) => setRush(e.target.checked)} />Priority only</label>
      </div>
      {list.length ? (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">{list.map((o) => <OrderCard key={o.id} order={o} />)}</div>
      ) : (
        <div className="surface"><Empty title="Nothing is waiting to print" art="print" /></div>
      )}
    </>
  );
}
