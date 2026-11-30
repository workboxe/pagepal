"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { dateTime } from "@shared/format";
import { caseStatus, priority } from "@shared/labels";
import type { CaseStatus, Priority } from "@shared/types";
import { useAdmin } from "@/components/admin";
import { useStore } from "@/components/providers";
import { Thread } from "@/components/support";
import { Card, Empty, Field, PageHeader, Rows } from "@/components/ui";

export default function Case() {
  const { state, dispatch } = useStore();
  const { actor } = useAdmin();
  const { id } = useParams<{ id: string }>();
  const item = state.cases.find((c) => c.id === id);
  if (!item) return <><PageHeader title="Case" back="/admin/support" /><div className="surface"><Empty title="This case was not found" /></div></>;
  const order = state.orders.find((o) => o.id === item.orderId);
  const update = (patch: Partial<typeof item>) => dispatch({ type: "updateCase", caseId: item.id, patch, actor });
  return (
    <>
      <PageHeader title={item.subject} back="/admin/support" />
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[1.6fr_1fr]">
        <Thread item={item} />
        <div className="space-y-4">
          <Card title={item.code}>
            <div className="space-y-4">
              <Field label="Status">
                <select className="select" value={item.status} onChange={(e) => update({ status: e.target.value as CaseStatus })}>
                  {Object.entries(caseStatus).map(([key, s]) => <option key={key} value={key}>{s.text}</option>)}
                </select>
              </Field>
              <Field label="Priority" hint={`First response within ${priority[item.priority].response}`}>
                <select className="select" value={item.priority} onChange={(e) => update({ priority: e.target.value as Priority })}>
                  {Object.entries(priority).map(([key, p]) => <option key={key} value={key}>{p.text}</option>)}
                </select>
              </Field>
              <Field label="Owner">
                <select className="select" value={item.assignee ?? ""} onChange={(e) => update({ assignee: e.target.value || undefined })}>
                  <option value="">Unassigned</option>
                  {state.admins.filter((a) => a.status === "active").map((a) => <option key={a.id}>{a.name}</option>)}
                </select>
              </Field>
            </div>
          </Card>
          <Card title="Context">
            <Rows items={[
              ["From", item.requesterName], ["Category", item.category], ["Opened", dateTime(item.createdAt)],
              ["Order", order ? <Link key="o" className="text-primary" href={`/admin/orders/${order.id}`}>{order.code}</Link> : "None"],
            ]} />
          </Card>
        </div>
      </div>
    </>
  );
}
