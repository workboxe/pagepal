import { money, naira } from "./format";
import type { DocumentItem, FeeRule, PrintConfig, Quote, RateKey, Shop } from "./types";

export const defaultConfig: PrintConfig = {
  copies: 1, pageRange: "", paper: "A4", color: "bw", sides: "single",
  orientation: "portrait", stock: "standard", finishing: "none",
};

export const options = {
  paper: [["A4", "A4"], ["A3", "A3"], ["A5", "A5"]],
  color: [["bw", "Black and white"], ["colour", "Colour"]],
  sides: [["single", "Single sided"], ["double", "Double sided"]],
  orientation: [["portrait", "Portrait"], ["landscape", "Landscape"]],
  stock: [["standard", "Standard 80gsm"], ["premium", "Premium 100gsm"]],
  finishing: [["none", "None"], ["stapled", "Stapled"], ["spiral", "Spiral bound"], ["laminated", "Laminated"]],
} as const;

export const optionLabel = <K extends keyof typeof options>(key: K, value: string) =>
  options[key].find(([id]) => id === value)?.[1] ?? value;

export const specLine = (config: PrintConfig) =>
  [
    `${config.copies} ${config.copies === 1 ? "copy" : "copies"}`,
    config.paper,
    optionLabel("color", config.color),
    optionLabel("sides", config.sides),
    config.finishing === "none" ? "" : optionLabel("finishing", config.finishing),
  ].filter(Boolean).join(", ");

// "1-3, 7" gives [1, 2, 3, 7]. An empty range means every page, and a bad one gives none.
export function pagesIn(range: string, total: number): number[] {
  if (!range.trim()) return Array.from({ length: total }, (_, i) => i + 1);
  const picked = new Set<number>();
  for (const part of range.split(",")) {
    const match = part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    if (!match) return [];
    const from = Number(match[1]);
    const to = Number(match[2] ?? match[1]);
    if (from < 1 || to > total || from > to) return [];
    for (let page = from; page <= to; page++) picked.add(page);
  }
  return [...picked].sort((a, b) => a - b);
}

export const selectedPages = (range: string, total: number) => pagesIn(range, total).length;

// The reverse of pagesIn: [1, 2, 3, 7] gives "1-3, 7", and every page gives "".
export function formatRange(pages: number[], total: number) {
  if (pages.length === total) return "";
  const parts: [number, number][] = [];
  for (const page of [...pages].sort((a, b) => a - b)) {
    const last = parts[parts.length - 1];
    if (last && page === last[1] + 1) last[1] = page;
    else parts.push([page, page]);
  }
  return parts.map(([from, to]) => (from === to ? `${from}` : `${from}-${to}`)).join(", ");
}

export const rate = (shop: Shop, key: RateKey) => shop.services.find((s) => s.key === key && s.available);

const printingKey = (config: PrintConfig): RateKey =>
  `${config.color}_${config.paper === "A3" ? "a3" : "a4"}`;

// What one printed side costs at a shop with these settings. A5 is priced below A4.
const sidePrice = (shop: Shop, config: PrintConfig) =>
  Math.round((rate(shop, printingKey(config))?.price ?? 0) * (config.paper === "A5" ? 0.7 : 1));

// The page price for each colour and size the student chose.
export function pageRates(shop: Shop, files: DocumentItem[]) {
  const rates = new Map<string, number>();
  for (const { config } of files)
    if (rate(shop, printingKey(config)))
      rates.set(`${optionLabel("color", config.color)} ${config.paper}`, sidePrice(shop, config));
  return [...rates].map(([label, price]) => ({ label, price }));
}

// The usual A4 page prices, for browsing before a file is added.
export const basicRates = (shop: Shop) =>
  [["B&W", "bw_a4"], ["Colour", "colour_a4"]].flatMap(([label, key]) => {
    const service = rate(shop, key as RateKey);
    return service ? [{ label, price: service.price }] : [];
  });

type Choice<T extends string> = [T, string][];

// The options a shop offers for a file. A current choice it does not offer stays listed and marked,
// so the student's settings are never changed for them.
export function shopChoices(shop: Shop, config: PrintConfig) {
  const printable = (color: PrintConfig["color"], paper: PrintConfig["paper"]) => !!rate(shop, printingKey({ ...config, color, paper }));
  const keep = <K extends "paper" | "color" | "stock" | "finishing">(key: K, offered: (value: PrintConfig[K]) => boolean) =>
    (options[key] as readonly (readonly [string, string])[]).flatMap(([id, label]) => {
      const value = id as PrintConfig[K];
      if (offered(value)) return [[value, label]];
      return config[key] === value ? [[value, `${label} (not offered)`]] : [];
    }) as Choice<PrintConfig[K]>;
  const paperSold = printable("bw", config.paper) || printable("colour", config.paper);
  return {
    paper: keep("paper", (paper) => printable("bw", paper) || printable("colour", paper)),
    color: keep("color", (color) => (paperSold ? printable(color, config.paper) : printable(color, "A4") || printable(color, "A3"))),
    stock: keep("stock", (stock) => stock === "standard" || !!rate(shop, "premium")),
    finishing: keep("finishing", (finishing) => finishing === "none" || !!rate(shop, finishing)),
  };
}

// Names the options a shop cannot fulfil, so the student sees what to change.
export function missingOptions(shop: Shop, files: DocumentItem[]) {
  const missing = new Set<string>();
  for (const { config } of files) {
    if (!rate(shop, printingKey(config)))
      missing.add(`${optionLabel("color", config.color)} ${config.paper}`);
    if (config.stock === "premium" && !rate(shop, "premium")) missing.add("Premium paper");
    if (config.finishing !== "none" && !rate(shop, config.finishing))
      missing.add(optionLabel("finishing", config.finishing));
  }
  return [...missing];
}

export const platformFee = (documents: number, rule: FeeRule) =>
  documents === 0 ? 0 : rule.first + (documents - 1) * rule.additional;

export const activeFee = (fees: FeeRule[], now = Date.now()) =>
  [...fees].filter((f) => f.effectiveFrom <= now).sort((a, b) => b.version - a.version)[0] ?? fees[0];

export function quote(shop: Shop, files: DocumentItem[], rule: FeeRule): Quote {
  const lines = files.map((file) => {
    const { config } = file;
    const pages = selectedPages(config.pageRange, file.pages);
    const sheets = Math.ceil(pages / (config.sides === "double" ? 2 : 1));
    const perSide = sidePrice(shop, config);
    const stock = config.stock === "premium" ? (rate(shop, "premium")?.price ?? 0) * sheets : 0;
    const finishing = config.finishing === "none" ? 0 : (rate(shop, config.finishing)?.price ?? 0);
    const amount = (perSide * pages + stock + finishing) * config.copies;
    return { label: `${file.name} (${pages} pages at ${money(perSide)})`, amount };
  });
  const printing = lines.reduce((sum, line) => sum + line.amount, 0);
  const fee = platformFee(files.length, rule);
  return { lines, printing, platformFee: fee, total: printing + fee, feeVersion: rule.version };
}

export const fromPrice = (shop: Shop) => rate(shop, "bw_a4")?.price ?? naira(0);
