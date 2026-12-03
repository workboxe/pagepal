"use client";

import { useState } from "react";
import { useStore } from "@/components/providers";
import { useShop } from "@/components/shop";
import { DataTable, PageHeader, Tabs } from "@/components/ui";
import { dateTime } from "@shared/format";

type Tab = "all" | "price" | "team";

export default function Activity() {
  const { state } = useStore();
  const { shop } = useShop();
  const [tab, setTab] = useState<Tab>("all");
  const mine = state.audit.filter((a) => a.shopId === shop.id);
  const price = (a: { action: string }) => /service|price/i.test(a.action);
  const rows = mine.filter((a) => tab === "all" || (tab === "price" ? price(a) : !price(a)));
  return (
    <>
      <PageHeader title="Activity log" />
      <Tabs value={tab} onChange={setTab} items={[
        { id: "all", label: "All", count: mine.length },
        { id: "price", label: "Price changes", count: mine.filter(price).length },
        { id: "team", label: "Staff and orders", count: mine.filter((a) => !price(a)).length },
      ]} />
      <DataTable rows={rows} empty="No activity recorded yet" columns={[
        { head: "When", cell: (a) => <span className="whitespace-nowrap text-muted">{dateTime(a.at)}</span> },
        { head: "Who", cell: (a) => a.actor },
        { head: "Action", cell: (a) => a.action },
        { head: "Target", cell: (a) => a.target },
        { head: "Detail", cell: (a) => <span className="text-muted">{a.detail ?? ""}</span> },
      ]} />
    </>
  );
}
