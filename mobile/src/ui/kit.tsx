// Pieces shared by several screens.
import { router } from "expo-router";
import { ArrowRight, Check, ChevronRight, MapPin, Search, Star, type LucideIcon } from "lucide-react-native";
import { ActivityIndicator, Modal, Pressable, ScrollView, type TextInputProps } from "react-native";
import { money, plural } from "@/data/format";
import { priceFrom } from "@/data/pricing";
import { statuses } from "@/data/status";
import type { OrderStatus, Quote, Shop } from "@/data/types";
import { Box, Icon, Input, Press, T } from "./base";
import { colour } from "./tw";

export function Button({ label, onPress, disabled, busy, icon, trailing, c = "bg-primary", text = "text-primary-foreground", size = "py-3.5", textSize = "text-sm" }: {
  label: string; onPress?: () => void; disabled?: boolean; busy?: boolean; icon?: LucideIcon; trailing?: LucideIcon;
  c?: string; text?: string; size?: string; textSize?: string;
}) {
  return (
    <Press c={`flex items-center justify-center gap-2 rounded-2xl px-4 ${size} ${c}`} disabled={disabled || busy} onPress={onPress}
      style={disabled ? { opacity: 0.4 } : busy ? { opacity: 0.6 } : undefined}>
      {busy ? <ActivityIndicator size="small" color={colour(text.slice(5))} /> : icon && <Icon as={icon} c={`h-4 w-4 ${text}`} />}
      <T c={`${textSize} font-bold ${text}`}>{label}</T>
      {trailing && <Icon as={trailing} c={`h-4 w-4 ${text}`} />}
    </Press>
  );
}

export function EmptyState({ icon, title, body, children }: { icon: LucideIcon; title: string; body: string; children?: React.ReactNode }) {
  return (
    <Box c="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-white/60 px-6 py-10">
      <Box c="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100"><Icon as={icon} c="h-5 w-5 text-slate-400" /></Box>
      <T c="mt-3 text-center text-[14px] font-bold">{title}</T>
      <T c="mt-1 max-w-[16rem] text-center text-[12px] leading-relaxed text-muted-foreground">{body}</T>
      {children && <Box c="mt-4">{children}</Box>}
    </Box>
  );
}

export const Loading = ({ label }: { label: string }) => <T c="py-16 text-center text-xs text-muted-foreground">{label}</T>;

export function SearchField(props: TextInputProps) {
  return (
    <Box c="mt-4 flex items-center gap-2 rounded-2xl border border-border bg-white px-3.5 py-2.5">
      <Icon as={Search} c="h-4 w-4 text-slate-400" />
      <Input c="flex-1 text-[13px]" accessibilityLabel={props.placeholder} autoCorrect={false} {...props} />
    </Box>
  );
}

export function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Press onPress={onPress} accessibilityState={{ selected }}
      c={`shrink-0 rounded-full border px-3 py-1.5 ${selected ? "border-primary bg-primary" : "border-border bg-white"}`}>
      <T c={`text-[11.5px] font-semibold ${selected ? "text-primary-foreground" : "text-slate-600"}`}>{label}</T>
    </Press>
  );
}

// A sideways list that runs to the edges of the screen.
export function Rail({ children, gap = 8, c = "mt-3" }: { children: React.ReactNode; gap?: number; c?: string }) {
  return (
    <Box c={`-mx-5 ${c}`}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 4, gap, alignItems: "stretch" }}>
        {children}
      </ScrollView>
    </Box>
  );
}

export function ChipRail<Key extends string>({ items, value, onChange, c }: {
  items: { key: Key; label: string }[]; value: Key; onChange: (key: Key) => void; c?: string;
}) {
  return (
    <Rail c={c}>
      {items.map((item) => <Chip key={item.key} label={item.label} selected={value === item.key} onPress={() => onChange(item.key)} />)}
    </Rail>
  );
}

export function SectionTitle({ title, subtitle, action, onPress }: { title: string; subtitle?: string; action?: string; onPress?: () => void }) {
  return (
    <Box c="mb-3 flex items-end justify-between gap-3">
      <Box c="flex-1">
        <T c="text-[15px] font-bold">{title}</T>
        {!!subtitle && <T c="mt-0.5 text-xs text-muted-foreground">{subtitle}</T>}
      </Box>
      {action && <TextLink label={action} onPress={onPress!} />}
    </Box>
  );
}

export function TextLink({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Press c="flex shrink-0 items-center gap-1" accessibilityRole="link" onPress={onPress}>
      <T c="text-xs font-semibold text-primary">{label}</T>
      <Icon as={ArrowRight} c="h-3.5 w-3.5 text-primary" />
    </Press>
  );
}

export const Card = ({ c = "mt-3 p-4", children }: { c?: string; children: React.ReactNode }) => (
  <Box c={`rounded-2xl border border-border bg-white ${c}`}>{children}</Box>
);

export function Pill({ label, tone = "bg-slate-100", text = "text-slate-500", c = "px-2 py-0.5", size = "text-[10px]" }: {
  label: string; tone?: string; text?: string; c?: string; size?: string;
}) {
  return (
    <Box c={`self-start rounded-full ${tone} ${c}`}>
      <T c={`${size} font-bold ${text}`}>{label}</T>
    </Box>
  );
}

export const OpenPill = ({ open, c }: { open: boolean; c?: string }) => (
  <Pill label={open ? "Open now" : "Closed"} c={c} tone={open ? "bg-emerald-50" : "bg-slate-100"} text={open ? "text-emerald-700" : "text-slate-500"} />
);

export function StatusPill({ status }: { status: OrderStatus }) {
  const look = statuses[status];
  return (
    <Box c={`flex items-center gap-1.5 self-start rounded-full px-2.5 py-1 ${look.tone}`}>
      <Box c={`h-1.5 w-1.5 rounded-full ${look.dot}`} />
      <T c={`text-[11px] font-semibold ${look.text}`}>{look.label}</T>
    </Box>
  );
}

export function Rating({ value }: { value: number }) {
  return (
    <Box c="flex shrink-0 items-center gap-0.5">
      <Icon as={Star} c="h-3 w-3 text-amber-400 fill-amber-400" />
      <T c="text-[11px] font-semibold text-slate-600">{value.toFixed(1)}</T>
    </Box>
  );
}

export function ShopCard({ shop, open }: { shop: Shop; open: boolean }) {
  return (
    <Press c="flex gap-3 rounded-2xl border border-border/80 bg-white p-3" onPress={() => router.push(`/shops/${shop.id}`)}>
      <Box c="flex h-[62px] w-[62px] shrink-0 items-center justify-center rounded-xl bg-primary/10">
        <T c="text-sm font-extrabold text-primary">{shop.name.slice(0, 2).toUpperCase()}</T>
      </Box>
      <Box c="min-w-0 flex-1">
        <Box c="flex items-start justify-between gap-2">
          <T c="truncate text-[13.5px] font-bold">{shop.name}</T>
          <Rating value={shop.rating} />
        </Box>
        <Box c="mt-0.5 flex items-center gap-1">
          <Icon as={MapPin} c="h-3 w-3 text-muted-foreground" />
          <T c="truncate text-[11.5px] text-muted-foreground">{shop.location}</T>
          <T c="text-[11.5px] text-slate-300">•</T>
          <T c="shrink-0 text-[11.5px] text-muted-foreground" style={{ flexShrink: 0 }}>{shop.distance} km</T>
        </Box>
        <Box c="mt-1.5 flex items-center justify-between gap-2">
          <Box c="flex items-center gap-1.5">
            <OpenPill open={open} />
            <T c="text-[11px] font-medium text-slate-500">from {money(priceFrom(shop))}/page</T>
          </Box>
          <Icon as={ChevronRight} c="h-4 w-4 text-slate-300" />
        </Box>
      </Box>
    </Press>
  );
}

export function Toggle({ value, onChange, label }: { value: boolean; onChange: (next: boolean) => void; label: string }) {
  return (
    <Press accessibilityRole="switch" accessibilityLabel={label} accessibilityState={{ checked: value }} onPress={() => onChange(!value)}
      c={`relative h-6 w-11 shrink-0 rounded-full ${value ? "bg-primary" : "bg-slate-200"}`}>
      <Box c="absolute top-0.5 h-5 w-5 rounded-full bg-white shadow" style={{ left: value ? 22 : 2 }} />
    </Press>
  );
}

export function MenuRow({ icon, label, hint, to, last }: { icon?: LucideIcon; label: string; hint?: string; to: string; last?: boolean }) {
  return (
    <Press accessibilityRole="link" onPress={() => router.push(to)}
      c={`flex items-center gap-3 px-4 py-3.5 ${last ? "" : "border-b border-border/60"}`}>
      {icon && <Box c="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100"><Icon as={icon} c="h-4 w-4 text-slate-500" /></Box>}
      <Box c="flex-1">
        <T c="text-[12.5px] font-medium text-slate-700">{label}</T>
        {!!hint && <T c="text-[10.5px] text-slate-400">{hint}</T>}
      </Box>
      <Icon as={ChevronRight} c="h-4 w-4 text-slate-300" />
    </Press>
  );
}

export function Steps({ current }: { current: number }) {
  return (
    <Box c="mt-4 flex items-center gap-1.5">
      {["Document", "Shop", "Configure", "Pay"].map((label, i) => (
        <Box key={label} c="flex flex-1 flex-col gap-1.5">
          <Box c={`h-1 rounded-full ${i <= current ? "bg-primary" : "bg-slate-200"}`} />
          <Box c="flex items-center gap-1">
            {i < current && <Icon as={Check} c="h-2.5 w-2.5 text-slate-500" />}
            <T c={`text-[10px] font-semibold ${i === current ? "text-primary" : i < current ? "text-slate-500" : "text-slate-400"}`}>{label}</T>
          </Box>
        </Box>
      ))}
    </Box>
  );
}

export function Line({ label, value, c = "text-[11.5px]", strong }: { label: string; value: string; c?: string; strong?: boolean }) {
  return (
    <Box c="flex items-center justify-between gap-3">
      <T c={`${c} ${strong ? "font-bold" : "text-slate-500"}`}>{label}</T>
      <T c={`${c} ${strong ? "font-extrabold" : "font-semibold"}`}>{value}</T>
    </Box>
  );
}

export function PriceBreakdown({ quote, compact }: { quote: Quote; compact?: boolean }) {
  return (
    <Box c={compact ? "gap-2" : "gap-2.5"}>
      {quote.items.map((item) => (
        <Box key={item.key} c="flex items-start justify-between gap-3">
          <Box c="min-w-0 flex-1">
            <T c="text-[12.5px] font-medium text-slate-700">{item.label}</T>
            <T c="text-[10.5px] text-slate-400">{item.detail}</T>
          </Box>
          <T c="shrink-0 text-[12.5px] font-semibold">{money(item.amount)}</T>
        </Box>
      ))}
      <Box c="border-t border-dashed border-border pt-2.5"><Line label="Subtotal" value={money(quote.subtotal)} c="text-[12px]" /></Box>
      <Line label={quote.uploads ? `Platform fee (${plural(quote.uploads, "document")})` : "Platform fee"} value={money(quote.fee)} c="text-[12px]" />
      <Box c="flex items-center justify-between border-t border-border pt-2.5">
        <T c="text-[13px] font-bold">Total</T>
        <T c="text-[15px] font-extrabold">{money(quote.total)}</T>
      </Box>
    </Box>
  );
}

export function Dialog({ open, onClose, children }: { open: boolean; onClose: () => void; children: React.ReactNode }) {
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable accessibilityLabel="Close" onPress={onClose}
        style={{ flex: 1, justifyContent: "center", alignItems: "center", padding: 20, backgroundColor: "rgba(2,6,23,0.6)" }}>
        <Pressable accessible={false} style={{ width: "100%", maxWidth: 400 }}>
          <Box c="w-full rounded-3xl bg-white p-6">{children}</Box>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
