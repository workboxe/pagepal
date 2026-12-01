import { Redirect, router } from "expo-router";
import {
  ArrowRight, Bell, BookOpen, Clock, Copy, Ellipsis, FileText, Layers, MapPin, Printer, ScanLine, Sparkles, Upload,
} from "lucide-react-native";
import { app } from "@/data/app";
import { initials } from "@/data/format";
import { opportunities, shops } from "@/data/seed";
import { active, progress, statuses } from "@/data/status";
import { useAccount } from "@/data/store";
import type { Opportunity, Order } from "@/data/types";
import { Box, Icon, Press, T } from "@/ui/base";
import { Rail, SectionTitle, ShopCard, StatusPill, TextLink } from "@/ui/kit";
import { Screen } from "@/ui/screen";

const services = [
  { key: "print", label: "Document printing", icon: Printer, tone: "bg-blue-50", ink: "text-blue-600", filter: "print_bw" },
  { key: "photocopy", label: "Photocopy", icon: Copy, tone: "bg-orange-50", ink: "text-orange-600", filter: "photocopy" },
  { key: "scan", label: "Scanning", icon: ScanLine, tone: "bg-teal-50", ink: "text-teal-600", filter: "all" },
  { key: "binding", label: "Binding", icon: BookOpen, tone: "bg-violet-50", ink: "text-violet-600", filter: "binding_spiral" },
  { key: "lamination", label: "Lamination", icon: Layers, tone: "bg-amber-50", ink: "text-amber-600", filter: "lamination" },
  { key: "all", label: "More", icon: Ellipsis, tone: "bg-slate-100", ink: "text-slate-500", filter: "all" },
];

const featured = opportunities.slice().reverse().slice(0, 5);

function Hero() {
  return (
    <Box c="relative overflow-hidden rounded-[26px] bg-primary p-5 shadow-[0px_18px_40px_-24px_rgba(37,99,235,0.9)]">
      <Box c="absolute h-52 w-52 rounded-full border border-white/15" style={{ right: -64, top: -80 }} pointerEvents="none" />
      <Box c="absolute h-32 w-32 rounded-full border border-white/10" style={{ right: -24, top: -40 }} pointerEvents="none" />
      <T c="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/70">Prepare</T>
      <T c="mt-2 max-w-[15rem] text-[21px] font-extrabold leading-snug text-white">Print without the queue</T>
      <T c="mt-1.5 max-w-[17rem] text-[13px] leading-relaxed text-white/75">Scan a handout, pick a verified shop near you, and pay in seconds.</T>
      <Box c="mt-5 flex items-center gap-2.5">
        <Press c="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-white px-4 py-3" onPress={() => router.push("/scan")}>
          <Icon as={ScanLine} c="h-[18px] w-[18px] text-primary" />
          <T c="text-sm font-bold text-primary">Scan document</T>
        </Press>
        <Press c="flex items-center justify-center gap-2 rounded-2xl border border-white/25 bg-white/12 px-4 py-3" onPress={() => router.push("/documents")}>
          <Icon as={Upload} c="h-[18px] w-[18px] text-white" />
          <T c="text-sm font-semibold text-white">Upload</T>
        </Press>
      </Box>
    </Box>
  );
}

function ActiveOrder({ order }: { order: Order }) {
  const look = statuses[order.status];
  const step = progress.findIndex((p) => p.key === order.status);
  const width = Math.max(8, ((step + 1) / progress.length) * 100);
  return (
    <Box c="rounded-2xl border border-border/80 bg-white p-4">
      <Box c="flex items-center justify-between">
        <StatusPill status={order.status} />
        <T c="text-[11px] font-medium text-slate-400">{order.reference}</T>
      </Box>
      <Box c="mt-3 flex items-center gap-1.5">
        <Icon as={MapPin} c="h-3.5 w-3.5 text-slate-400" />
        <T c="text-[13px] font-bold">{order.shopName}</T>
      </Box>
      <Box c="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100">
        <Box c="h-1.5 rounded-full bg-primary" style={{ width: `${width}%` }} />
      </Box>
      <Box c="mt-2 flex items-center justify-between gap-2">
        <T c="text-[11px] text-muted-foreground">{look.hint}</T>
        {order.status === "ready" && (
          <Box c="flex items-center gap-1">
            <Icon as={Clock} c="h-3 w-3 text-slate-600" />
            <T c="text-[11px] font-medium text-slate-600">Ready now</T>
          </Box>
        )}
      </Box>
      <Press c="mt-3.5 flex items-center justify-center gap-1.5 rounded-xl border border-border bg-slate-50 py-2.5" onPress={() => router.push(`/orders/${order.id}`)}>
        <T c="text-[12.5px] font-semibold text-slate-700">View order</T>
        <Icon as={ArrowRight} c="h-3.5 w-3.5 text-slate-700" />
      </Press>
    </Box>
  );
}

function Listing({ item }: { item: Opportunity }) {
  return (
    <Press c="flex w-[248px] shrink-0 flex-col rounded-2xl border border-border/80 bg-white p-3.5" onPress={() => router.push(`/opportunities/${item.id}`)}>
      <Box c="flex items-center justify-between">
        <Box c="rounded-full bg-slate-100 px-2 py-0.5"><T c="text-[10px] font-bold uppercase tracking-wide text-slate-500">{item.category}</T></Box>
        {item.sponsored && <Box c="rounded-full bg-orange-50 px-2 py-0.5"><T c="text-[10px] font-bold text-orange-600">Sponsored</T></Box>}
      </Box>
      <T c="mt-2.5 line-clamp-2 text-[13.5px] font-bold leading-snug">{item.title}</T>
      <T c="mt-1 line-clamp-2 text-[11.5px] leading-relaxed text-muted-foreground">{item.summary}</T>
      <Box c="mt-3 flex items-center gap-1">
        <T c="text-[11px] font-semibold text-primary">{item.organiser}</T>
        <Icon as={ArrowRight} c="h-3 w-3 text-primary" />
      </Box>
    </Press>
  );
}

export default function Home() {
  const { user, orders, notices } = useAccount();
  if (!user) return null;
  if (!user.onboarded) return <Redirect href="/onboarding" />;
  const current = orders.find((o) => active.includes(o.status));
  const unread = notices.filter((n) => !n.read).length;
  const name = user.fullName || "there";

  return (
    <Screen>
      <Box c="gap-6 pt-6">
        <Box c="flex items-start justify-between gap-4">
          <Box c="min-w-0 flex-1">
            <T c="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">{app.name}</T>
            <T c="mt-1 truncate text-[22px] font-extrabold leading-tight">Hi, {name.split(" ")[0]}</T>
            <T c="mt-0.5 text-[13px] text-muted-foreground">What are we printing today?</T>
          </Box>
          <Box c="flex shrink-0 items-center gap-2">
            <Press accessibilityLabel="Notifications" c="relative flex h-10 w-10 items-center justify-center rounded-full border border-border bg-white"
              onPress={() => router.push("/notifications")}>
              <Icon as={Bell} c="h-[18px] w-[18px] text-slate-600" />
              {unread > 0 && (
                <Box c="absolute flex h-4 min-w-[16px] items-center justify-center rounded-full border border-white bg-orange-500 px-1" style={{ right: 6, top: 6 }}>
                  <T c="text-[9px] font-bold text-white">{unread > 9 ? "9+" : unread}</T>
                </Box>
              )}
            </Press>
            <Press accessibilityLabel="Your profile" c="flex h-10 w-10 items-center justify-center rounded-full bg-primary" onPress={() => router.navigate("/profile")}>
              <T c="text-[13px] font-bold text-primary-foreground">{initials(name)}</T>
            </Press>
          </Box>
        </Box>

        <Hero />

        <Box>
          <SectionTitle title="Active order" action="All orders" onPress={() => router.navigate("/orders")} />
          {current ? <ActiveOrder order={current} /> : (
            <Box c="flex items-center gap-3 rounded-2xl border border-dashed border-border bg-white/60 p-4">
              <Box c="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100"><Icon as={FileText} c="h-[18px] w-[18px] text-slate-400" /></Box>
              <Box c="min-w-0 flex-1">
                <T c="text-[13px] font-semibold">No active order</T>
                <T c="text-[11.5px] text-muted-foreground">Scan or upload a document to start printing.</T>
              </Box>
            </Box>
          )}
        </Box>

        <Box>
          <SectionTitle title="Print services" subtitle="What do you need done?" />
          <Rail gap={10} c="">
            {services.map((service) => (
              <Press key={service.key} c="flex w-[84px] shrink-0 flex-col items-center gap-2 rounded-2xl border border-border/80 bg-white px-2 py-3"
                onPress={() => router.push(`/shops?service=${service.filter}`)}>
                <Box c={`flex h-10 w-10 items-center justify-center rounded-xl ${service.tone}`}>
                  <Icon as={service.icon} c={`h-[18px] w-[18px] ${service.ink}`} />
                </Box>
                <T c="text-center text-[11px] font-semibold leading-tight text-slate-600">{service.label}</T>
              </Press>
            ))}
          </Rail>
        </Box>

        <Box>
          <SectionTitle title="Print shops near you" subtitle="Verified campus partners" action="See all" onPress={() => router.push("/shops")} />
          <Box c="gap-2.5">
            {shops.slice(0, 4).map((shop) => <ShopCard key={shop.id} shop={shop} open={shop.accepting} />)}
          </Box>
        </Box>

        <Box>
          <Box c="mb-3 flex items-end justify-between">
            <Box c="flex items-center gap-1.5">
              <Icon as={Sparkles} c="h-4 w-4 text-orange-500" />
              <T c="text-[15px] font-bold">For students</T>
            </Box>
            <TextLink label="Explore" onPress={() => router.push("/opportunities")} />
          </Box>
          <Rail gap={12} c="">
            {featured.map((item) => <Listing key={item.id} item={item} />)}
          </Rail>
        </Box>

        <T c="pt-1 text-center text-[10.5px] text-slate-400">{app.tagline}</T>
      </Box>
    </Screen>
  );
}
