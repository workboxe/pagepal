"use client";

import { useState } from "react";
import { TrashIcon } from "@heroicons/react/24/outline";
import { uid } from "@shared/format";
import { acceptanceHours } from "@shared/orders";
import type { DayHours, Intake, SpecialHours } from "@shared/types";
import { useStore } from "@/components/providers";
import { useShop } from "@/components/shop";
import { Card, PageHeader } from "@/components/ui";

const states: [Intake, string, string][] = [
  ["accepting", "Accepting", `Students can choose you on your working days. The acceptance timer runs from ${acceptanceHours}`],
  ["paused", "Temporarily unavailable", "Students cannot choose you for now"],
  ["closed", "Closed", "Students cannot choose you. Waiting orders stay in your queue and do not time out"],
];

export default function Availability() {
  const { dispatch, toast } = useStore();
  const { shop } = useShop();
  const [hours, setHours] = useState<DayHours[]>(shop.hours);
  const [special, setSpecial] = useState<SpecialHours[]>(shop.specialHours);
  const patchDay = (day: string, patch: Partial<DayHours>) => setHours((list) => list.map((h) => (h.day === day ? { ...h, ...patch } : h)));
  const patchSpecial = (id: string, patch: Partial<SpecialHours>) => setSpecial((list) => list.map((h) => (h.id === id ? { ...h, ...patch } : h)));

  return (
    <>
      <PageHeader title="Availability" />
      <div className="grid gap-3 lg:grid-cols-3">
        {states.map(([id, label, hint]) => (
          <button key={id} aria-pressed={shop.intake === id}
            onClick={() => dispatch({ type: "updateShop", shopId: shop.id, patch: { intake: id } })}
            className={`surface cursor-pointer p-5 text-left ${shop.intake === id ? "border-primary ring-1 ring-primary" : ""}`}>
            <span className="block font-semibold">{label}</span>
            <span className="mt-1 block text-sm text-muted">{hint}</span>
          </button>
        ))}
      </div>
      <p className="text-sm text-muted">Orders you have already accepted must still be completed.</p>
      <form className="space-y-4" onSubmit={(e) => {
        e.preventDefault();
        dispatch({ type: "updateShop", shopId: shop.id, patch: { hours, specialHours: special } });
        toast("Hours saved");
      }}>
        <Card title="Weekly hours">
          <p className="text-sm text-muted">Students can only choose your shop on days switched on here.</p>
          <ul className="divide-y divide-base-300">
            {hours.map((h) => (
              <li key={h.day} className="flex flex-wrap items-center gap-3 py-3">
                <label className="flex w-40 items-center gap-3 font-medium">
                  <input type="checkbox" className="toggle toggle-primary toggle-sm" checked={h.enabled} onChange={(e) => patchDay(h.day, { enabled: e.target.checked })} />
                  {h.day}
                </label>
                {h.enabled ? (
                  <div className="flex items-center gap-3">
                    <input type="time" required className="input w-36" aria-label={`${h.day} opens`} value={h.open} onChange={(e) => patchDay(h.day, { open: e.target.value })} />
                    <span className="text-muted">to</span>
                    <input type="time" required min={h.open} className="input w-36" aria-label={`${h.day} closes`} value={h.close} onChange={(e) => patchDay(h.day, { close: e.target.value })} />
                  </div>
                ) : <span className="text-muted">Closed</span>}
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Holidays and special hours" action={
          <button type="button" className="btn btn-sm" onClick={() => setSpecial([...special, { id: uid("sp"), label: "", date: "", open: "09:00", close: "13:00", enabled: false }])}>Add day</button>
        }>
          {!special.length && <p className="text-sm text-muted">No special days</p>}
          <ul className="space-y-4">
            {special.map((s) => (
              <li key={s.id} className="grid items-center gap-3 sm:grid-cols-[2fr_1.4fr_auto_1fr_1fr_auto]">
                <input required className="input" placeholder="Public holiday" aria-label="Label" value={s.label} onChange={(e) => patchSpecial(s.id, { label: e.target.value })} />
                <input required type="date" className="input" aria-label="Date" value={s.date} onChange={(e) => patchSpecial(s.id, { date: e.target.value })} />
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="toggle toggle-primary toggle-sm" checked={s.enabled} onChange={(e) => patchSpecial(s.id, { enabled: e.target.checked })} />Open</label>
                <input type="time" className="input" aria-label="Opens" disabled={!s.enabled} value={s.open} onChange={(e) => patchSpecial(s.id, { open: e.target.value })} />
                <input type="time" className="input" aria-label="Closes" disabled={!s.enabled} value={s.close} onChange={(e) => patchSpecial(s.id, { close: e.target.value })} />
                <button type="button" className="btn btn-circle btn-ghost" aria-label="Remove" onClick={() => setSpecial(special.filter((x) => x.id !== s.id))}><TrashIcon className="size-5" /></button>
              </li>
            ))}
          </ul>
        </Card>
        <button className="btn btn-primary px-8">Save hours</button>
      </form>
    </>
  );
}
