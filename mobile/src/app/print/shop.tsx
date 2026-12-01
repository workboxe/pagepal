import { Redirect, router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { isActive } from "@shared/orders";
import { activeFee, basicRates, missingOptions, quote } from "@shared/pricing";
import { lastShopId } from "@shared/store";
import { Empty, ShopCard } from "@/components/blocks";
import { Button, Screen, Segmented, Txt } from "@/components/ui";
import { useStore, useStudent } from "@/store";

export default function ChooseShop() {
  const { state, dispatch } = useStore();
  const { student } = useStudent();
  const [sort, setSort] = useState<"price" | "near" | "rating">("price");
  const [picked, setPicked] = useState<string>();
  const { files, shopId, replaces } = state.draft;
  if (!files.length) return <Redirect href="/new" />;
  const rule = activeFee(state.fees);
  const now = Date.now();
  const rejectedBy = state.orders.find((o) => o.id === replaces)?.shopId;
  const last = lastShopId(state, student.id);
  const list = state.shops
    .filter((s) => isActive(s, now) && s.id !== rejectedBy)
    .map((shop) => ({
      shop, missing: missingOptions(shop, files), total: quote(shop, files, rule).total,
      // A shop with no page prices at all cannot print anything.
      closed: !basicRates(shop).length,
    }))
    // Shops that can print the files as they are set come first.
    .sort((a, b) => Number(a.closed) - Number(b.closed) || Number(!!a.missing.length) - Number(!!b.missing.length) || (
      sort === "price" ? a.total - b.total : sort === "near" ? a.shop.distanceKm - b.shop.distanceKm : b.shop.rating - a.shop.rating));
  // The tapped shop, else the one already on this order, else the last one used, while each is still available.
  const selected = [picked, shopId, last].map((id) => list.find((item) => item.shop.id === id && !item.closed)).find(Boolean);

  return (
    <Screen back title="Choose a shop" footer={
      <Button label={selected ? `Continue with ${selected.shop.name}` : "Select a shop"} variant="accent" disabled={!selected}
        onPress={() => {
          if (!selected) return;
          dispatch({ type: "draft", shopId: selected.shop.id });
          router.push("/print/settings");
        }} />
    }>
      <Segmented value={sort} onChange={setSort} options={[["price", "Cheapest"], ["near", "Nearest"], ["rating", "Top rated"]]} />
      <Txt size={13} muted center>Only active shops are shown. You set up your print after choosing one.</Txt>
      {list.map(({ shop, missing, closed }) => (
        <View key={shop.id} style={{ opacity: closed ? 0.55 : 1 }}>
          <ShopCard shop={shop} selected={selected?.shop.id === shop.id}
            note={closed ? "No printing prices yet" : missing.length ? `Not offered: ${missing.join(", ")}. You can change this next.`
              : shop.id === last ? "Your last shop" : undefined}
            onPress={() => { if (!closed) setPicked(shop.id); }} />
        </View>
      ))}
      {!list.length && <Empty title="No shop is active right now" />}
    </Screen>
  );
}
