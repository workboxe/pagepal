import { router } from "expo-router";
import { useEffect, useState } from "react";
import { View } from "react-native";
import { ClockIcon, StarIcon } from "react-native-heroicons/outline";
import { countdown, dateTime, money } from "@shared/format";
import { intake, orderStatus } from "@shared/labels";
import { progress } from "@shared/orders";
import { fromPrice } from "@shared/pricing";
import type { Order, Shop } from "@shared/types";
import { useStore } from "@/store";
import { useTheme } from "@/theme";
import { Illustration, type Art } from "./illustration";
import { Avatar, Card, ProgressBar, Row, Status, Txt } from "./ui";

export const documentName = (order: Order) =>
  order.items.length > 1 ? `${order.items[0].name} and ${order.items.length - 1} more` : order.items[0]?.name ?? "";

export function Empty({ title, art = "empty", children }: { title: string; art?: Art; children?: React.ReactNode }) {
  return (
    <View style={{ alignItems: "center", gap: 20, paddingVertical: 40 }}>
      <Illustration name={art} />
      <Txt weight="medium" center>{title}</Txt>
      {children}
    </View>
  );
}

export function OrderCard({ order }: { order: Order }) {
  const { state } = useStore();
  const { colors } = useTheme();
  const shop = state.shops.find((s) => s.id === order.shopId);
  const running = ["submitted", "accepted", "printing", "ready"].includes(order.status);
  return (
    <Card onPress={() => router.push(`/order/${order.id}`)}>
      <Row style={{ alignItems: "flex-start" }}>
        <View style={{ flex: 1, gap: 2 }}>
          <Txt size={16} weight="semibold" numberOfLines={1}>{documentName(order)}</Txt>
          <Txt size={13} muted numberOfLines={1}>{shop?.name}, {order.code}</Txt>
        </View>
        <Txt size={16} weight="bold">{money(order.quote.total)}</Txt>
      </Row>
      {running && <ProgressBar value={progress[order.status]} />}
      <Row style={{ justifyContent: "space-between", borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 12 }}>
        <Status label={orderStatus[order.status]} />
        {order.status === "submitted" && order.acceptBy
          ? <Countdown until={order.acceptBy} size={13} />
          : <Txt size={13} muted>{dateTime(order.createdAt)}</Txt>}
      </Row>
    </Card>
  );
}

export function Countdown({ until, size = 14 }: { until: number; size?: number }) {
  const { colors } = useTheme();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  return <Txt size={size} weight="semibold" color={until - now <= 60_000 ? colors.danger : colors.warning}>{countdown(until, now)}</Txt>;
}

export function ShopCard({ shop, price, note, onPress }: { shop: Shop; price?: number; note?: string; onPress: () => void }) {
  const { colors } = useTheme();
  const open = shop.intake === "accepting";
  const cell = { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 4 } as const;
  return (
    <Card onPress={onPress}>
      <Row>
        <Avatar name={shop.name} size={44} />
        <View style={{ flex: 1, gap: 2 }}>
          <Txt size={16} weight="semibold" numberOfLines={1}>{shop.name}</Txt>
          <Txt size={13} muted numberOfLines={1}>{shop.location}</Txt>
        </View>
        <View style={{ alignItems: "flex-end", gap: 2 }}>
          <Txt size={16} weight="bold">{money(price ?? fromPrice(shop))}</Txt>
          <Txt size={12} muted>{price === undefined ? "a page" : "your order"}</Txt>
        </View>
      </Row>
      <View style={{ flexDirection: "row", borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 12 }}>
        <View style={cell}>
          <StarIcon size={15} color={colors.warning} />
          <Txt size={13} muted>{shop.reviews ? `${shop.rating} (${shop.reviews})` : "New"}</Txt>
        </View>
        <View style={cell}>
          <ClockIcon size={15} color={colors.textMuted} />
          <Txt size={13} muted>{shop.turnaroundMin} min</Txt>
        </View>
        <View style={cell}><Status label={open ? { text: "Open", tone: "success" } : intake[shop.intake]} /></View>
      </View>
      {note && <Txt size={13} muted center>{note}</Txt>}
    </Card>
  );
}
