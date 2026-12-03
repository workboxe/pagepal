"use client";

import { useParams } from "next/navigation";
import { dateTime, money } from "@shared/format";
import { orderStatus, paymentStatus } from "@shared/labels";
import { readyEstimate } from "@shared/orders";
import { studentById } from "@shared/store";
import { Breakdown, Documents, Timeline } from "@/components/order";
import { useStore } from "@/components/providers";
import { AssignSelect, OrderActions, StageSelect, useShop } from "@/components/shop";
import { Card, Empty, PageHeader, Rows, Status } from "@/components/ui";
import Link from "next/link";

export default function OrderDetail() {
  const { state } = useStore();
  const { orders, areas } = useShop();
  const { id } = useParams<{ id: string }>();
  const order = orders.find((o) => o.id === id);
  if (!order) return <><PageHeader title="Order" back="/shop/orders" /><div className="surface"><Empty title="This order was not found" /></div></>;
  const student = studentById(state, order.studentId);
  return (
    <>
      <PageHeader title={order.code} back="/shop/orders">
        <OrderActions order={order} />
        {order.status === "ready" && areas.includes("pickup") && <Link href="/shop/pickup" className="btn btn-accent">Verify pickup</Link>}
      </PageHeader>
      <div className="surface flex flex-wrap items-center gap-x-8 gap-y-3 p-6">
        <Status label={orderStatus[order.status]} className="text-base" />
        {readyEstimate(order) && <span className="text-sm font-medium">Ready by {dateTime(order.readyBy!)}</span>}
        <span className="text-sm text-muted">Payment <Status label={paymentStatus[order.payment]} /></span>
        <span className="ml-auto text-2xl font-semibold">{money(order.quote.printing)}</span>
        {order.reason && <p className="w-full text-sm text-muted">{order.reason}</p>}
      </div>
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-4">
          <Documents order={order} />
          <Breakdown order={order} showFee={false} />
        </div>
        <div className="space-y-4">
          <Card title="Student">
            <Rows items={[["Name", student?.name], ["Username", `@${student?.username}`], ["Matric number", student?.matric || "Not set"], ["Phone", student?.phone || "Not set"]]} />
          </Card>
          {["accepted", "printing", "finishing"].includes(order.status) && (
            <Card title="Job control">
              <div className="space-y-3">
                <div><p className="mb-1 text-sm text-muted">Assigned staff</p><AssignSelect order={order} /></div>
                <div><p className="mb-1 text-sm text-muted">Move to</p><StageSelect order={order} /></div>
              </div>
            </Card>
          )}
          {order.assignedTo && !["accepted", "printing", "finishing"].includes(order.status) && (
            <Card title="Assigned staff"><p className="text-sm">{order.assignedTo}</p></Card>
          )}
          {["ready", "completed"].includes(order.status) && (
            <Card title="Pickup code"><p className="text-2xl font-semibold tracking-widest">{order.pickupCode}</p>
              <p className="text-sm text-muted">{order.status === "completed" ? "Verified at handover" : "Check this code with the student at handover"}</p></Card>
          )}
          {order.rejectNote && <Card title="Rejection note"><p className="text-sm">{order.rejectNote}</p></Card>}
          <Timeline order={order} />
        </div>
      </div>
    </>
  );
}
