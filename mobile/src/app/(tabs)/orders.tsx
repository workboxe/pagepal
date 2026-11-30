import { router } from "expo-router";
import { useState } from "react";
import { isOpen } from "@shared/orders";
import { Empty, OrderCard } from "@/components/blocks";
import { Button, Chips, Screen } from "@/components/ui";
import { useStudent } from "@/store";

export default function Orders() {
  const { orders } = useStudent();
  const [tab, setTab] = useState<"active" | "history">("active");
  const active = orders.filter(isOpen);
  const history = orders.filter((o) => !isOpen(o));
  const list = tab === "active" ? active : history;
  return (
    <Screen title="My orders">
      <Chips value={tab} onChange={setTab} options={[["active", `Active ${active.length}`], ["history", `History ${history.length}`]]} />
      {list.map((o) => <OrderCard key={o.id} order={o} />)}
      {!list.length && (
        <Empty title={tab === "active" ? "No active orders" : "No past orders"}>
          {tab === "active" && <Button label="Start an order" onPress={() => router.push("/new")} />}
        </Empty>
      )}
    </Screen>
  );
}
