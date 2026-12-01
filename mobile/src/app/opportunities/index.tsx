import { router } from "expo-router";
import { ArrowRight, Sparkles } from "lucide-react-native";
import { useState } from "react";
import { date } from "@/data/format";
import { categories, opportunities } from "@/data/seed";
import { Box, Icon, Press, T } from "@/ui/base";
import { ChipRail, EmptyState, Pill } from "@/ui/kit";
import { Header, Screen } from "@/ui/screen";

const filters = categories.map((name) => ({ key: name, label: name }));

export default function Opportunities() {
  const [category, setCategory] = useState("All");
  const shown = opportunities.filter((item) => category === "All" || item.category === category);
  return (
    <Screen header={<Header title="Opportunities" subtitle="Scholarships, internships and campus events" />}>
      <ChipRail c="mt-4" items={filters} value={category} onChange={setCategory} />
      <Box c="mt-4 gap-3">
        {shown.length === 0 && <EmptyState icon={Sparkles} title="Nothing here yet" body="Try another category." />}
        {shown.map((item) => (
          <Press key={item.id} c="rounded-2xl border border-border/80 bg-white p-4" onPress={() => router.push(`/opportunities/${item.id}`)}>
            <Box c="flex items-center justify-between">
              <Pill label={item.category.toUpperCase()} />
              {item.sponsored && <Pill label="Sponsored" tone="bg-orange-50" text="text-orange-600" />}
            </Box>
            <T c="mt-2.5 text-[14px] font-bold leading-snug">{item.title}</T>
            <T c="mt-1 line-clamp-2 text-[11.5px] leading-relaxed text-muted-foreground">{item.summary}</T>
            <Box c="mt-3 flex items-center justify-between border-t border-border/60 pt-2.5">
              <T c="text-[10.5px] text-slate-500">{item.organiser}</T>
              <Box c="flex items-center gap-1">
                <T c="text-[10.5px] font-semibold text-primary">Closes {date(item.deadline)}</T>
                <Icon as={ArrowRight} c="h-3 w-3 text-primary" />
              </Box>
            </Box>
          </Press>
        ))}
      </Box>
      <T c="mt-3 text-center text-[10px] text-slate-400">Sponsored listings are paid placements by student-focused organisations.</T>
    </Screen>
  );
}
