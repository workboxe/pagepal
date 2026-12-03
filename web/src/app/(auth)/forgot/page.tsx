"use client";

import Link from "next/link";
import { useState } from "react";
import { demo } from "@shared/data";
import { AuthLayout, EmailField } from "@/components/auth";

export default function Page() {
  const [email, setEmail] = useState(demo.adminEmail);
  const [sent, setSent] = useState(false);
  return (
    <AuthLayout>
      {sent ? (
        <div className="space-y-6 text-center">
          <h1 className="text-2xl font-semibold">Check your email</h1>
          <p className="text-muted">If {email} belongs to an admin, a reset link is on its way.</p>
          <Link href="/reset?u=0" className="btn btn-primary btn-lg btn-block">Open the reset link</Link>
          <Link href="/login?u=0" className="btn btn-ghost btn-sm">Back to sign in</Link>
        </div>
      ) : (
        <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
          <h1 className="text-2xl font-semibold">Reset your access</h1>
          <EmailField value={email} onChange={setEmail} />
          <button className="btn btn-primary btn-lg btn-block">Send reset link</button>
          <p className="text-center"><Link href="/login?u=0" className="btn btn-ghost btn-sm">Back to sign in</Link></p>
        </form>
      )}
    </AuthLayout>
  );
}
