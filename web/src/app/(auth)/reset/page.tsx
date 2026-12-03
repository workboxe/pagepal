"use client";

import Link from "next/link";
import { useState } from "react";
import { AuthLayout } from "@/components/auth";
import { Field } from "@/components/ui";

export default function Page() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [done, setDone] = useState(false);
  const error = password && password.length < 8 ? "Use at least 8 characters" : confirm && confirm !== password ? "The passwords do not match" : "";
  return (
    <AuthLayout>
      {done ? (
        <div className="space-y-6 text-center">
          <h1 className="text-2xl font-semibold">Password updated</h1>
          <p className="text-muted">You can sign in again now.</p>
          <Link href="/login?u=0" className="btn btn-primary btn-lg btn-block">Back to sign in</Link>
        </div>
      ) : (
        <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); if (!error && password) setDone(true); }}>
          <h1 className="text-2xl font-semibold">Choose a new password</h1>
          <Field label="New password"><input type="password" required autoComplete="new-password" className="input input-lg" value={password} onChange={(e) => setPassword(e.target.value)} /></Field>
          <Field label="Confirm password"><input type="password" required autoComplete="new-password" className="input input-lg" value={confirm} onChange={(e) => setConfirm(e.target.value)} /></Field>
          {error && <p className="text-sm text-error" role="alert">{error}</p>}
          <button className="btn btn-primary btn-lg btn-block">Update password</button>
        </form>
      )}
    </AuthLayout>
  );
}
