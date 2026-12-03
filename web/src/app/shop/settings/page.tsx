"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { staffRole } from "@shared/labels";
import { cutoffTime } from "@shared/orders";
import { AppearanceCard } from "@/components/appearance";
import { useStore } from "@/components/providers";
import { useShop } from "@/components/shop";
import { Card, Confirm, Field, PageHeader, Rows, Switch } from "@/components/ui";

export default function Settings() {
  const { state, dispatch, toast } = useStore();
  const { shop, member } = useShop();
  const router = useRouter();
  const [resetting, setResetting] = useState(false);
  const prefs = state.preferences;
  const set = (patch: Partial<typeof prefs>) => dispatch({ type: "preference", patch });
  return (
    <>
      <PageHeader title="Settings" />
      <div className="max-w-2xl space-y-4">
        <Card title="Account"><Rows items={[["Name", member.name], ["Email", member.email], ["Role", staffRole[member.role].text], ["Shop", shop.name]]} /></Card>
        <AppearanceCard />
        <Card title="Notifications">
          <Switch label="Order alerts" hint="New orders and cancellations" checked={prefs.pushOrders} onChange={(v) => set({ pushOrders: v })} />
          <Switch label="Acceptance reminders" hint="A nudge before an order times out" checked={prefs.pushReminders} onChange={(v) => set({ pushReminders: v })} />
          <Switch label="Email summaries" checked={prefs.emailReceipts} onChange={(v) => set({ emailReceipts: v })} />
        </Card>
        <Card title="Order rules">
          <Rows items={[["Acceptance cutoff", `${cutoffTime} each day`], ["Response window", `${shop.acceptanceMins ?? state.config.acceptanceWindowMins ?? 30} minutes`], ["Usual turnaround", `${shop.turnaroundMin} minutes`]]} />
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Response window in minutes">
              <input type="number" min={5} className="input" value={shop.acceptanceMins ?? 30}
                onChange={(e) => dispatch({ type: "updateShop", shopId: shop.id, patch: { acceptanceMins: Number(e.target.value) } })} />
            </Field>
            <Field label="Minimum charge">
              <input type="number" min={0} className="input" value={(shop.minimumCharge ?? 0) / 100}
                onChange={(e) => dispatch({ type: "updateShop", shopId: shop.id, patch: { minimumCharge: Math.round(Number(e.target.value) * 100) } })} />
            </Field>
          </div>
          <Switch label="Enforce the acceptance window" hint="Block accepting orders outside the window" checked={!!shop.enforceWindow}
            onChange={(v) => dispatch({ type: "updateShop", shopId: shop.id, patch: { enforceWindow: v } })} />
        </Card>
        <Card title="Demo data">
          <p className="mb-4 text-sm text-muted">Everything you do is saved in this browser. Reset to start again.</p>
          <div className="flex flex-wrap gap-3">
            <button className="btn btn-error btn-outline" onClick={() => setResetting(true)}>Reset demo data</button>
            <button className="btn" onClick={() => { dispatch({ type: "signOut" }); router.push("/login?u=1"); }}>Sign out</button>
          </div>
        </Card>
      </div>
      <Confirm open={resetting} title="Reset demo data" body="Your orders and changes in this browser will be replaced with the samples." action="Reset" danger
        onClose={() => setResetting(false)} onConfirm={() => { dispatch({ type: "reset" }); toast("Demo data reset"); }} />
    </>
  );
}
