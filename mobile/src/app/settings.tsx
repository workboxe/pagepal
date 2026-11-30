import { Alert } from "react-native";
import { brand } from "@shared/data";
import { Button, Card, Chips, Screen, Section, Toggle, Txt } from "@/components/ui";
import { useStore } from "@/store";
import { useTheme } from "@/theme";

export default function Settings() {
  const { state, dispatch } = useStore();
  const { appearance, setAppearance } = useTheme();
  const prefs = state.preferences;
  const set = (patch: Partial<typeof prefs>) => dispatch({ type: "preference", patch });
  return (
    <Screen back title="Settings">
      <Chips label="Appearance" value={appearance} onChange={setAppearance} options={[["system", "Device"], ["light", "Light"], ["dark", "Dark"]]} />
      <Section title="Notifications">
        <Card style={{ gap: 20 }}>
          <Toggle label="Order updates" value={prefs.pushOrders} onChange={(pushOrders) => set({ pushOrders })} />
          <Toggle label="Pickup reminders" value={prefs.pushReminders} onChange={(pushReminders) => set({ pushReminders })} />
          <Toggle label="Email receipts" value={prefs.emailReceipts} onChange={(emailReceipts) => set({ emailReceipts })} />
          <Toggle label="Sponsored opportunities" hint="Scholarships, internships and events" value={prefs.sponsored} onChange={(sponsored) => set({ sponsored })} />
        </Card>
      </Section>
      <Section title="Demo">
        <Card style={{ gap: 20 }}>
          <Toggle label="Shop responds by itself" hint="New orders move along on their own. Turn off to try timeouts and rejections." value={prefs.autoShop} onChange={(autoShop) => set({ autoShop })} />
          <Button label="Reset demo data" variant="danger" onPress={() => Alert.alert("Reset demo data", "Your orders on this phone are replaced with the samples and you are signed out.", [
            { text: "Keep" }, { text: "Reset", style: "destructive", onPress: () => dispatch({ type: "reset" }) },
          ])} />
        </Card>
      </Section>
      <Txt size={13} muted center>{brand.name} {brand.version}</Txt>
    </Screen>
  );
}
