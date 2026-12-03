"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { useStore } from "./providers";
import type { NavGroup } from "./shell";

type Hit = { href: string; label: string; kind: string };

// Ctrl K (or Cmd K) opens a search over pages, shops, students, orders, universities and representatives.
export function CommandPalette({ groups }: { groups: NavGroup[] }) {
  const { state } = useStore();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setOpen((o) => !o); }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => { if (open) { setQuery(""); setIndex(0); setTimeout(() => input.current?.focus(), 0); } }, [open]);

  const hits = useMemo<Hit[]>(() => {
    const q = query.trim().toLowerCase();
    const pages = groups.flatMap((g) => g.items).map((i) => ({ href: i.href, label: i.label, kind: "Page" }));
    if (!q) return pages.slice(0, 8);
    const match = (text: string) => text.toLowerCase().includes(q);
    return [
      ...pages.filter((p) => match(p.label)),
      ...state.shops.filter((s) => match(s.name)).map((s) => ({ href: `/admin/shops/${s.id}`, label: s.name, kind: "Shop" })),
      ...state.students.filter((s) => match(`${s.name} ${s.email}`)).map((s) => ({ href: `/admin/students/${s.id}`, label: s.name, kind: "Student" })),
      ...state.orders.filter((o) => match(o.code)).map((o) => ({ href: `/admin/orders/${o.id}`, label: o.code, kind: "Order" })),
      ...state.universities.filter((u) => match(u.name)).map((u) => ({ href: "/admin/universities", label: u.name, kind: "University" })),
      ...state.reps.filter((r) => match(r.name)).map((r) => ({ href: "/admin/reps", label: r.name, kind: "Representative" })),
    ].slice(0, 12);
  }, [query, groups, state]);

  if (!open) return null;
  const go = (hit?: Hit) => { if (hit) { router.push(hit.href); setOpen(false); } };
  return (
    <div className="fixed inset-0 z-50 grid place-items-start justify-center px-4 pt-[15vh]" role="dialog" aria-label="Search">
      <button className="absolute inset-0 bg-black/50" aria-label="Close search" onClick={() => setOpen(false)} />
      <div className="surface relative w-full max-w-lg p-3">
        <label className="input w-full">
          <MagnifyingGlassIcon className="size-5 text-muted" />
          <input ref={input} placeholder="Search pages, shops, students, orders" value={query}
            onChange={(e) => { setQuery(e.target.value); setIndex(0); }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") { e.preventDefault(); setIndex((i) => Math.min(i + 1, hits.length - 1)); }
              if (e.key === "ArrowUp") { e.preventDefault(); setIndex((i) => Math.max(i - 1, 0)); }
              if (e.key === "Enter") go(hits[index]);
            }} />
        </label>
        <ul className="mt-2 max-h-80 overflow-y-auto">
          {!hits.length && <li className="px-4 py-3 text-sm text-muted">No matches</li>}
          {hits.map((h, i) => (
            <li key={`${h.kind}${h.href}${h.label}`}>
              <button className={`flex w-full justify-between rounded-full px-4 py-2.5 text-sm ${i === index ? "bg-base-200" : ""}`}
                onMouseEnter={() => setIndex(i)} onClick={() => go(h)}>
                <span className="font-medium">{h.label}</span><span className="text-muted">{h.kind}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
