"use client";

import Link from "next/link";
import { verification } from "@shared/labels";
import { useStore } from "@/components/providers";
import { useShop } from "@/components/shop";
import { Illustration } from "@/components/illustration";
import { Status } from "@/components/ui";

export function Pending() {
  const { dispatch } = useStore();
  const { shop } = useShop();
  return (
    <div className="surface mx-auto flex max-w-xl flex-col items-center gap-6 px-8 py-14 text-center">
      <Illustration name="wait" size={128} />
      <h1 className="text-2xl font-semibold">{shop.name}</h1>
      <Status label={verification[shop.verification]} />
      <p className="max-w-sm text-muted">You can receive orders once your shop is approved. Complete your profile while you wait.</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/shop/profile" className="btn btn-primary">Complete profile</Link>
        <button className="btn" onClick={() => dispatch({ type: "setVerification", shopId: shop.id, value: "approved", actor: "Demo approval" })}>
          Approve now (demo)
        </button>
      </div>
    </div>
  );
}
