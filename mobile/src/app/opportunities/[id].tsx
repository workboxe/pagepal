import * as Clipboard from "expo-clipboard";
import { useLocalSearchParams } from "expo-router";
import { Bookmark, BookmarkCheck, CalendarDays, MapPin, Share2, Sparkles } from "lucide-react-native";
import { Linking, Platform, Share } from "react-native";
import { app } from "@/data/app";
import { date } from "@/data/format";
import { opportunities } from "@/data/seed";
import { useAccount } from "@/data/store";
import type { Opportunity } from "@/data/types";
import { Box, Icon, Press, T } from "@/ui/base";
import { Card, EmptyState, Pill } from "@/ui/kit";
import { Header, Screen } from "@/ui/screen";
import { useToast } from "@/ui/toast";

export default function OpportunityDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, dispatch } = useAccount();
  const toast = useToast();
  const item = opportunities.find((o) => o.id === id);
  if (!item) {
    return (
      <Screen header={<Header title="Opportunity" fallback="/opportunities" />}>
        <Box c="mt-4"><EmptyState icon={Sparkles} title="Listing not found" body="This opportunity is no longer available." /></Box>
      </Screen>
    );
  }
  const saved = state.saved.includes(item.id);

  const share = async (listing: Opportunity) => {
    try {
      if (Platform.OS !== "web") await Share.share({ message: [listing.title, listing.applyUrl].filter(Boolean).join("\n") });
      else if (navigator.share) await navigator.share({ title: listing.title, url: window.location.href });
      else {
        await Clipboard.setStringAsync(window.location.href);
        toast("Link copied");
      }
    } catch {
      // Closing the share sheet is not a problem worth reporting.
    }
  };
  const save = () => {
    dispatch({ type: "toggleSaved", id: item.id });
    toast(saved ? "Removed from saved" : "Saved for later");
  };
  const round = "flex h-9 w-9 items-center justify-center rounded-full border border-border bg-white";

  return (
    <Screen header={
      <Header title={item.category} subtitle={item.sponsored ? "Sponsored" : "Campus listing"} fallback="/opportunities"
        right={
          <Box c="flex items-center gap-1.5">
            <Press accessibilityLabel="Share" c={round} onPress={() => share(item)}><Icon as={Share2} c="h-4 w-4 text-slate-600" /></Press>
            <Press accessibilityLabel="Save" accessibilityState={{ selected: saved }} c={round} onPress={save}>
              <Icon as={saved ? BookmarkCheck : Bookmark} c="h-4 w-4 text-primary" />
            </Press>
          </Box>
        } />
    }>
      <Card c="mt-4 p-4">
        {item.sponsored && <Pill label={`Sponsored · ${item.organiser}`} tone="bg-orange-50" text="text-orange-600" />}
        <T c="mt-2.5 text-[19px] font-extrabold leading-snug">{item.title}</T>
        <T c="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">{item.summary}</T>
        <Box c="mt-3 gap-1.5 border-t border-border/60 pt-3">
          {[{ icon: CalendarDays, text: `Closes ${date(item.deadline)}` }, { icon: MapPin, text: item.location }].map((row) => (
            <Box key={row.text} c="flex items-center gap-1.5">
              <Icon as={row.icon} c="h-3.5 w-3.5 text-slate-400" />
              <T c="text-[11.5px] text-slate-600">{row.text}</T>
            </Box>
          ))}
        </Box>
      </Card>
      <Card>
        <T c="text-[12.5px] font-bold">About this opportunity</T>
        <T c="mt-1.5 text-[12px] leading-relaxed text-slate-600">{item.description}</T>
        <T c="mt-3 text-[11px] text-slate-400">Organised by {item.organiser}</T>
      </Card>
      <Box c="mt-4 gap-2">
        {item.applyUrl ? (
          <Press accessibilityRole="link" c="rounded-2xl bg-primary py-3.5" onPress={() => Linking.openURL(item.applyUrl as string)}>
            <T c="text-center text-[13px] font-bold text-primary-foreground">Apply on {item.organiser}'s site</T>
          </Press>
        ) : (
          <Box c="rounded-2xl border border-dashed border-border bg-white/60 px-4 py-3">
            <T c="text-center text-[11.5px] text-slate-500">Applications are handled by {item.organiser}. Check the organiser's noticeboard for the form.</T>
          </Box>
        )}
        <T c="text-center text-[10px] leading-relaxed text-slate-400">
          {app.name} shows this listing for student discovery. Always confirm details with the organiser.
        </T>
      </Box>
    </Screen>
  );
}
