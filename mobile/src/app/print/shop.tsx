import { Redirect, router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { acceptanceStart, inAcceptanceHours, isActive, serviceDay } from "@shared/orders";
import { activeFee, missingOptions, quote } from "@shared/pricing";
import { Empty, ShopCard } from "@/components/blocks";
import { Screen, Segmented, Txt, useToast } from "@/components/ui";
import { useStore } from "@/store";

export default function ChooseShop() {
  const { state, dispatch } = useStore();
  const toast = useToast();
  const [sort, setSort] = useState<"price" | "near" | "rating">("price");
  const { files } = state.draft;
  if (!files.length) return <Redirect href="/new" />;
  const rule = activeFee(state.fees);
  const now = Date.now();
  const day = serviceDay(now) === now ? "today" : "tomorrow";
  const list = state.shops
    .filter((s) => isActive(s, now))
    .map((shop) => {
      const missing = missingOptions(shop, files);
      return { shop, blocked: missing.length ? `Does not offer ${missing.join(", ")}` : "", total: quote(shop, files, rule).total };
    })
    .sort((a, b) => Number(!!a.blocked) - Number(!!b.blocked) || (
      sort === "price" ? a.total - b.total : sort === "near" ? a.shop.distanceKm - b.shop.distanceKm : b.shop.rating - a.shop.rating));
  return (
    <Screen back title="Choose a shop">
      <Segmented value={sort} onChange={setSort} options={[["price", "Cheapest"], ["near", "Nearest"], ["rating", "Top rated"]]} />
      <Txt size={13} muted center>
        {inAcceptanceHours(now) ? "Showing shops active today." : `Showing shops active ${day}. Your order waits in the queue until ${acceptanceStart}.`}
      </Txt>
      {list.map(({ shop, blocked, total }) => (
        <View key={shop.id} style={{ opacity: blocked ? 0.55 : 1 }}>
          <ShopCard shop={shop} files={files} total={blocked ? undefined : total} note={blocked || undefined}
            onPress={() => {
              if (blocked) return toast(blocked);
              dispatch({ type: "draft", shopId: shop.id });
              router.push("/print/checkout");
            }} />
        </View>
      ))}
      {!list.length && <Empty title={`No shop is active ${day}`} />}
    </Screen>
  );
}
