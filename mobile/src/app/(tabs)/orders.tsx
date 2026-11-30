import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { plural } from "@shared/format";
import { orderStatus } from "@shared/labels";
import { isOpen } from "@shared/orders";
import type { OrderStatus } from "@shared/types";
import { documentName, Empty, OrderCard } from "@/components/blocks";
import { Button, Options, Row, Screen, SearchBar, Segmented, Sheet, Txt } from "@/components/ui";
import { useStore, useStudent } from "@/store";

type Filter = { status: OrderStatus | "all"; sort: "new" | "old" };
const initial: Filter = { status: "all", sort: "new" };

export default function Orders() {
  const { state } = useStore();
  const { orders } = useStudent();
  const [tab, setTab] = useState<"active" | "history">("active");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState(initial);
  const [open, setOpen] = useState(false);
  const inTab = orders.filter((o) => isOpen(o) === (tab === "active"));
  const statuses = [...new Set(inTab.map((o) => o.status))];
  const text = query.trim().toLowerCase();
  const list = inTab
    .filter((o) => filter.status === "all" || o.status === filter.status)
    .filter((o) => `${documentName(o)} ${o.code} ${state.shops.find((s) => s.id === o.shopId)?.name}`.toLowerCase().includes(text))
    .sort((a, b) => (filter.sort === "new" ? b.createdAt - a.createdAt : a.createdAt - b.createdAt));
  const filtered = filter.status !== "all" || filter.sort !== "new";

  return (
    <Screen title="Orders">
      <SearchBar value={query} onChange={setQuery} placeholder="Search orders" onFilter={() => setOpen(true)} filtered={filtered} />
      <Segmented value={tab} onChange={(next) => { setTab(next); setFilter({ ...filter, status: "all" }); }}
        options={[["active", "Active"], ["history", "History"]]} />
      <Row style={{ justifyContent: "space-between" }}>
        <Txt size={13} muted>{plural(list.length, "order")}</Txt>
        <Txt size={13} muted>{filter.status === "all" ? "" : `${orderStatus[filter.status].text}, `}{filter.sort === "new" ? "Newest first" : "Oldest first"}</Txt>
      </Row>
      <View style={{ gap: 12 }}>{list.map((o) => <OrderCard key={o.id} order={o} />)}</View>
      {!list.length && (
        <Empty title={text || filtered ? "No orders match" : tab === "active" ? "No active orders" : "No past orders"}>
          {tab === "active" && !text && !filtered && <Button label="Start an order" onPress={() => router.push("/new")} />}
        </Empty>
      )}
      <Sheet open={open} title="Filter orders" onClose={() => setOpen(false)}>
        <Segmented label="Sort" value={filter.sort} onChange={(sort) => setFilter({ ...filter, sort })} options={[["new", "Newest"], ["old", "Oldest"]]} />
        <View style={{ gap: 4 }}>
          <Txt size={14} weight="medium">Status</Txt>
          <Options value={filter.status} onChange={(status) => setFilter({ ...filter, status })}
            options={[["all", "All statuses"], ...statuses.map((s) => [s, orderStatus[s].text] as const)]} />
        </View>
        <Row>
          <Button label="Reset" variant="outline" style={{ flex: 1 }} onPress={() => setFilter(initial)} />
          <Button label="Show results" style={{ flex: 1 }} onPress={() => setOpen(false)} />
        </Row>
      </Sheet>
    </Screen>
  );
}
