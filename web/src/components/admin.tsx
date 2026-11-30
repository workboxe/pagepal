"use client";

import { money } from "@shared/format";
import { adminRole, orderStatus, paymentStatus, verification } from "@shared/labels";
import { studentById } from "@shared/store";
import type { Order, Shop, Verification } from "@shared/types";
import { useState } from "react";
import { useStore } from "./providers";
import { Field, Modal, Status, type Column } from "./ui";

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
    { head: "Verification", cell: (s) => <Status label={verification[s.verification]} /> },
    { head: "Orders", cell: (s) => state.orders.filter((o) => o.shopId === s.id).length, align: "right" },
  ];
}

// Each step an admin can take from the current verification state.
const steps: Record<Verification, { to: Verification; label: string; style: string; needsReason?: boolean }[]> = {
  pending: [{ to: "under_review", label: "Start review", style: "btn-primary" }, { to: "rejected", label: "Reject", style: "", needsReason: true }],
  under_review: [
    { to: "approved", label: "Approve and activate", style: "btn-primary" },
    { to: "pending", label: "Request information", style: "", needsReason: true },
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
