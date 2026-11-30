import { brand } from "@shared/data";
import { dateTime, money } from "@shared/format";
import { specLine } from "@shared/pricing";
import type { Order } from "@shared/types";

const escape = (text: string) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

export function receiptHtml(order: Order, shop: string, student: string) {
  const row = (label: string, value: string) => `<tr><td>${escape(label)}</td><td style="text-align:right">${escape(value)}</td></tr>`;
  return `<html><head><meta charset="utf-8"><style>
    body { font-family: -apple-system, Roboto, sans-serif; padding: 40px; color: #0F172A; }
    table { width: 100%; border-collapse: collapse; margin-top: 24px; }
    td { padding: 10px 0; border-bottom: 1px solid #E2E8F0; }
  </style></head><body>
    <h1>${escape(brand.name)}</h1>
    <p>Receipt for ${order.code}<br>${dateTime(order.createdAt)}<br>${escape(student)}<br>${escape(shop)}</p>
    <table>
      ${order.items.map((f) => row(f.name, specLine(f.config))).join("")}
      ${row("Printing", money(order.quote.printing))}
      ${row("Platform fee", money(order.quote.platformFee))}
      ${row("Total paid", money(order.quote.total))}
    </table>
    <p>${escape(brand.supportEmail)}</p>
  </body></html>`;
}
