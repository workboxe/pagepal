"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  AdjustmentsHorizontalIcon, ArchiveBoxIcon, BanknotesIcon, BuildingStorefrontIcon, ChartBarIcon,
  ChatBubbleLeftRightIcon, CheckCircleIcon, ClockIcon, Cog6ToothIcon, InboxIcon, PrinterIcon,
  QuestionMarkCircleIcon, QueueListIcon, Squares2X2Icon, UsersIcon,
} from "@heroicons/react/24/outline";
import { intake, staffRole } from "@shared/labels";
import type { Area } from "@shared/orders";
import { noticesFor } from "@shared/store";
import { LiveNotice } from "@/components/notices";
import { useStore } from "@/components/providers";
import { SearchBox, Shell, type NavGroup } from "@/components/shell";
import { useShop } from "@/components/shop";
import { Empty } from "@/components/ui";
import { Pending } from "./pending";

// The permission each section needs. Sections not listed are open to all staff.
const guarded: Record<string, Area> = {
  new: "orders", queue: "orders", orders: "orders", history: "orders", pickup: "pickup", analytics: "money",
  finance: "money", services: "services", availability: "settings", profile: "settings", staff: "staff",
};

function Frame({ children }: { children: React.ReactNode }) {
  const { state, dispatch } = useStore();
  const { shop, member, orders, areas } = useShop();
  const router = useRouter();
  const section = usePathname().split("/")[2] ?? "";
  const [query, setQuery] = useState("");

  const count = (...statuses: string[]) => orders.filter((o) => statuses.includes(o.status)).length;
  const allowed = (href: string) => {
    const need = guarded[href.split("/")[2] ?? ""];
    return !need || areas.includes(need);
  };
  const all: NavGroup[] = [
    { items: [{ href: "/shop", label: "Overview", icon: Squares2X2Icon }] },
    { title: "Orders", items: [
      { href: "/shop/new", label: "New orders", icon: InboxIcon, count: count("submitted") },
      { href: "/shop/queue", label: "Printing queue", icon: PrinterIcon, count: count("accepted", "printing") },
      { href: "/shop/pickup", label: "Pickup", icon: CheckCircleIcon, count: count("ready") },
      { href: "/shop/orders", label: "All orders", icon: QueueListIcon },
      { href: "/shop/history", label: "History", icon: ArchiveBoxIcon },
    ] },
    { title: "Business", items: [
      { href: "/shop/services", label: "Services and pricing", icon: AdjustmentsHorizontalIcon },
      { href: "/shop/finance", label: "Wallet and payouts", icon: BanknotesIcon },
      { href: "/shop/analytics", label: "Analytics", icon: ChartBarIcon },
    ] },
    { title: "Shop", items: [
      { href: "/shop/profile", label: "Shop profile", icon: BuildingStorefrontIcon },
      { href: "/shop/availability", label: "Availability", icon: ClockIcon },
      { href: "/shop/staff", label: "Staff and roles", icon: UsersIcon },
      { href: "/shop/support", label: "Support", icon: ChatBubbleLeftRightIcon },
      { href: "/shop/help", label: "Help", icon: QuestionMarkCircleIcon },
      { href: "/shop/settings", label: "Settings", icon: Cog6ToothIcon },
    ] },
  ];
  const groups = all.map((g) => ({ ...g, items: g.items.filter((i) => allowed(i.href)) })).filter((g) => g.items.length);
  const short = ["Home", "New", "Queue", "Pickup", "Orders"];
  const bottom = [all[0].items[0], ...all[1].items.slice(0, 4)]
    .map((item, index) => ({ ...item, label: short[index] }))
    .filter((i) => allowed(i.href));

  const open = ["settings", "support", "help", "profile", "notifications"].includes(section);
  const need = guarded[section];

  return (
    <Shell root="/shop" groups={groups} bottom={bottom}
      user={{ name: member.name, detail: `${staffRole[member.role].text}, ${shop.name}` }}
      unread={noticesFor(state, "shop", shop.id).filter((n) => !n.read).length}
      onSignOut={() => dispatch({ type: "signOut" })}
      search={allowed("/shop/orders") && (
        <SearchBox placeholder="Search order or student" value={query} onChange={setQuery}
          onSubmit={() => router.push(`/shop/orders?q=${encodeURIComponent(query)}`)} />
      )}
      actions={areas.includes("settings") && shop.verification === "approved" && (
        <label className="hidden items-center gap-3 text-sm font-medium sm:flex">
          {intake[shop.intake].text}
          <input type="checkbox" className="toggle toggle-success" checked={shop.intake === "accepting"}
            onChange={(e) => dispatch({ type: "updateShop", shopId: shop.id, patch: { intake: e.target.checked ? "accepting" : "paused" } })} />
        </label>
      )}>
      <LiveNotice key={shop.id} notices={noticesFor(state, "shop", shop.id)} href="/shop/notifications" />
      {state.config.bannerEnabled && <div role="status" className="inner bg-warning/15 px-5 py-3 text-sm font-medium">{state.config.bannerText}</div>}
      {shop.verification !== "approved" && !open ? <Pending />
        : need && !areas.includes(need) ? <div className="surface"><Empty title="Your role does not include this page" art="wait" /></div>
        : children}
    </Shell>
  );
}

export default function Layout({ children }: { children: React.ReactNode }) {
  const { state } = useStore();
  const router = useRouter();
  const valid = state.session?.role === "shop" && state.staff.some((s) => s.id === state.session?.userId && s.status !== "revoked");
  useEffect(() => {
    if (!valid) router.replace("/login?u=1");
  }, [valid, router]);
  return valid ? <Frame>{children}</Frame> : null;
}
