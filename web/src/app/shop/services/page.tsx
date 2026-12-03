"use client";

import { useState } from "react";
import { dateTime, money, naira, uid } from "@shared/format";
import type { Service } from "@shared/types";
import { useStore } from "@/components/providers";
import { useShop } from "@/components/shop";
import { Card, Confirm, Field, Modal, PageHeader, Switch } from "@/components/ui";

const groups = [["printing", "Printing"], ["finishing", "Paper and finishing"], ["document", "Document services"]] as const;
const units: Service["unit"][] = ["per side", "per sheet", "per copy", "per document"];
const blank = (): Service => ({ id: uid("sv"), name: "", category: "document", unit: "per copy", price: 0, description: "", available: true });

export default function Services() {
  const { dispatch, toast } = useStore();
  const [history, setHistory] = useState(false);
  const { shop, member } = useShop();
  const { state } = useStore();
  const [editing, setEditing] = useState<Service | null>(null);
  const [removing, setRemoving] = useState<Service | null>(null);
  const [preview, setPreview] = useState(false);
  const save = (service: Service) => dispatch({ type: "saveService", shopId: shop.id, service, actor: member.name });
  const previous = editing && shop.services.find((s) => s.id === editing.id);

  return (
    <>
      <PageHeader title="Services and pricing">
        <button className="btn" onClick={() => setHistory(true)}>Price history</button>
        <button className="btn" onClick={() => setPreview(true)}>Student view</button>
        <button className="btn btn-primary" onClick={() => setEditing(blank())}>Add service</button>
      </PageHeader>
      <p className="text-sm text-muted">Price changes apply to new orders only. The platform fee is added on top for the student.</p>
      {groups.map(([id, title]) => {
        const list = shop.services.filter((s) => s.category === id);
        if (!list.length) return null;
        return (
          <Card key={id} title={title}>
            <ul className="divide-y divide-base-300">
              {list.map((s) => (
                <li key={s.id} className="flex flex-wrap items-center gap-4 py-4 first:pt-0 last:pb-0">
                  <div className="min-w-0 flex-1">
                    <p className={`font-medium ${s.available ? "" : "text-muted line-through"}`}>{s.name}</p>
                    <p className="text-sm text-muted">{money(s.price)} {s.unit}</p>
                  </div>
                  <input type="checkbox" className="toggle toggle-success" checked={s.available} aria-label={`${s.name} available`}
                    onChange={(e) => save({ ...s, available: e.target.checked })} />
                  <button className="btn btn-sm" onClick={() => setEditing(s)}>Edit</button>
                </li>
              ))}
            </ul>
          </Card>
        );
      })}

      <Modal open={!!editing} title={previous ? "Edit service" : "Add service"} onClose={() => setEditing(null)}>
        {editing && (
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); save(editing); toast("Changes published"); setEditing(null); }}>
            <Field label="Name"><input required className="input" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Price in naira" hint={previous && previous.price !== editing.price ? `Was ${money(previous.price)}` : undefined}>
                <input type="number" required min={1} step={1} className="input" value={editing.price ? editing.price / 100 : ""}
                  onChange={(e) => setEditing({ ...editing, price: naira(Number(e.target.value)) })} />
              </Field>
              <Field label="Unit">
                <select className="select" disabled={!!editing.key} value={editing.unit} onChange={(e) => setEditing({ ...editing, unit: e.target.value as Service["unit"] })}>
                  {units.map((u) => <option key={u}>{u}</option>)}
                </select>
              </Field>
            </div>
            {!editing.key && (
              <Field label="Category">
                <select className="select" value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value as Service["category"] })}>
                  {groups.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
                </select>
              </Field>
            )}
            <Field label="Description"><textarea className="textarea" rows={2} value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} /></Field>
            <Switch label="Available" checked={editing.available} onChange={(available) => setEditing({ ...editing, available })} />
            <div className="flex gap-3">
              {previous && !editing.key && <button type="button" className="btn btn-error btn-outline" onClick={() => { setRemoving(editing); setEditing(null); }}>Delete</button>}
              <button className="btn btn-primary flex-1">Publish changes</button>
            </div>
          </form>
        )}
      </Modal>
      <Confirm open={!!removing} title="Delete service" body={removing?.name} action="Delete" danger onClose={() => setRemoving(null)}
        onConfirm={() => removing && dispatch({ type: "deleteService", shopId: shop.id, serviceId: removing.id })} />
      <Card title="Minimum charge">
        <Field label="Minimum order charge in naira" hint="Orders below this amount are charged this much. Use 0 for none.">
          <input type="number" min={0} className="input max-w-48" value={(shop.minimumCharge ?? 0) / 100}
            onChange={(e) => dispatch({ type: "updateShop", shopId: shop.id, patch: { minimumCharge: naira(Number(e.target.value)) } })} />
        </Field>
      </Card>
      <Modal open={history} title="Price change history" onClose={() => setHistory(false)}>
        <ul className="space-y-3 text-sm">
          {state.audit.filter((a) => a.shopId === shop.id && /service|price/i.test(a.action)).map((a) => (
            <li key={a.id} className="flex justify-between gap-4"><span><span className="font-medium">{a.target}</span> {a.detail}</span><span className="text-muted">{a.actor}, {dateTime(a.at)}</span></li>
          ))}
          {!state.audit.some((a) => a.shopId === shop.id && /service|price/i.test(a.action)) && <li className="text-muted">No price changes yet</li>}
        </ul>
      </Modal>
      <Modal open={preview} title="How students see your prices" onClose={() => setPreview(false)}>
        <div className="inner mx-auto max-w-xs space-y-4 border border-base-300 p-5">
          <p className="text-lg font-semibold">{shop.name}</p>
          <ul className="space-y-3 text-sm">
            {shop.services.filter((s) => s.available).map((s) => (
              <li key={s.id} className="flex justify-between gap-4"><span>{s.name}</span><span className="font-semibold">{money(s.price)}</span></li>
            ))}
          </ul>
        </div>
      </Modal>
    </>
  );
}
