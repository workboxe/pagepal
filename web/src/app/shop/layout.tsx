"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  AdjustmentsHorizontalIcon, ArchiveBoxIcon, BoltIcon, ClipboardDocumentCheckIcon, ListBulletIcon, BanknotesIcon, BuildingStorefrontIcon, ChartBarIcon,
  ChatBubbleLeftRightIcon, CheckCircleIcon, ClockIcon, Cog6ToothIcon, InboxIcon, PrinterIcon,
  QuestionMarkCircleIcon, QueueListIcon, Squares2X2Icon, UsersIcon,
} from "@heroicons/react/24/outline";
import { intake, staffRole } from "@shared/labels";
import { cutoffTime, type Area } from "@shared/orders";
import type { Intake } from "@shared/types";
import { noticesFor } from "@shared/store";
import { LiveNotice } from "@/components/notices";
import { useStore } from "@/components/providers";
import { SearchBox, Shell, type NavGroup } from "@/components/shell";
import { useShop } from "@/components/shop";
import { Empty } from "@/components/ui";
import { Pending } from "./pending";

// The permission each section needs. Sections not listed are open to all staff.
const guarded: Record<string, Area> = {
  new: "orders", queue: "orders", active: "orders", completed: "orders", activity: "settings", orders: "orders", history: "orders", pickup: "pickup", analytics: "money",
  finance: "money", services: "services", availability: "settings", profile: "settings", staff: "staff",
};

const cutoffLabel = `${Number(cutoffTime.slice(0, 2)) % 12 || 12}:${cutoffTime.slice(3)} ${Number(cutoffTime.slice(0, 2)) >= 12 ? "PM" : "AM"}`;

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
      { href: "/shop/new", label: "Incoming orders", icon: InboxIcon, count: count("submitted") },
      { href: "/shop/queue", label: "Order queue", icon: PrinterIcon, count: count("accepted") },
      { href: "/shop/active", label: "Active jobs", icon: BoltIcon, count: count("printing", "finishing") },
      { href: "/shop/pickup", label: "Ready for pickup", icon: CheckCircleIcon, count: count("ready") },
      { href: "/shop/completed", label: "Completed orders", icon: ClipboardDocumentCheckIcon },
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
      { href: "/shop/activity", label: "Activity log", icon: ListBulletIcon },
      { href: "/shop/support", label: "Support", icon: ChatBubbleLeftRightIcon },
      { href: "/shop/help", label: "Help", icon: QuestionMarkCircleIcon },
      { href: "/shop/settings", label: "Settings", icon: Cog6ToothIcon },
    ] },
  ];
  const groups = all.map((g) => ({ ...g, items: g.items.filter((i) => allowed(i.href)) })).filter((g) => g.items.length);
  const short = ["Home", "New", "Queue", "Pickup", "Done"];
  const bottom = [all[0].items[0], ...all[1].items.slice(0, 5).filter((i) => !["/shop/active"].includes(i.href))]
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
        <select className="select select-sm hidden sm:block" aria-label="Shop status" value={shop.intake}
          onChange={(e) => dispatch({ type: "updateShop", shopId: shop.id, patch: { intake: e.target.value as Intake } })}>
          {(["accepting", "paused", "closed"] as Intake[]).map((i) => <option key={i} value={i}>{intake[i].text}</option>)}
        </select>
      )}>
      <LiveNotice key={shop.id} notices={noticesFor(state, "shop", shop.id)} href="/shop/notifications" />
      <div className="inner bg-base-200 px-5 py-2 text-sm text-muted">Acceptance closes {cutoffLabel}</div>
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
