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

// "1-3, 7" gives 4. An empty range means every page.
export function selectedPages(range: string, total: number) {
  if (!range.trim()) return total;
  const picked = new Set<number>();
  for (const part of range.split(",")) {
    const match = part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    if (!match) return 0;
    const from = Number(match[1]);
    const to = Number(match[2] ?? match[1]);
    if (from < 1 || to > total || from > to) return 0;
    for (let page = from; page <= to; page++) picked.add(page);
  }
  return picked.size;
}

export const rate = (shop: Shop, key: RateKey) => shop.services.find((s) => s.key === key && s.available);

const printingKey = (config: PrintConfig): RateKey =>
  `${config.color}_${config.paper === "A3" ? "a3" : "a4"}`;

// Names the options a shop cannot fulfil, so the student sees why it is unavailable.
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
    const sizeFactor = config.paper === "A5" ? 0.7 : 1;
    const perSide = Math.round((rate(shop, printingKey(config))?.price ?? 0) * sizeFactor);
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
