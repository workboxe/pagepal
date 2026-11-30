import { Redirect, router } from "expo-router";
import { View } from "react-native";
import { activeFee, missingOptions, quote } from "@shared/pricing";
import { ShopCard } from "@/components/blocks";
import { Screen, useToast } from "@/components/ui";
import { useStore } from "@/store";

export default function ChooseShop() {
  const { state, dispatch } = useStore();
  const toast = useToast();
  const { files } = state.draft;
  if (!files.length) return <Redirect href="/new" />;
  const rule = activeFee(state.fees);
  const list = state.shops
    .filter((s) => s.verification === "approved")
    .map((shop) => {
      const missing = missingOptions(shop, files);
      const blocked = shop.intake === "paused" ? "Not taking orders right now"
        : missing.length ? `Does not offer ${missing.join(", ")}` : "";
      return { shop, blocked, total: quote(shop, files, rule).total };
    })
    .sort((a, b) => Number(!!a.blocked) - Number(!!b.blocked) || a.total - b.total);
  return (
    <Screen back title="Choose a shop">
      {list.map(({ shop, blocked, total }) => (
        <View key={shop.id} style={{ opacity: blocked ? 0.55 : 1 }}>
          <ShopCard shop={shop} price={blocked ? undefined : total}
            note={blocked || (shop.intake === "closed" ? "Your order waits until the shop opens" : undefined)}
            onPress={() => {
              if (blocked) return toast(blocked);
              dispatch({ type: "draft", shopId: shop.id });
              router.push("/print/checkout");
            }} />
        </View>
      ))}
    </Screen>
  );
}
