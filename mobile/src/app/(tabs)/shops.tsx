import { router } from "expo-router";
import { useState } from "react";
import { fromPrice } from "@shared/pricing";
import { Empty, ShopCard } from "@/components/blocks";
import { Chips, Input, Screen } from "@/components/ui";
import { useStore } from "@/store";

export default function Shops() {
  const { state } = useStore();
  const [filter, setFilter] = useState<"open" | "all">("all");
  const [sort, setSort] = useState<"price" | "near" | "rating" | "fast">("price");
  const [query, setQuery] = useState("");
  const order = {
    price: (s: (typeof state.shops)[number]) => fromPrice(s),
    near: (s: (typeof state.shops)[number]) => s.distanceKm,
    rating: (s: (typeof state.shops)[number]) => -s.rating,
    fast: (s: (typeof state.shops)[number]) => s.turnaroundMin,
  }[sort];
  const list = state.shops
    .filter((s) => s.verification === "approved" && (filter === "all" || s.intake === "accepting"))
    .filter((s) => `${s.name} ${s.location}`.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => order(a) - order(b));
  return (
    <Screen title="Print shops">
      <Input placeholder="Search shops" value={query} onChangeText={setQuery} />
      <Chips value={filter} onChange={setFilter} options={[["all", "All shops"], ["open", "Open now"]]} />
      <Chips label="Sort by" value={sort} onChange={setSort} options={[["price", "Price"], ["near", "Distance"], ["rating", "Rating"], ["fast", "Speed"]]} />
      {list.map((s) => <ShopCard key={s.id} shop={s} onPress={() => router.push(`/shop/${s.id}`)} />)}
      {!list.length && <Empty title="No shops match" />}
    </Screen>
  );
}
