"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { brand, school } from "@shared/data";
import { useAdmin } from "@/components/admin";
import { AppearanceCard } from "@/components/appearance";
import { useStore } from "@/components/providers";
import { Card, Confirm, Field, PageHeader, Rows, Switch } from "@/components/ui";

export default function Settings() {
  const { state, dispatch, toast } = useStore();
  const { admin, actor, role } = useAdmin();
  const router = useRouter();
  const [config, setConfig] = useState(state.config);
  const [resetting, setResetting] = useState(false);
  const canEdit = admin.role === "super" || admin.role === "operations";
  const number = (key: "maxUploadMb" | "acceptSeconds" | "reminderSeconds" | "retentionDays", label: string) => (
    <Field label={label}>
      <input required type="number" min={1} className="input" value={config[key] || ""} onChange={(e) => setConfig({ ...config, [key]: Number(e.target.value) })} />
    </Field>
  );
  return (
    <>
      <PageHeader title="Settings" />
      <div className="max-w-2xl space-y-4">
        <Card title="Account"><Rows items={[["Name", admin.name], ["Email", admin.email], ["Role", role]]} /></Card>
        <AppearanceCard />
        {canEdit && (
          <form onSubmit={(e) => { e.preventDefault(); dispatch({ type: "saveConfig", config, actor }); toast("Configuration saved"); }}>
            <Card title="Platform">
              <div className="space-y-4">
                <Switch label="Maintenance mode" hint="Pause new student orders" checked={config.maintenance} onChange={(maintenance) => setConfig({ ...config, maintenance })} />
                <Switch label="Announcement banner" checked={config.bannerEnabled} onChange={(bannerEnabled) => setConfig({ ...config, bannerEnabled })} />
                <Field label="Banner text"><input className="input" required={config.bannerEnabled} value={config.bannerText} onChange={(e) => setConfig({ ...config, bannerText: e.target.value })} /></Field>
                <Switch label="Require app update" hint="Older app versions must update" checked={config.forceUpdate} onChange={(forceUpdate) => setConfig({ ...config, forceUpdate })} />
                <Field label="Minimum app version"><input required className="input" value={config.minVersion} onChange={(e) => setConfig({ ...config, minVersion: e.target.value })} /></Field>
                <div className="grid gap-3 sm:grid-cols-2">
                  {number("acceptSeconds", "Seconds to accept an order")}
                  {number("reminderSeconds", "Reminder after seconds")}
                  {number("maxUploadMb", "Largest upload in MB")}
                  {number("retentionDays", "Keep documents for days")}
                </div>
                <button className="btn btn-primary px-8">Save</button>
              </div>
            </Card>
          </form>
        )}
        <Card title="About"><Rows items={[["Product", brand.name], ["School", school.name], ["Support", brand.supportEmail], ["Currency", brand.currency], ["Time zone", brand.timezone]]} /></Card>
        <Card title="Demo data">
          <div className="flex flex-wrap gap-3">
            <button className="btn btn-error btn-outline" onClick={() => setResetting(true)}>Reset demo data</button>
            <button className="btn" onClick={() => { dispatch({ type: "signOut" }); router.push("/login?u=0"); }}>Sign out</button>
          </div>
        </Card>
      </div>
      <Confirm open={resetting} title="Reset demo data" body="All changes in this browser will be replaced with the samples." action="Reset" danger
        onClose={() => setResetting(false)} onConfirm={() => dispatch({ type: "reset" })} />
    </>
  );
}
