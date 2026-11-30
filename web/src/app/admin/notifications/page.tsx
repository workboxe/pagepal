"use client";

import { noticesFor } from "@shared/store";
import { NoticePage } from "@/components/notices";
import { useStore } from "@/components/providers";

export default function Notifications() {
  const { state } = useStore();
  return <NoticePage notices={noticesFor(state, "admin")} link={(n) => (n.title.includes("case") ? "/admin/support" : "/admin/verification")} />;
}
