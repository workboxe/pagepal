"use client";

import { useState } from "react";
import { MapPinIcon } from "@heroicons/react/24/outline";
import { school } from "@shared/data";
import { money } from "@shared/format";
import { verification } from "@shared/labels";
import { fromPrice } from "@shared/pricing";
import { useStore } from "@/components/providers";
import { useShop } from "@/components/shop";
import { Card, Field, PageHeader, Rows, Status } from "@/components/ui";

export default function Profile() {
  const { dispatch, toast } = useStore();
  const { shop, areas } = useShop();
  const [form, setForm] = useState({
    name: shop.name, ownerName: shop.ownerName, phone: shop.phone, email: shop.email,
    turnaroundMin: shop.turnaroundMin, location: shop.location, description: shop.description,
  });
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }));
  if (!areas.includes("settings")) return null;
  const input = (key: "name" | "ownerName" | "phone" | "email" | "location", label: string, type = "text") => (
    <Field label={label}><input required type={type} className="input" value={form[key]} onChange={(e) => set({ [key]: e.target.value })} /></Field>
  );

  return (
    <>
      <PageHeader title="Shop profile" />
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[1.4fr_1fr]">
        <form className="surface space-y-4 p-6" onSubmit={(e) => {
          e.preventDefault();
          dispatch({ type: "updateShop", shopId: shop.id, patch: form });
          toast("Profile saved");
        }}>
          <div className="grid gap-4 sm:grid-cols-2">
            {input("name", "Shop name")}
            {input("ownerName", "Owner name")}
            {input("phone", "Phone", "tel")}
            {input("email", "Email", "email")}
            {input("location", "Location on campus")}
            <Field label="Usual turnaround in minutes">
              <input type="number" required min={1} className="input" value={form.turnaroundMin || ""} onChange={(e) => set({ turnaroundMin: Number(e.target.value) })} />
            </Field>
          </div>
          <Field label="Description" hint={`${form.description.length} of 600`}>
            <textarea className="textarea" rows={5} maxLength={600} value={form.description} onChange={(e) => set({ description: e.target.value })} />
          </Field>
          <button className="btn btn-primary px-8">Save profile</button>
        </form>
        <div className="space-y-4">
          <Card title="How students see you">
            <div className="space-y-2">
              <p className="text-lg font-semibold">{form.name}</p>
              <p className="flex items-center gap-2 text-sm text-muted"><MapPinIcon className="size-4" />{form.location}</p>
              <p className="text-sm">{form.description}</p>
              <p className="pt-2 text-sm font-semibold">From {money(fromPrice(shop))} a page, about {form.turnaroundMin} min</p>
            </div>
          </Card>
          <Card title="Verification">
            <Rows items={[["School", school.name], ["City", school.city], ["Status", <Status key="v" label={verification[shop.verification]} />]]} />
            <a className="btn btn-block mt-5" target="_blank" rel="noreferrer"
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${shop.location}, ${school.name}`)}`}>Open in Maps</a>
          </Card>
        </div>
      </div>
    </>
  );
}
