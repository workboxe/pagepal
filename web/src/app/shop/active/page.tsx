"use client";

import { AssignSelect, StageSelect, useShop } from "@/components/shop";
import { useStore } from "@/components/providers";
import { DataTable, PageHeader, Status } from "@/components/ui";
import { orderStatus } from "@shared/labels";
import { ago, money } from "@shared/format";

export default function Active() {
  const { state } = useStore();
  const { orders } = useShop();
  const list = orders.filter((o) => ["accepted", "printing", "finishing"].includes(o.status)).sort((a, b) => a.createdAt - b.createdAt);
  return (
    <>
      <PageHeader title="Active jobs" />
      <DataTable rows={list} href={(o) => `/shop/orders/${o.id}`} empty="No jobs are in progress" columns={[
        { head: "Order", cell: (o) => <span className="font-semibold">{o.code}{o.priority && <span className="badge badge-warning badge-soft ml-2">Priority</span>}</span> },
        { head: "Student", cell: (o) => state.students.find((s) => s.id === o.studentId)?.name },
        { head: "Stage", cell: (o) => <Status label={orderStatus[o.status]} /> },
        { head: "Staff", cell: (o) => <span onClick={(e) => e.preventDefault()}><AssignSelect order={o} /></span> },
        { head: "Move", cell: (o) => <span onClick={(e) => e.preventDefault()}><StageSelect order={o} /></span> },
        { head: "Placed", cell: (o) => <span className="text-muted">{ago(o.createdAt)}</span> },
        { head: "Amount", cell: (o) => money(o.quote.printing), align: "right" },
      ]} />
    </>
  );
}
