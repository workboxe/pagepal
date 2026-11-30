"use client";

import { useState } from "react";
import { ago } from "@shared/format";
import { caseStatus, priority } from "@shared/labels";
import { useStore } from "@/components/providers";
import { useShop } from "@/components/shop";
import { NewCase } from "@/components/support";
import { DataTable, PageHeader, Status } from "@/components/ui";

export default function Support() {
  const { state } = useStore();
  const { shop, orders } = useShop();
  const [open, setOpen] = useState(false);
  const cases = state.cases.filter((c) => c.requesterId === shop.id || orders.some((o) => o.id === c.orderId));
  return (
    <>
      <PageHeader title="Support"><button className="btn btn-primary" onClick={() => setOpen(true)}>New case</button></PageHeader>
      <DataTable rows={cases} empty="No support cases" href={(c) => `/shop/support/${c.id}`} columns={[
        { head: "Case", cell: (c) => <><p className="font-semibold">{c.code}</p><p className="text-sm text-muted">{c.subject}</p></> },
        { head: "From", cell: (c) => c.requesterName },
        { head: "Priority", cell: (c) => <Status label={priority[c.priority]} /> },
        { head: "Status", cell: (c) => <Status label={caseStatus[c.status]} /> },
        { head: "Opened", cell: (c) => ago(c.createdAt) },
      ]} />
      <NewCase open={open} onClose={() => setOpen(false)} orders={orders} />
    </>
  );
}
