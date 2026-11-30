import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { plural } from "@shared/format";
import { fromPrice } from "@shared/pricing";
import type { Shop } from "@shared/types";
import { Empty, ShopCard } from "@/components/blocks";
import { Button, Options, Row, Screen, SearchBar, Segmented, Sheet, Txt } from "@/components/ui";
import { useStore } from "@/store";

const sorts = [["price", "Lowest price"], ["near", "Nearest"], ["rating", "Highest rated"], ["fast", "Fastest"]] as const;
type Filter = { show: "all" | "open"; sort: (typeof sorts)[number][0] };
const initial: Filter = { show: "all", sort: "price" };
const rank: Record<Filter["sort"], (shop: Shop) => number> = {
  price: fromPrice, near: (s) => s.distanceKm, rating: (s) => -s.rating, fast: (s) => s.turnaroundMin,
};

export default function Shops() {
  const { state } = useStore();
  const [filter, setFilter] = useState(initial);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const list = state.shops
    .filter((s) => s.verification === "approved" && (filter.show === "all" || s.intake === "accepting"))
    .filter((s) => `${s.name} ${s.location}`.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => rank[filter.sort](a) - rank[filter.sort](b));
  return (
    <Screen title="Print shops">
      <SearchBar value={query} onChange={setQuery} placeholder="Search shops" onFilter={() => setOpen(true)}
        filtered={filter.show !== initial.show || filter.sort !== initial.sort} />
      <Row style={{ justifyContent: "space-between" }}>
        <Txt size={13} muted>{plural(list.length, filter.show === "open" ? "open shop" : "shop")}</Txt>
        <Txt size={13} muted>{sorts.find(([id]) => id === filter.sort)?.[1]}</Txt>
      </Row>
      <View style={{ gap: 12 }}>{list.map((s) => <ShopCard key={s.id} shop={s} onPress={() => router.push(`/shop/${s.id}`)} />)}</View>
      {!list.length && <Empty title="No shops match" />}
      <Sheet open={open} title="Filter shops" onClose={() => setOpen(false)}>
        <Segmented label="Show" value={filter.show} onChange={(show) => setFilter({ ...filter, show })} options={[["all", "All shops"], ["open", "Open now"]]} />
        <View style={{ gap: 4 }}>
          <Txt size={14} weight="medium">Sort by</Txt>
          <Options value={filter.sort} options={sorts} onChange={(sort) => setFilter({ ...filter, sort })} />
        </View>
        <Row>
          <Button label="Reset" variant="outline" style={{ flex: 1 }} onPress={() => setFilter(initial)} />
          <Button label="Show results" style={{ flex: 1 }} onPress={() => setOpen(false)} />
        </Row>
      </Sheet>
    </Screen>
  );
}
