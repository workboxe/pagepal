"use client";

import { useParams } from "next/navigation";
import { dateTime } from "@shared/format";
import { caseStatus, priority } from "@shared/labels";
import { useStore } from "@/components/providers";
import { useShop } from "@/components/shop";
import { Thread } from "@/components/support";
import { Card, Empty, PageHeader, Rows, Status } from "@/components/ui";

export default function Case() {
  const { state } = useStore();
  const { shop, orders } = useShop();
  const { id } = useParams<{ id: string }>();
  const item = state.cases.find((c) => c.id === id && (c.requesterId === shop.id || orders.some((o) => o.id === c.orderId)));
  if (!item) return <div className="surface"><Empty title="This case was not found" /></div>;
  return (
    <>
      <PageHeader title={item.subject} back="/shop/support" />
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[1.6fr_1fr]">
        <Thread item={item} />
        <Card title={item.code}>
          <Rows items={[
            ["Status", <Status key="s" label={caseStatus[item.status]} />],
            ["Priority", <Status key="p" label={priority[item.priority]} />],
            ["First response within", priority[item.priority].response],
            ["Category", item.category],
            ["Order", orders.find((o) => o.id === item.orderId)?.code ?? "None"],
            ["Opened", dateTime(item.createdAt)],
          ]} />
        </Card>
      </div>
    </>
  );
}
