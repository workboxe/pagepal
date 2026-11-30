"use client";

import { useState } from "react";
import { DocumentTextIcon } from "@heroicons/react/24/outline";
import { dateTime, fileSize, money } from "@shared/format";
import { orderStatus } from "@shared/labels";
import { optionLabel, selectedPages } from "@shared/pricing";
import type { DocumentItem, Order } from "@shared/types";
import { Card, Modal, Rows } from "./ui";

export const pageCount = (order: Order) =>
  order.items.reduce((sum, f) => sum + selectedPages(f.config.pageRange, f.pages) * f.config.copies, 0);

export const documentName = (order: Order) =>
  order.items.length > 1 ? `${order.items[0].name} and ${order.items.length - 1} more` : order.items[0]?.name ?? "";

export function Documents({ order }: { order: Order }) {
  const [open, setOpen] = useState<DocumentItem | null>(null);
  return (
    <Card title="Documents">
      <div className="space-y-8">
        {order.items.map((file) => (
          <div key={file.id} className="space-y-4">
            <div className="flex flex-wrap items-center gap-4">
              <DocumentTextIcon className="size-8 text-primary" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{file.name}</p>
                <p className="text-sm text-muted">{fileSize(file.sizeBytes)}, {file.pages} pages</p>
              </div>
              <button className="btn btn-sm" onClick={() => setOpen(file)}>Preview</button>
            </div>
            <Rows items={[
              ["Copies", file.config.copies],
              ["Pages", file.config.pageRange || `All ${file.pages}`],
              ["Paper", `${file.config.paper}, ${optionLabel("stock", file.config.stock)}`],
              ["Colour", optionLabel("color", file.config.color)],
              ["Sides", optionLabel("sides", file.config.sides)],
              ["Orientation", optionLabel("orientation", file.config.orientation)],
              ["Finishing", optionLabel("finishing", file.config.finishing)],
            ]} />
          </div>
        ))}
        {order.note && <p className="inner bg-base-200 p-4 text-sm"><span className="font-semibold">Note from the student: </span>{order.note}</p>}
      </div>
      <Modal open={!!open} title={open?.name ?? ""} onClose={() => setOpen(null)}>
        <div className="inner mx-auto flex aspect-[3/4] w-64 flex-col gap-3 border border-base-300 bg-white p-6">
          {[90, 70, 85, 60, 80, 75, 40, 85, 65].map((width, i) => <span key={i} className="h-2 rounded-full bg-slate-200" style={{ width: `${width}%` }} />)}
        </div>
        <p className="text-center text-sm text-muted">Sample preview. Real files open through a private link that expires.</p>
      </Modal>
    </Card>
  );
}

export function Breakdown({ order, showFee = true }: { order: Order; showFee?: boolean }) {
  const lines: [string, React.ReactNode][] = order.quote.lines.map((l) => [l.label, money(l.amount)]);
  if (showFee) lines.push(["Platform fee", money(order.quote.platformFee)], ["Total paid by student", money(order.quote.total)]);
  else lines.push(["Your earnings", money(order.quote.printing)]);
  return <Card title="Price"><Rows items={lines} /></Card>;
}

export function Timeline({ order }: { order: Order }) {
  if (!order.events.length) return <Card title="Timeline"><p className="text-sm text-muted">Nothing yet</p></Card>;
  return (
    <Card title="Timeline">
      <ol className="space-y-5">
        {order.events.map((event, index) => (
          <li key={index} className="flex gap-4">
            <span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-primary" />
            <div>
              <p className="font-medium">{orderStatus[event.status].text}</p>
              <p className="text-sm text-muted">{dateTime(event.at)}, {event.actor}</p>
              {event.note && <p className="text-sm text-muted">{event.note}</p>}
            </div>
          </li>
        ))}
      </ol>
    </Card>
  );
}
