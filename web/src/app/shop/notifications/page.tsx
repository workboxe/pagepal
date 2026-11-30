"use client";

import { noticesFor } from "@shared/store";
import { NoticePage } from "@/components/notices";
import { useStore } from "@/components/providers";
import { useShop } from "@/components/shop";

export default function Notifications() {
  const { state } = useStore();
  const { shop } = useShop();
  return <NoticePage notices={noticesFor(state, "shop", shop.id)} link={(n) => (n.orderId ? `/shop/orders/${n.orderId}` : null)} />;
}
