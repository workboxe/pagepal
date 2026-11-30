"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { money } from "@shared/format";
import { orderStatus, paymentStatus } from "@shared/labels";
import { canMove } from "@shared/orders";
import { studentById } from "@shared/store";
import { useAdmin } from "@/components/admin";
import { Breakdown, Documents, Timeline } from "@/components/order";
import { useStore } from "@/components/providers";
import { Card, Confirm, Empty, PageHeader, Rows, Status } from "@/components/ui";

export default function OrderDetail() {
  const { state, dispatch, toast } = useStore();
  const { actor } = useAdmin();
  const { id } = useParams<{ id: string }>();
  const [action, setAction] = useState<"cancel" | "refund" | null>(null);
  const order = state.orders.find((o) => o.id === id);
  if (!order) return <><PageHeader title="Order" back="/admin/orders" /><div className="surface"><Empty title="This order was not found" /></div></>;
  const student = studentById(state, order.studentId);
  const shop = state.shops.find((s) => s.id === order.shopId)!;
  const cancellable = canMove(order, "cancelled", "admin");

  return (
    <>
      <PageHeader title={order.code} back="/admin/orders">
        {order.payment === "paid" && !cancellable && <button className="btn" onClick={() => setAction("refund")}>Refund</button>}
        {cancellable && <button className="btn btn-error btn-outline" onClick={() => setAction("cancel")}>Cancel and refund</button>}
      </PageHeader>
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-4">
          <Card title="Summary">
            <Rows items={[
              ["Status", <Status key="s" label={orderStatus[order.status]} />],
              ["Payment", <Status key="p" label={paymentStatus[order.payment]} />],
              ["Paid with", order.paidWith === "wallet" ? "Wallet" : order.paidWith ? "Card or transfer" : "Not paid"],
              ["Total", money(order.quote.total)],
              ["Shop earnings", money(order.quote.printing)],
              ["Platform fee", `${money(order.quote.platformFee)} (version ${order.quote.feeVersion})`],
              ["Student", <Link key="st" className="text-primary" href={`/admin/students/${order.studentId}`}>{student?.name}</Link>],
              ["Shop", <Link key="sh" className="text-primary" href={`/admin/shops/${shop.id}`}>{shop.name}</Link>],
              ...(order.reason ? [["Reason", order.reason] as [string, string]] : []),
            ]} />
          </Card>
          <Documents order={order} />
          <Breakdown order={order} />
        </div>
        <Timeline order={order} />
      </div>
      <Confirm open={!!action} danger onClose={() => setAction(null)}
        title={action === "cancel" ? "Cancel order" : "Refund order"}
        body={`${money(order.quote.total)} goes back to ${student?.name}.`}
        action={action === "cancel" ? "Cancel and refund" : "Refund"}
        onConfirm={() => {
          if (action === "cancel") dispatch({ type: "move", orderId: order.id, to: "cancelled", by: "admin", actor, reason: "Cancelled by support" });
          else dispatch({ type: "refund", orderId: order.id, actor });
          toast("Done");
        }} />
    </>
  );
}
