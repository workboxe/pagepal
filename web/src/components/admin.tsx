"use client";

import { money } from "@shared/format";
import { adminRole, orderStatus, paymentStatus, verification } from "@shared/labels";
import { studentById } from "@shared/store";
import type { Order, Shop, Verification } from "@shared/types";
import { createContext, useContext, useState } from "react";
import { useStore } from "./providers";
import { Field, Modal, Status, type Column } from "./ui";

export const accountLabel = {
  active: { text: "Active", tone: "success" },
  inactive: { text: "Inactive", tone: "neutral" },
  suspended: { text: "Suspended", tone: "danger" },
} as const;

// The campus the console is looking at. "all" shows everything.
const Scope = createContext<{ campus: string; setCampus: (campus: string) => void }>({ campus: "all", setCampus: () => {} });
export const ScopeProvider = Scope.Provider;
export const useScope = () => useContext(Scope);

export function useAdmin() {
  const { state } = useStore();
  const admin = state.admins.find((a) => a.id === state.session?.userId)!;
  return { admin, actor: admin.name, role: adminRole[admin.role] };
}

export function useAdminOrderColumns(): Column<Order>[] {
  const { state } = useStore();
  return [
    { head: "Order", cell: (o) => <span className="font-semibold">{o.code}</span> },
    { head: "Student", cell: (o) => studentById(state, o.studentId)?.name },
    { head: "Shop", cell: (o) => state.shops.find((s) => s.id === o.shopId)?.name },
    { head: "Campus", cell: (o) => state.shops.find((s) => s.id === o.shopId)?.campus ?? "Not set" },
    { head: "Status", cell: (o) => <Status label={orderStatus[o.status]} /> },
    { head: "Payment", cell: (o) => <Status label={paymentStatus[o.payment]} /> },
    { head: "Total", cell: (o) => money(o.quote.total), align: "right" },
  ];
}

export function useShopColumns(): Column<Shop>[] {
  const { state } = useStore();
  return [
    { head: "Shop", cell: (s) => <><p className="font-semibold">{s.name}</p><p className="text-sm text-muted">{s.location}</p></> },
    { head: "Owner", cell: (s) => s.ownerName },
    { head: "Campus", cell: (s) => s.campus ?? "Not set" },
    { head: "Verification", cell: (s) => <Status label={verification[s.verification]} /> },
    { head: "Account", cell: (s) => <Status label={accountLabel[s.account ?? "active"]} /> },
    { head: "Orders", cell: (s) => state.orders.filter((o) => o.shopId === s.id).length, align: "right" },
  ];
}

// Each step an admin can take from the current verification state.
const steps: Record<Verification, { to: Verification; label: string; style: string; needsReason?: boolean }[]> = {
  pending: [{ to: "under_review", label: "Start review", style: "btn-primary" }, { to: "rejected", label: "Reject", style: "", needsReason: true }],
  under_review: [
    { to: "approved", label: "Approve and activate", style: "btn-primary" },
    { to: "needs_info", label: "Request information", style: "", needsReason: true },
    { to: "rejected", label: "Reject", style: "", needsReason: true },
  ],
  needs_info: [
    { to: "under_review", label: "Back to review", style: "btn-primary" },
    { to: "rejected", label: "Reject", style: "", needsReason: true },
  ],
  approved: [{ to: "suspended", label: "Suspend shop", style: "btn-error btn-outline", needsReason: true }],
  suspended: [{ to: "approved", label: "Reactivate", style: "btn-primary" }],
  rejected: [{ to: "under_review", label: "Review again", style: "btn-primary" }],
};

export function VerificationActions({ shop, size = "" }: { shop: Shop; size?: string }) {
  const { dispatch, toast } = useStore();
  const { actor } = useAdmin();
  const [step, setStep] = useState<(typeof steps)[Verification][number] | null>(null);
  const [reason, setReason] = useState("");
  return (
    <div className="flex flex-wrap gap-3">
      {steps[shop.verification].map((s) => (
        <button key={s.label} className={`btn ${size} ${s.style}`} onClick={() => { setReason(""); setStep(s); }}>{s.label}</button>
      ))}
      <Modal open={!!step} title={step?.label ?? ""} onClose={() => setStep(null)}>
        {step && (
          <form className="space-y-4" onSubmit={(e) => {
            e.preventDefault();
            dispatch({ type: "setVerification", shopId: shop.id, value: step.to, actor, reason: reason.trim() || undefined });
            toast(`${shop.name} updated`);
            setStep(null);
          }}>
            <p className="font-medium">{shop.name}</p>
            {step.needsReason && <Field label="Reason, sent to the shop"><textarea required className="textarea" rows={3} value={reason} onChange={(e) => setReason(e.target.value)} /></Field>}
            <button className="btn btn-primary btn-block">{step.label}</button>
          </form>
        )}
      </Modal>
    </div>
  );
}

// The actions an admin can take on a shop from the directory, each confirmed and written to the audit log.
export function ShopMenu({ shop }: { shop: Shop }) {
  const { dispatch, toast } = useStore();
  const { actor } = useAdmin();
  const [action, setAction] = useState<{ label: string; run: (reason: string) => void; reason?: boolean; danger?: boolean } | null>(null);
  const [reason, setReason] = useState("");
  const verify = (value: Verification, label: string, needsReason = false) => ({
    label, reason: needsReason, run: (why: string) => { dispatch({ type: "setVerification", shopId: shop.id, value, actor, reason: why || undefined }); toast(`${shop.name} updated`); },
  });
  const suspended = shop.account === "suspended";
  const items = [
    ...(shop.verification === "approved" ? [] : [verify("approved", "Approve shop")]),
    ...(shop.verification === "needs_info" ? [] : [verify("needs_info", "Request more information", true)]),
    ...(shop.verification === "rejected" ? [] : [verify("rejected", "Reject application", true)]),
    {
      label: suspended ? "Reactivate shop" : "Suspend shop", danger: !suspended,
      run: () => { dispatch({ type: "setShopAccount", shopId: shop.id, account: suspended ? "active" : "suspended", actor }); toast(`${shop.name} updated`); },
    },
  ];
  return (
    <div onClick={(e) => e.stopPropagation()}>
      <div className="dropdown dropdown-end">
        <button type="button" tabIndex={0} className="btn btn-sm" aria-label={`Actions for ${shop.name}`}>Actions</button>
        <ul tabIndex={0} className="dropdown-content menu z-10 w-60 rounded-box border border-base-300 bg-base-100 p-2 shadow-lg">
          {items.map((i) => (
            <li key={i.label}><button type="button" onClick={() => { setReason(""); setAction(i); (document.activeElement as HTMLElement | null)?.blur(); }}>{i.label}</button></li>
          ))}
        </ul>
      </div>
      <Modal open={!!action} title={action?.label ?? ""} onClose={() => setAction(null)}>
        {action && (
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); action.run(reason.trim()); setAction(null); }}>
            <p className="text-muted">{shop.name}. This change is recorded in the audit log.</p>
            {action.reason && <Field label="Reason, sent to the shop"><textarea required className="textarea w-full" rows={3} value={reason} onChange={(e) => setReason(e.target.value)} /></Field>}
            <button className={`btn btn-block ${action.danger ? "btn-error" : "btn-primary"}`}>{action.label}</button>
          </form>
        )}
      </Modal>
    </div>
  );
}
