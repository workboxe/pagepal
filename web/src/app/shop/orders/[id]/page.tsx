"use client";

import { useParams } from "next/navigation";
import { dateTime, money } from "@shared/format";
import { orderStatus, paymentStatus } from "@shared/labels";
import { readyEstimate } from "@shared/orders";
import { studentById } from "@shared/store";
import { Breakdown, Documents, Timeline } from "@/components/order";
import { useStore } from "@/components/providers";
import { OrderActions, useShop } from "@/components/shop";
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
          <Timeline order={order} />
        </div>
      </div>
    </>
  );
}
