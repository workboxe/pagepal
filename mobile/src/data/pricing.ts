import { money, plural } from "./format";
import type { Config, Draft, Quote, ServiceKey, Shop } from "./types";

export const defaultConfig: Config = {
  color: "bw", copies: 1, sides: "single", paperSize: "A4", orientation: "portrait", pageRanges: "",
  binding: "none", lamination: false, stapling: false,
};

// The platform fee is a fixed amount per uploaded document, never a share of the order value.
// The first document costs 100 and each one after costs 50. Pages and copies do not change it.
const firstUploadFee = 100;
const extraUploadFee = 50;
export const platformFee = (documents: number) => (documents < 1 ? 0 : firstUploadFee + (documents - 1) * extraUploadFee);

export const priceOf = (shop: Shop, key: ServiceKey) => shop.services.find((s) => s.key === key)?.price;
export const priceFrom = (shop: Shop) => priceOf(shop, "print_bw") ?? 0;

export const offers = (shop: Shop) => ({
  color: priceOf(shop, "print_color") !== undefined,
  binding: priceOf(shop, "binding_spiral") !== undefined || priceOf(shop, "binding_hard") !== undefined,
  lamination: priceOf(shop, "lamination") !== undefined,
  stapling: priceOf(shop, "stapling") !== undefined,
});

// How many pages of one file the typed ranges pick. A blank or unusable entry means every page.
export function pagesInRange(pages: number, ranges: string) {
  if (!ranges.trim()) return pages;
  const picked = new Set<number>();
  for (const part of ranges.split(",").map((p) => p.trim()).filter(Boolean)) {
    const span = /^(\d+)\s*-\s*(\d+)$/.exec(part);
    if (span) {
      for (let n = Math.max(1, Number(span[1])); n <= Math.min(pages, Number(span[2])); n++) picked.add(n);
    } else if (Number.isInteger(Number(part)) && Number(part) >= 1 && Number(part) <= pages) picked.add(Number(part));
  }
  return picked.size || pages;
}

export function quote(shop: Shop, documents: Draft["documents"], config: Config): Quote | { error: string } {
  const available = offers(shop);
  const copies = Math.min(200, Math.max(1, Math.floor(config.copies) || 1));
  const color = config.color === "color" && available.color ? "color" : "bw";
  const unit = priceOf(shop, color === "color" ? "print_color" : "print_bw");
  if (unit === undefined) return { error: "This shop has not published a printing price yet." };
  const perCopy = documents.reduce((sum, d) => sum + pagesInRange(d.pages, config.pageRanges), 0);
  if (perCopy < 1) return { error: "Select at least one page to print." };
  const printedPages = perCopy * copies;
  const copyText = plural(copies, "copy", "copies");
  const items = [{
    key: "print",
    label: `${printedPages} ${color === "color" ? "colour" : "black & white"} ${printedPages === 1 ? "page" : "pages"}`,
    detail: `${plural(perCopy, "page")} × ${copyText} · ${money(unit)}/page`,
    amount: printedPages * unit,
  }];
  const extras: [boolean, ServiceKey, string, string][] = [
    [config.binding !== "none", config.binding === "hard" ? "binding_hard" : "binding_spiral", "binding",
      config.binding === "hard" ? "Hard cover binding" : "Spiral binding"],
    [config.lamination, "lamination", "lamination", "Lamination"],
    [config.stapling, "stapling", "stapling", "Stapling"],
  ];
  for (const [wanted, service, key, label] of extras) {
    const price = priceOf(shop, service);
    if (wanted && price !== undefined) items.push({ key, label, detail: copyText, amount: price * copies });
  }
  const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
  const fee = platformFee(documents.length);
  return { color, copies, printedPages, items, subtotal, fee, uploads: documents.length, total: subtotal + fee };
}

export const finishing = (config: Config) =>
  [config.binding === "none" ? "" : `${config.binding} binding`, config.lamination ? "lamination" : "", config.stapling ? "stapling" : ""]
    .filter(Boolean).join(", ") || "None";
