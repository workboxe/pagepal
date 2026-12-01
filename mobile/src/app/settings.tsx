import { ShieldCheck } from "lucide-react-native";
import { app } from "@/data/app";
import { useAccount } from "@/data/store";
import { Box, T } from "@/ui/base";
import { Card, MenuRow, Toggle } from "@/ui/kit";
import { Header, Screen } from "@/ui/screen";
import { useToast } from "@/ui/toast";

const preferences = [
  { key: "notifyOrders", label: "Order updates", hint: "Acceptance, printing, ready for pickup, refunds" },
  { key: "notifyPromos", label: "Student opportunities", hint: "Scholarships, internships and sponsored offers" },
] as const;

const Group = ({ children }: { children: string }) => <T c="mb-2 text-[12px] font-bold uppercase tracking-wide text-slate-400">{children}</T>;

export default function Settings() {
  const { user, dispatch } = useAccount();
  const toast = useToast();
  if (!user) return null;

  return (
    <Screen header={<Header title="Settings" subtitle="Notifications, security and privacy" fallback="/profile" />}>
      <Box c="mt-4">
        <Group>Notifications</Group>
        <Card c="overflow-hidden">
          {preferences.map((item, i) => (
            <Box key={item.key} c={`flex items-center justify-between gap-3 px-4 py-3.5 ${i ? "border-t border-border/60" : ""}`}>
              <Box c="flex-1">
                <T c="text-[12.5px] font-medium text-slate-700">{item.label}</T>
                <T c="mt-0.5 text-[10.5px] text-slate-400">{item.hint}</T>
              </Box>
              <Toggle label={item.label} value={user[item.key]}
                onChange={(value) => { dispatch({ type: "updateUser", changes: { [item.key]: value } }); toast("Preferences saved"); }} />
            </Box>
          ))}
        </Card>
      </Box>
      <Box c="mt-5">
        <Group>Security</Group>
        <Card c="overflow-hidden">
          <MenuRow to="/mfa" icon={ShieldCheck} label="Two-factor authentication" hint="Add a second step when signing in" />
          <MenuRow to="/legal" label="Privacy and data" last />
        </Card>
      </Box>
      <Card c="mt-5 p-4">
        <T c="text-[12.5px] font-bold">Account</T>
        <T c="mt-1 text-[11.5px] text-slate-500">{user.email}</T>
        <T c="mt-1 text-[10.5px] leading-relaxed text-slate-400">
          Documents are stored privately. Only you and the shop printing your order can open a file.
        </T>
      </Card>
      <T c="mt-4 text-center text-[10px] text-slate-400">{app.name} version {app.version} · Prototype</T>
    </Screen>
  );
}
