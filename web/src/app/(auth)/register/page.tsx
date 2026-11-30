"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthLayout, EmailField, OtpStep } from "@/components/auth";
import { useStore } from "@/components/providers";
import { Field } from "@/components/ui";

export default function Page() {
  const router = useRouter();
  const { dispatch } = useStore();
  const [step, setStep] = useState<"account" | "code" | "shop">("account");
  const [form, setForm] = useState({ name: "", email: "", shopName: "", phone: "", location: "" });
  const set = (key: keyof typeof form) => (value: string) => setForm((f) => ({ ...f, [key]: value }));

  const text = (key: keyof typeof form, label: string, placeholder: string) => (
    <Field label={label}>
      <input required pattern=".*\S.*" className="input input-lg" value={form[key]} placeholder={placeholder} onChange={(e) => set(key)(e.target.value)} />
    </Field>
  );

  return (
    <AuthLayout>
      {step === "account" && (
        <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); setStep("code"); }}>
          <h1 className="text-2xl font-semibold">Create your account</h1>
          {text("name", "Your name", "Kemi Adeyemi")}
          <EmailField value={form.email} onChange={set("email")} />
          <button className="btn btn-primary btn-lg btn-block">Send code</button>
          <p className="text-center text-sm text-muted">Already registered? <Link href="/login?u=1" className="font-semibold text-primary">Sign in</Link></p>
        </form>
      )}
      {step === "code" && <OtpStep email={form.email} onBack={() => setStep("account")} onVerify={() => setStep("shop")} />}
      {step === "shop" && (
        <form className="space-y-6" onSubmit={(e) => {
          e.preventDefault();
          dispatch({ type: "registerShop", ...form });
          router.push("/shop");
        }}>
          <h1 className="text-2xl font-semibold">Tell us about your shop</h1>
          {text("shopName", "Shop name", "Quad Prints")}
          {text("phone", "Phone number", "+234 800 000 0000")}
          {text("location", "Where on campus", "SOPS Complex, ground floor")}
          <button className="btn btn-primary btn-lg btn-block">Submit for approval</button>
        </form>
      )}
    </AuthLayout>
  );
}
