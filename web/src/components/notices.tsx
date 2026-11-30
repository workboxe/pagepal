"use client";

import { useRouter } from "next/navigation";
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
