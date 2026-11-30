"use client";

import Link from "next/link";
import { useState } from "react";
import { ago } from "@shared/format";
import { verification } from "@shared/labels";
import type { Verification } from "@shared/types";
import { VerificationActions } from "@/components/admin";
import { useStore } from "@/components/providers";
import { Empty, PageHeader, Tabs } from "@/components/ui";

export default function VerificationQueue() {
  const { state } = useStore();
  const [tab, setTab] = useState<Verification>("pending");
  const list = state.shops.filter((s) => s.verification === tab);
  const stages: Verification[] = ["pending", "under_review", "approved", "rejected", "suspended"];
  return (
    <>
      <PageHeader title="Verification" />
      <Tabs value={tab} onChange={setTab} items={stages.map((id) => ({
        id, label: verification[id].text, count: state.shops.filter((s) => s.verification === id).length,
      }))} />
      {!list.length && <div className="surface"><Empty title="No shops at this stage" art="done" /></div>}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {list.map((s) => (
          <article key={s.id} className="surface space-y-4 p-6">
            <div>
              <p className="text-lg font-semibold">{s.name}</p>
              <p className="text-sm text-muted">{s.ownerName}, {s.location}, applied {ago(s.joinedAt)}</p>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <VerificationActions shop={s} size="btn-sm" />
              <Link href={`/admin/shops/${s.id}`} className="btn btn-ghost btn-sm">Review details</Link>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
