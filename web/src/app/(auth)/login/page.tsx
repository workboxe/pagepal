"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { demo } from "@shared/data";
import { AuthLayout, EmailField, OtpStep } from "@/components/auth";
import { useStore } from "@/components/providers";

const emails = { shop: demo.shopEmail, admin: demo.adminEmail };

function Login({ role }: { role: "shop" | "admin" }) {
  const router = useRouter();
  const { dispatch } = useStore();
  const [email, setEmail] = useState(emails[role]);
  const [step, setStep] = useState<"email" | "code">("email");

  if (step === "code")
    return <OtpStep email={email} onBack={() => setStep("email")} onVerify={() => {
      dispatch({ type: "signIn", role, email });
      router.push(`/${role}`);
    }} />;

  return (
    <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); setStep("code"); }}>
      <h1 className="text-2xl font-semibold">Sign in</h1>
      <EmailField value={email} onChange={setEmail} />
      <button className="btn btn-primary btn-lg btn-block">Send code</button>
      {role === "shop" && (
        <p className="text-center text-sm text-muted">
          New print shop? <Link href="/register?u=1" className="font-semibold text-primary">Create an account</Link>
        </p>
      )}
    </form>
  );
}

// Temporary: ?u=0 opens the admin sign in. ?u=1, or no value, opens the print shop sign in.
function LoginByParam() {
  const role = useSearchParams().get("u") === "0" ? "admin" : "shop";
  return <Login key={role} role={role} />;
}

export default function Page() {
  return (
    <AuthLayout>
      <Suspense>
        <LoginByParam />
      </Suspense>
    </AuthLayout>
  );
}
