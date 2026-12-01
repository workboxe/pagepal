import { useLocalSearchParams } from "expo-router";
import { SlidersHorizontal, Store } from "lucide-react-native";
import { useState } from "react";
import { isOpen } from "@/data/hours";
import { shops } from "@/data/seed";
import { Box, Icon, Press, T } from "@/ui/base";
import { ChipRail, EmptyState, SearchField, ShopCard } from "@/ui/kit";
import { Header, Screen } from "@/ui/screen";

const filters = [
  { key: "all", label: "All shops" }, { key: "print_bw", label: "Document printing" }, { key: "print_color", label: "Colour" },
  { key: "photocopy", label: "Photocopy" }, { key: "binding_spiral", label: "Binding" }, { key: "lamination", label: "Lamination" },
];

export default function Shops() {
  const { service } = useLocalSearchParams<{ service?: string }>();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState(service || "all");
  const wanted = search.trim().toLowerCase();
  const found = shops
    .filter((shop) => filter === "all" || shop.services.some((s) => s.key === filter))
    .filter((shop) => !wanted || `${shop.name} ${shop.location} ${shop.campus}`.toLowerCase().includes(wanted));

  return (
    <Screen header={<Header title="Print shops" subtitle={`${shops.length} verified partners`} />}>
      <SearchField value={search} onChangeText={setSearch} placeholder="Search shops, campuses, areas" />
      <ChipRail c="mt-3" items={filters} value={filter} onChange={setFilter} />
      <Box c="mt-4 gap-2.5">
        {found.length === 0 && (
          <EmptyState icon={Store} title="No shops match that search" body="Try a different area or clear the filters.">
            <Press c="rounded-xl bg-primary px-4 py-2" onPress={() => { setSearch(""); setFilter("all"); }}>
              <T c="text-xs font-semibold text-primary-foreground">Clear filters</T>
            </Press>
          </EmptyState>
        )}
        {found.map((shop) => <ShopCard key={shop.id} shop={shop} open={isOpen(shop)} />)}
      </Box>
      <Box c="mt-4 flex items-center justify-center gap-1.5">
        <Icon as={SlidersHorizontal} c="h-3 w-3 text-slate-400" />
        <T c="text-[11px] text-slate-400">Prices are set by each shop and confirmed before payment</T>
      </Box>
    </Screen>
  );
}
