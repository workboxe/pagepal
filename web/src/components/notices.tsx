"use client";

import { BellIcon, XMarkIcon } from "@heroicons/react/24/outline";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ago } from "@shared/format";
import type { Notice } from "@shared/types";
import { useStore } from "./providers";
import { Empty, PageHeader } from "./ui";

export function NoticePage({ notices, link }: { notices: Notice[]; link: (notice: Notice) => string | null }) {
  const { dispatch } = useStore();
  const router = useRouter();
  const unread = notices.filter((n) => !n.read).map((n) => n.id);
  return (
    <>
      <PageHeader title="Notifications">
        {!!unread.length && <button className="btn" onClick={() => dispatch({ type: "readNotices", ids: unread })}>Mark all as read</button>}
      </PageHeader>
      <div className="surface divide-y divide-base-300 overflow-hidden">
        {!notices.length && <Empty title="No notifications yet" art="notice" />}
        {notices.map((n) => (
          <button key={n.id} className="flex w-full cursor-pointer items-start gap-4 p-5 text-left hover:bg-base-200"
            onClick={() => {
              dispatch({ type: "readNotices", ids: [n.id] });
              const href = link(n);
              if (href) router.push(href);
            }}>
            <span className={`mt-2 size-2.5 shrink-0 rounded-full ${n.read ? "bg-transparent" : "bg-accent"}`} />
            <span className="min-w-0 flex-1">
              <span className={`block ${n.read ? "font-medium" : "font-semibold"}`}>{n.title}</span>
              <span className="block text-sm text-muted">{n.body}</span>
            </span>
            <span className="shrink-0 text-xs text-muted">{ago(n.at)}</span>
          </button>
        ))}
      </div>
    </>
  );
}

// Shows a banner when a new notification arrives while the portal is open.
export function LiveNotice({ notices, href }: { notices: Notice[]; href: string }) {
  const [seen] = useState(() => new Set(notices.map((n) => n.id)));
  const [notice, setNotice] = useState<Notice | null>(null);

  useEffect(() => {
    const fresh = notices.filter((n) => !seen.has(n.id));
    fresh.forEach((n) => seen.add(n.id));
    const latest = fresh.filter((n) => !n.read).sort((a, b) => b.at - a.at)[0];
    if (latest) setNotice(latest);
  }, [notices, seen]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 5000);
    return () => clearTimeout(timer);
  }, [notice]);

  return (
    <div role="status" aria-live="polite" className="fixed inset-x-4 top-20 z-50 sm:left-auto sm:w-96">
      {notice && (
        <div className="surface flex items-start gap-3 p-4 shadow-lg">
          <BellIcon className="mt-0.5 size-6 shrink-0 text-accent" />
          <Link href={href} className="min-w-0 flex-1" onClick={() => setNotice(null)}>
            <span className="block font-semibold">{notice.title}</span>
            <span className="block text-sm text-muted">{notice.body}</span>
          </Link>
          <button className="btn btn-circle btn-ghost btn-sm" onClick={() => setNotice(null)} aria-label="Dismiss"><XMarkIcon className="size-4" /></button>
        </div>
      )}
    </div>
  );
}
