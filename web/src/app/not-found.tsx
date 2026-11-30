import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center px-6 text-center">
      <div className="space-y-6">
        <h1 className="text-3xl font-semibold">This page does not exist</h1>
        <Link href="/login" className="btn btn-primary px-8">Go to sign in</Link>
      </div>
    </main>
  );
}
