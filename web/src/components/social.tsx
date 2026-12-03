"use client";

// Demo sign in buttons. They sign in with the demo account, since no identity provider is wired yet.
export function SocialButtons({ onPick }: { onPick: (provider: string) => void }) {
  return (
    <div className="space-y-3">
      <div className="divider text-sm text-muted">or</div>
      {["Google", "Microsoft"].map((p) => (
        <button key={p} type="button" className="btn btn-block" onClick={() => onPick(p)}>Continue with {p}</button>
      ))}
    </div>
  );
}
