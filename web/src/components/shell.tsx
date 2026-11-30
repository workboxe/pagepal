"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowRightStartOnRectangleIcon, Bars3Icon, BellIcon, ChevronDoubleLeftIcon, ChevronDoubleRightIcon,
  MagnifyingGlassIcon, XMarkIcon,
} from "@heroicons/react/24/outline";
import { initials } from "@shared/format";
import { Logo } from "./ui";

export type NavItem = {
  href: string; label: string; icon: React.ComponentType<React.SVGProps<SVGSVGElement>>; count?: number;
};
export type NavGroup = { title?: string; items: NavItem[] };

const isActive = (pathname: string, href: string, root: string) =>
  href === root ? pathname === root : pathname === href || pathname.startsWith(`${href}/`);

export function Shell({ root, groups, bottom, user, unread, onSignOut, search, actions, children }: {
  root: string; groups: NavGroup[]; bottom?: NavItem[]; user: { name: string; detail: string }; unread: number;
  onSignOut: () => void; search: React.ReactNode; actions?: React.ReactNode; children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawer, setDrawer] = useState(false);
  const [slim, setSlim] = useState(false);

  useEffect(() => setDrawer(false), [pathname]);

  const nav = (compact: boolean) => (
    <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
      {groups.map((group, index) => (
        <div key={group.title ?? index}>
          {group.title && !compact && <p className="mb-2 px-4 text-xs font-medium text-muted">{group.title}</p>}
          <ul className="space-y-1">
            {group.items.map(({ href, label, icon: Icon, count }) => {
              const active = isActive(pathname, href, root);
              return (
                <li key={href}>
                  <Link href={href} title={compact ? label : undefined} aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-3 rounded-full px-4 py-2.5 text-sm font-medium ${compact ? "justify-center" : ""} ${active ? "bg-primary text-primary-content" : "hover:bg-base-200"}`}>
                    <Icon className="size-5 shrink-0" />
                    {compact ? <span className="sr-only">{label}</span> : <span className="flex-1 truncate">{label}</span>}
                    {!compact && !!count && <span className="tabular-nums opacity-70">{count}</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  return (
    <div className="min-h-dvh lg:flex">
      <aside className={`sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-base-300 bg-base-100 lg:flex ${slim ? "w-20" : "w-64"}`}>
        <div className={`flex h-18 items-center px-6 ${slim ? "justify-center px-0" : ""}`}>
          <Link href={root}><Logo name={!slim} /></Link>
        </div>
        {nav(slim)}
        <button onClick={() => setSlim(!slim)} className="btn btn-ghost m-3" aria-label={slim ? "Expand menu" : "Collapse menu"}>
          {slim ? <ChevronDoubleRightIcon className="size-5" /> : <><ChevronDoubleLeftIcon className="size-5" /> Collapse</>}
        </button>
      </aside>

      {drawer && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button className="absolute inset-0 bg-black/50" onClick={() => setDrawer(false)} aria-label="Close menu" />
          <aside className="relative flex h-full w-72 max-w-[85%] flex-col bg-base-100">
            <div className="flex h-18 items-center justify-between px-6">
              <Logo />
              <button className="btn btn-circle btn-ghost btn-sm" onClick={() => setDrawer(false)} aria-label="Close menu"><XMarkIcon className="size-5" /></button>
            </div>
            {nav(false)}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-18 items-center gap-3 border-b border-base-300 bg-base-100 px-4 lg:px-8">
          <button className="btn btn-circle btn-ghost lg:hidden" onClick={() => setDrawer(true)} aria-label="Open menu"><Bars3Icon className="size-6" /></button>
          <div className="min-w-0 flex-1">{search}</div>
          {actions}
          <Link href={`${root}/notifications`} className="btn btn-ghost gap-1 px-3" aria-label={`Notifications, ${unread} unread`}>
            <BellIcon className="size-6" />
            {!!unread && <span className="text-sm tabular-nums text-accent">{unread}</span>}
          </Link>
          <div className="dropdown dropdown-end">
            <button tabIndex={0} className="btn btn-circle btn-primary btn-soft" aria-label="Account menu">{initials(user.name)}</button>
            <div tabIndex={0} className="dropdown-content surface z-40 mt-3 w-64 p-3">
              <div className="px-3 py-2">
                <p className="font-semibold">{user.name}</p>
                <p className="truncate text-sm text-muted">{user.detail}</p>
              </div>
              <Link href={`${root}/settings`} className="btn btn-ghost btn-block justify-start" onClick={() => (document.activeElement as HTMLElement)?.blur()}>Settings</Link>
              <button className="btn btn-ghost btn-block justify-start text-error" onClick={() => { onSignOut(); router.push(`/login?u=${root === "/admin" ? 0 : 1}`); }}>
                <ArrowRightStartOnRectangleIcon className="size-5" /> Sign out
              </button>
            </div>
          </div>
        </header>

        <main className={`mx-auto w-full max-w-7xl space-y-8 px-4 py-8 lg:px-8 ${bottom ? "pb-28 lg:pb-8" : ""}`}>{children}</main>
      </div>

      {bottom && (
        <nav className="fixed inset-x-0 bottom-0 z-30 flex border-t border-base-300 bg-base-100 pb-[env(safe-area-inset-bottom)] lg:hidden">
          {bottom.map(({ href, label, icon: Icon, count }) => (
            <Link key={href} href={href} className={`flex flex-1 flex-col items-center gap-1 py-3 text-xs font-medium ${isActive(pathname, href, root) ? "text-primary" : "text-muted"}`}>
              <Icon className="size-6" />
              <span>{label}{count ? ` ${count}` : ""}</span>
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}

export function SearchBox({ placeholder, value, onChange, onSubmit }: {
  placeholder: string; value: string; onChange: (value: string) => void; onSubmit?: () => void;
}) {
  return (
    <form className="w-full max-w-sm" onSubmit={(e) => { e.preventDefault(); onSubmit?.(); }} role="search">
      <label className="input">
        <MagnifyingGlassIcon className="size-5 text-muted" />
        <input type="search" placeholder={placeholder} aria-label={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
      </label>
    </form>
  );
}
