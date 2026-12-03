"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  AcademicCapIcon, AdjustmentsHorizontalIcon, BanknotesIcon, BuildingStorefrontIcon, ChartBarIcon, ShoppingBagIcon, ChatBubbleLeftRightIcon, ShieldCheckIcon, ClipboardDocumentListIcon,
  Cog6ToothIcon, MegaphoneIcon, QueueListIcon, ReceiptPercentIcon, SparklesIcon, Squares2X2Icon, UserGroupIcon,
  UserIcon, UsersIcon,
} from "@heroicons/react/24/outline";
import { noticesFor } from "@shared/store";
import { LiveNotice } from "@/components/notices";
import type { AdminRole } from "@shared/types";
import { ScopeProvider, useAdmin } from "@/components/admin";
import { useStore } from "@/components/providers";
import { SearchBox, Shell, type NavGroup } from "@/components/shell";
import { Empty } from "@/components/ui";
import { CommandPalette } from "@/components/palette";

// Sections limited to some roles. Super admins see everything.
const limited: Record<string, AdminRole[]> = {
  payments: ["finance"], fees: ["finance"], verification: ["verification", "operations"],
  sponsored: ["operations", "marketing"], announcements: ["operations", "marketing"], team: [], audit: ["operations", "finance"],
  configuration: [], universities: ["operations"], marketplace: ["operations"],
};

function Search() {
  const { state } = useStore();
  const [query, setQuery] = useState("");
  const router = useRouter();
  const q = query.trim().toLowerCase();
  const find = <T,>(list: T[], text: (item: T) => string) => list.filter((i) => text(i).toLowerCase().includes(q)).slice(0, 4);
  const results = q.length < 2 ? [] : [
    ...find(state.shops, (s) => s.name).map((s) => ({ href: `/admin/shops/${s.id}`, label: s.name, kind: "Shop" })),
    ...find(state.students, (s) => `${s.name} ${s.email}`).map((s) => ({ href: `/admin/students/${s.id}`, label: s.name, kind: "Student" })),
    ...find(state.orders, (o) => o.code).map((o) => ({ href: `/admin/orders/${o.id}`, label: o.code, kind: "Order" })),
  ];
  return (
    <div className="relative">
      <SearchBox placeholder="Search shops, students, orders (Ctrl K)" value={query} onChange={setQuery}
        onSubmit={() => { if (results[0]) { router.push(results[0].href); setQuery(""); } }} />
      {q.length >= 2 && (
        <ul className="surface absolute z-40 mt-2 w-full max-w-sm p-2">
          {!results.length && <li className="px-4 py-3 text-sm text-muted">No matches</li>}
          {results.map((r) => (
            <li key={r.href}>
              <Link href={r.href} onClick={() => setQuery("")} className="flex justify-between rounded-full px-4 py-2.5 text-sm hover:bg-base-200">
                <span className="font-medium">{r.label}</span><span className="text-muted">{r.kind}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  const { state, dispatch } = useStore();
  const { admin, role } = useAdmin();
  const section = usePathname().split("/")[2] ?? "";
  const [campus, setCampus] = useState("all");
  const allowed = (key: string) => admin.role === "super" || !limited[key] || limited[key].includes(admin.role);
  const reviews = state.shops.filter((s) => ["pending", "under_review"].includes(s.verification)).length;
  const cases = state.cases.filter((c) => !["resolved", "closed"].includes(c.status)).length;
  const all: NavGroup[] = [
    { items: [{ href: "/admin", label: "Dashboard", icon: Squares2X2Icon }] },
    { title: "Marketplace", items: [
      { href: "/admin/marketplace", label: "Marketplace", icon: ShoppingBagIcon },
      { href: "/admin/shops", label: "Print shops", icon: BuildingStorefrontIcon },
      { href: "/admin/verification", label: "Verification", icon: ShieldCheckIcon, count: reviews },
      { href: "/admin/orders", label: "Orders", icon: QueueListIcon },
      { href: "/admin/students", label: "Students", icon: UserGroupIcon },
      { href: "/admin/universities", label: "Universities and campuses", icon: AcademicCapIcon },
      { href: "/admin/reps", label: "Campus representatives", icon: UserIcon },
    ] },
    { title: "Operations", items: [
      { href: "/admin/support", label: "Support and disputes", icon: ChatBubbleLeftRightIcon, count: cases },
      { href: "/admin/announcements", label: "Announcements", icon: MegaphoneIcon },
      { href: "/admin/sponsored", label: "Advertising", icon: SparklesIcon },
    ] },
    { title: "Business", items: [
      { href: "/admin/payments", label: "Payments", icon: BanknotesIcon },
      { href: "/admin/fees", label: "Platform fees", icon: ReceiptPercentIcon },
      { href: "/admin/analytics", label: "Analytics", icon: ChartBarIcon },
    ] },
    { title: "Platform", items: [
      { href: "/admin/team", label: "Team and roles", icon: UsersIcon },
      { href: "/admin/audit", label: "Audit log", icon: ClipboardDocumentListIcon },
      { href: "/admin/configuration", label: "Configuration", icon: AdjustmentsHorizontalIcon },
      { href: "/admin/settings", label: "Settings", icon: Cog6ToothIcon },
    ] },
  ];
  const groups = all.map((g) => ({ ...g, items: g.items.filter((i) => allowed(i.href.split("/")[2] ?? "")) })).filter((g) => g.items.length);
  return (
    <ScopeProvider value={{ campus, setCampus }}>
    <Shell root="/admin" groups={groups} user={{ name: admin.name, detail: role }} search={<Search />}
      actions={
        <select className="select select-sm" aria-label="Campus" value={campus} onChange={(e) => setCampus(e.target.value)}>
          <option value="all">All campuses</option>
          {state.campuses.filter((c) => c.status !== "inactive").map((c) => <option key={c.id} value={c.shortName}>{c.name}</option>)}
        </select>
      }
      unread={noticesFor(state, "admin").filter((n) => !n.read).length} onSignOut={() => dispatch({ type: "signOut" })}>
      <CommandPalette groups={groups} />
      <LiveNotice notices={noticesFor(state, "admin")} href="/admin/notifications" />
      {state.config.maintenance && <div role="status" className="inner bg-warning/15 px-5 py-3 text-sm font-medium">Maintenance mode is on. Students cannot place orders.</div>}
      {allowed(section) ? children : <div className="surface"><Empty title="Your role does not include this page" art="wait" /></div>}
    </Shell>
    </ScopeProvider>
  );
}

export default function Layout({ children }: { children: React.ReactNode }) {
  const { state } = useStore();
  const router = useRouter();
  const valid = state.session?.role === "admin" && state.admins.some((a) => a.id === state.session?.userId && a.status === "active");
  useEffect(() => {
    if (!valid) router.replace("/login?u=0");
  }, [valid, router]);
  return valid ? <Frame>{children}</Frame> : null;
}
