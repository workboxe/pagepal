import { router } from "expo-router";
import { Bell, FileText, LifeBuoy, LogOut, Pencil, ShieldCheck, Store, Wallet } from "lucide-react-native";
import { useState } from "react";
import { app } from "@/data/app";
import { initials } from "@/data/format";
import { shops } from "@/data/seed";
import { useAccount } from "@/data/store";
import { Box, Icon, Input, Press, T } from "@/ui/base";
import { Button, Card, MenuRow } from "@/ui/kit";
import { Header, Screen } from "@/ui/screen";

const fields = [
  { key: "fullName", label: "Full name", placeholder: "" },
  { key: "campus", label: "Campus", placeholder: "e.g. University of Lagos" },
  { key: "phone", label: "Phone", placeholder: "080…" },
] as const;

export default function Profile() {
  const { user, dispatch } = useAccount();
  const [form, setForm] = useState<{ fullName: string; campus: string; phone: string }>();
  if (!user) return null;
  const runsShop = user.role === "admin" || shops.some((s) => s.ownerEmail === user.email);

  const edit = () => setForm(form ? undefined : { fullName: user.fullName, campus: user.campus, phone: user.phone });
  const save = () => {
    if (!form) return;
    dispatch({ type: "updateUser", changes: { fullName: form.fullName.trim(), campus: form.campus.trim(), phone: form.phone.trim() } });
    setForm(undefined);
  };
  const rows = [
    { to: "/documents", icon: FileText, label: "My documents" },
    { to: "/wallet", icon: Wallet, label: "Wallet and transactions" },
    { to: "/notifications", icon: Bell, label: "Notifications" },
    { to: "/settings", icon: ShieldCheck, label: "Settings and security" },
    ...(runsShop ? [{ to: "/shop-console", icon: Store, label: "Shop console" }] : []),
    { to: "/support", icon: LifeBuoy, label: "Help and support" },
    { to: "/legal", icon: ShieldCheck, label: "Terms and privacy" },
  ];

  return (
    <Screen header={
      <Header title="Profile" right={
        <Press c="flex items-center gap-1 rounded-xl border border-border px-2.5 py-1.5" onPress={edit}>
          <Icon as={Pencil} c="h-3 w-3 text-slate-600" />
          <T c="text-[10.5px] font-semibold text-slate-600">{form ? "Cancel" : "Edit"}</T>
        </Press>
      } />
    }>
      <Box c="mt-4 items-center rounded-2xl border border-border bg-white px-5 py-6">
        <Box c="flex h-16 w-16 items-center justify-center rounded-full bg-primary">
          <T c="text-[19px] font-extrabold text-primary-foreground">{initials(user.fullName || user.email)}</T>
        </Box>
        <T c="mt-3 text-center text-[17px] font-extrabold">{user.fullName || `${app.name} student`}</T>
        <T c="mt-0.5 text-[11.5px] text-muted-foreground">{user.email}</T>
        {!!user.campus && <Box c="mt-2 rounded-full bg-slate-100 px-2.5 py-1"><T c="text-[10px] font-semibold text-slate-600">{user.campus}</T></Box>}
      </Box>
      {form && (
        <Card c="mt-3 gap-2.5 p-4">
          {fields.map((field) => (
            <Box key={field.key}>
              <T c="text-[10.5px] font-semibold uppercase tracking-wide text-slate-400">{field.label}</T>
              <Input c="mt-1 w-full rounded-xl border border-border bg-slate-50 px-3 py-2.5 text-[12.5px]" accessibilityLabel={field.label}
                placeholder={field.placeholder} keyboardType={field.key === "phone" ? "phone-pad" : "default"}
                value={form[field.key]} onChangeText={(text) => setForm({ ...form, [field.key]: text })} />
            </Box>
          ))}
          <Button label="Save changes" onPress={save} size="py-3" textSize="text-[12.5px]" />
        </Card>
      )}
      <Card c="mt-4 overflow-hidden">
        {rows.map((row, i) => <MenuRow key={row.to} {...row} last={i === rows.length - 1} />)}
      </Card>
      <Box c="mt-3">
        <Button icon={LogOut} label="Log out" c="border border-border bg-white" text="text-rose-600" size="py-3" textSize="text-[12.5px]"
          onPress={() => { dispatch({ type: "signOut" }); router.replace("/login"); }} />
      </Box>
      <T c="mt-4 text-center text-[10px] text-slate-400">{app.name} · {app.tagline}</T>
    </Screen>
  );
}
