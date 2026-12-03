"use client";

import { useState } from "react";
import { brand, demo } from "@shared/data";
import { Field, Logo } from "./ui";

export function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh bg-base-100 lg:grid-cols-2">
      <aside className="relative hidden flex-col items-center justify-center gap-5 bg-primary p-14 text-center text-primary-content lg:flex">
        <p className="max-w-md text-balance text-5xl font-semibold leading-tight tracking-tight">{brand.tagline}</p>
        <p className="max-w-sm text-balance opacity-80">{brand.description}</p>
        <p className="absolute inset-x-0 bottom-10 text-sm opacity-80">{brand.supportEmail}</p>
      </aside>
      <main className="flex flex-col items-center justify-center px-6 py-14">
        <div className="w-full max-w-sm space-y-8 [&_h1]:text-center">
          <div className="flex justify-center"><Logo size={44} /></div>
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
      <div className="space-y-2 text-center">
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

// Second step for admins: a six digit code from the authenticator app.
export function MfaStep({ onVerify, onBack }: { onVerify: () => void; onBack: () => void }) {
  const [code, setCode] = useState(demo.otp);
  const [error, setError] = useState("");
  return (
    <form className="space-y-6" onSubmit={(e) => {
      e.preventDefault();
      if (code !== demo.otp) return setError(`That code is not right. The demo code is ${demo.otp}.`);
      onVerify();
    }}>
      <div className="space-y-2 text-center">
        <h1 className="text-2xl font-semibold">Two step verification</h1>
        <p className="text-muted">Enter the code from your authenticator app. The demo code is filled in for you.</p>
      </div>
      <input className="input input-lg text-center text-2xl tracking-[0.5em]" inputMode="numeric" maxLength={6}
        aria-label="Authenticator code" value={code} autoFocus
        onChange={(e) => { setCode(e.target.value.replace(/\D/g, "")); setError(""); }} />
      {error && <p className="text-sm text-error" role="alert">{error}</p>}
      <button className="btn btn-primary btn-lg btn-block">Verify</button>
      <button type="button" className="btn btn-ghost btn-sm" onClick={onBack}>Back</button>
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
