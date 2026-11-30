"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { date, money } from "@shared/format";
import { walletBalance } from "@shared/store";
import { useAdmin, useAdminOrderColumns } from "@/components/admin";
import { useStore } from "@/components/providers";
import { Card, Confirm, DataTable, Empty, PageHeader, Rows, Stats } from "@/components/ui";

export default function StudentDetail() {
  const { state, dispatch } = useStore();
  const { actor } = useAdmin();
  const { id } = useParams<{ id: string }>();
  const [confirm, setConfirm] = useState(false);
  const columns = useAdminOrderColumns();
  const student = state.students.find((s) => s.id === id);
  if (!student) return <><PageHeader title="Student" back="/admin/students" /><div className="surface"><Empty title="This student was not found" /></div></>;
  const orders = state.orders.filter((o) => o.studentId === student.id);
  const active = student.status === "active";
  const wallet = state.wallets.find((w) => w.studentId === student.id);
  return (
    <>
      <PageHeader title={student.name} back="/admin/students">
        <button className={`btn ${active ? "btn-error btn-outline" : "btn-primary"}`} onClick={() => setConfirm(true)}>{active ? "Suspend" : "Reactivate"}</button>
      </PageHeader>
      <Stats items={[
        { label: "Orders", value: orders.length },
        { label: "Spent", value: money(orders.filter((o) => o.payment === "paid").reduce((n, o) => n + o.quote.total, 0)) },
        { label: "Wallet balance", value: wallet ? money(walletBalance(state, student.id)) : "No wallet" },
        { label: "Support cases", value: state.cases.filter((c) => c.requesterId === student.id).length },
      ]} />
      <Card title="Account">
        <Rows items={[["Email", student.email], ["Username", `@${student.username}`], ["Matric number", student.matric || "Not set"], ["Phone", student.phone || "Not set"], ["Joined", date(student.joinedAt)], ["State", active ? "Active" : "Suspended"]]} />
      </Card>
      <DataTable rows={orders} columns={columns} href={(o) => `/admin/orders/${o.id}`} empty="No orders yet" />
      <Confirm open={confirm} title={active ? "Suspend student" : "Reactivate student"} danger={active}
        body={active ? `${student.name} will not be able to place orders.` : `${student.name} can order again.`}
        action={active ? "Suspend" : "Reactivate"} onClose={() => setConfirm(false)}
        onConfirm={() => dispatch({ type: "setStudentStatus", id: student.id, status: active ? "suspended" : "active", actor })} />
    </>
  );
}
