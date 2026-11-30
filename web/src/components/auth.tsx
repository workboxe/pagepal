"use client";

import { useState } from "react";
import { brand, demo } from "@shared/data";
import { Field, Logo } from "./ui";
import { Illustration } from "./illustration";

export function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh bg-base-100 lg:grid-cols-2">
      <aside className="hidden flex-col bg-primary p-14 text-primary-content lg:flex">
        <div className="my-auto space-y-8">
          <Illustration name="print" size={144} inverted />
          <p className="max-w-md text-5xl font-semibold leading-tight tracking-tight">{brand.tagline}</p>
        </div>
        <p className="text-sm opacity-80">{brand.supportEmail}</p>
      </aside>
      <main className="flex flex-col items-center justify-center px-6 py-14">
        <div className="w-full max-w-sm space-y-8">
          <Logo size={44} />
          {children}
        </div>
      </main>
    </div>
  );
}

export function OtpStep({ email, onVerify, onBack }: { email: string; onVerify: () => void; onBack: () => void }) {
  const [code, setCode] = useState(demo.otp);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  return (
    <form className="space-y-6" onSubmit={(e) => {
      e.preventDefault();
      if (code !== demo.otp) return setError(`That code is not right. The demo code is ${demo.otp}.`);
      onVerify();
    }}>
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold">Enter your code</h1>
        <p className="text-muted">Sent to {email}. The demo code is filled in for you.</p>
      </div>
      <input className="input input-lg text-center text-2xl tracking-[0.5em]" inputMode="numeric" autoComplete="one-time-code"
        maxLength={6} aria-label="One time code" value={code} autoFocus
        onChange={(e) => { setCode(e.target.value.replace(/\D/g, "")); setError(""); }} />
      {error && <p className="text-sm text-error" role="alert">{error}</p>}
      <button className="btn btn-primary btn-lg btn-block">Verify and continue</button>
      <div className="flex justify-between">
        <button type="button" className="btn btn-ghost btn-sm" onClick={onBack}>Change email</button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setCode(demo.otp); setSent(true); }}>
          {sent ? "Code sent again" : "Resend code"}
        </button>
      </div>
    </form>
  );
}

export function EmailField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <Field label="Email">
      <input type="email" required autoComplete="email" className="input input-lg" value={value} onChange={(e) => onChange(e.target.value)} placeholder="you@example.com" />
    </Field>
  );
}
