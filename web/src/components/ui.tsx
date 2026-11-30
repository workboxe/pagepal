"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AdjustmentsHorizontalIcon, ArrowLeftIcon, MagnifyingGlassIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { plural } from "@shared/format";
import type { Tone } from "@shared/labels";
import { brand } from "@shared/data";
import { Illustration, type Art } from "./illustration";

export function Logo({ size = 36, name = true }: { size?: number; name?: boolean }) {
  return (
    <span className="inline-flex items-center gap-3">
      <img src={brand.logo.webLight} alt="" width={size} height={size} className="logo-light" />
      <img src={brand.logo.webDark} alt="" width={size} height={size} className="logo-dark" />
      {name ? <span className="text-lg font-bold tracking-tight">{brand.name}</span> : <span className="sr-only">{brand.name}</span>}
    </span>
  );
}

export function PageHeader({ title, back, children }: { title: string; back?: string; children?: React.ReactNode }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        {back && (
          <Link href={back} className="btn btn-circle btn-ghost btn-sm" aria-label="Back">
            <ArrowLeftIcon className="size-5" />
          </Link>
        )}
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      </div>
      {children && <div className="flex flex-wrap items-center gap-3">{children}</div>}
    </header>
  );
}

export function Card({ title, action, children, className = "" }: {
  title?: string; action?: React.ReactNode; children: React.ReactNode; className?: string;
}) {
  return (
    <section className={`surface p-6 ${className}`}>
      {(title || action) && (
        <div className="mb-5 flex items-center justify-between gap-3">
          {title && <h2 className="text-base font-semibold">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

const toneClass: Record<Tone, string> = {
  neutral: "text-muted", info: "text-info", warning: "text-warning", success: "text-success", danger: "text-error",
};

export function Status({ label, className = "" }: { label: { text: string; tone: Tone }; className?: string }) {
  return <span className={`whitespace-nowrap text-sm font-semibold ${toneClass[label.tone]} ${className}`}>{label.text}</span>;
}

export function Stats({ items }: { items: { label: string; value: string | number; hint?: string; href?: string }[] }) {
  return (
    <dl className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-flow-col xl:auto-cols-fr xl:grid-cols-none">
      {items.map((item) => {
        const body = (
          <>
            <dt className="text-sm text-muted">{item.label}</dt>
            <dd className="mt-2 text-2xl font-semibold tabular-nums">{item.value}</dd>
            {item.hint && <dd className="mt-1 text-xs text-muted">{item.hint}</dd>}
          </>
        );
        return item.href ? (
          <Link key={item.label} href={item.href} className="surface p-5 hover:border-primary">{body}</Link>
        ) : (
          <div key={item.label} className="surface p-5">{body}</div>
        );
      })}
    </dl>
  );
}

export function Empty({ title, art = "empty", children }: { title: string; art?: Art; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-5 px-6 py-14 text-center">
      <Illustration name={art} />
      <p className="font-medium">{title}</p>
      {children}
    </div>
  );
}

export type Column<T> = { head: string; cell: (row: T) => React.ReactNode; align?: "right" };

export function DataTable<T extends { id: string }>({ rows, columns, href, empty = "Nothing to show", pageSize = 10 }: {
  rows: T[]; columns: Column<T>[]; href?: (row: T) => string; empty?: string; pageSize?: number;
}) {
  const [page, setPage] = useState(0);
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const current = Math.min(page, pages - 1);
  if (!rows.length) return <div className="surface"><Empty title={empty} /></div>;
  return (
    <div className="surface overflow-hidden">
      {/* Phones get one stacked entry per row, so nothing scrolls sideways. */}
      <ul className="divide-y divide-base-300 md:hidden">
        {rows.slice(current * pageSize, (current + 1) * pageSize).map((row) => {
          const [first, ...rest] = columns;
          const body = (
            <>
              <div className="font-semibold">{first.cell(row)}</div>
              <dl className="mt-3 space-y-2 text-sm">
                {rest.map((c) => (
                  <div key={c.head} className="flex items-start justify-between gap-4">
                    <dt className="text-muted">{c.head}</dt>
                    <dd className="min-w-0 text-right break-words">{c.cell(row)}</dd>
                  </div>
                ))}
              </dl>
            </>
          );
          return <li key={row.id}>{href ? <Link href={href(row)} className="block p-5">{body}</Link> : <div className="p-5">{body}</div>}</li>;
        })}
      </ul>
      <div className="hidden overflow-x-auto md:block">
        <table className="table">
          <thead>
            <tr>
              {columns.map((c) => <th key={c.head} className={c.align === "right" ? "text-right" : ""}>{c.head}</th>)}
              {href && <th><span className="sr-only">Open</span></th>}
            </tr>
          </thead>
          <tbody>
            {rows.slice(current * pageSize, (current + 1) * pageSize).map((row) => (
              <tr key={row.id}>
                {columns.map((c) => <td key={c.head} className={c.align === "right" ? "text-right tabular-nums" : ""}>{c.cell(row)}</td>)}
                {href && <td className="text-right"><Link href={href(row)} className="btn btn-ghost btn-sm">View</Link></td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pages > 1 && (
        <div className="flex items-center justify-between border-t border-base-300 px-5 py-3 text-sm text-muted">
          <span>Page {current + 1} of {pages}</span>
          <div className="flex gap-2">
            <button className="btn btn-sm" disabled={current === 0} onClick={() => setPage(current - 1)}>Previous</button>
            <button className="btn btn-sm" disabled={current === pages - 1} onClick={() => setPage(current + 1)}>Next</button>
          </div>
        </div>
      )}
    </div>
  );
}

export function Tabs<T extends string>({ value, onChange, items }: {
  value: T; onChange: (value: T) => void; items: { id: T; label: string; count?: number }[];
}) {
  return (
    <div role="tablist" className="flex max-w-full gap-1 overflow-x-auto rounded-full border border-base-300 bg-base-100 p-1 w-fit">
      {items.map((item) => (
        <button key={item.id} role="tab" aria-selected={value === item.id} onClick={() => onChange(item.id)}
          className={`btn btn-sm shrink-0 border-0 ${value === item.id ? "btn-primary" : "btn-ghost"}`}>
          {item.label}
          {item.count !== undefined && <span className="tabular-nums opacity-70">{item.count}</span>}
        </button>
      ))}
    </div>
  );
}

// Search on the left, one Filters button on the right, and a line saying what is showing.
export function FilterBar({ query, onQuery, placeholder, results, noun, active = 0, onReset, children }: {
  query?: string; onQuery?: (value: string) => void; placeholder?: string; results: number; noun: string;
  active?: number; onReset?: () => void; children?: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const changed = active > 0 || !!query;
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        {onQuery && (
          <label className="input min-w-0 flex-1 sm:max-w-md">
            <MagnifyingGlassIcon className="size-5 shrink-0 text-muted" />
            <input type="search" placeholder={placeholder} aria-label={placeholder} value={query} onChange={(e) => onQuery(e.target.value)} />
          </label>
        )}
        {children && (
          <button className={`btn shrink-0 ${active ? "btn-primary" : ""} ${onQuery ? "ml-auto" : ""}`} onClick={() => setOpen(true)}>
            <AdjustmentsHorizontalIcon className="size-5" />
            <span className="max-sm:sr-only">Filters</span>
            {!!active && <span className="tabular-nums">{active}</span>}
          </button>
        )}
      </div>
      <div className="flex min-h-8 items-center justify-between gap-3 px-1 text-sm text-muted">
        <span>{plural(results, noun)}</span>
        {changed && onReset && <button className="btn btn-ghost btn-sm text-primary" onClick={onReset}>Clear all</button>}
      </div>
      <Modal open={open} title="Filters" onClose={() => setOpen(false)}>
        <div className="grid gap-4 sm:grid-cols-2">{children}</div>
        <div className="flex gap-3">
          <button className="btn flex-1" onClick={onReset}>Reset</button>
          <button className="btn btn-primary flex-1" onClick={() => setOpen(false)}>Show results</button>
        </div>
      </Modal>
    </div>
  );
}

export function Modal({ open, title, onClose, children }: {
  open: boolean; title: string; onClose: () => void; children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  return (
    <dialog ref={ref} className="modal modal-bottom sm:modal-middle" onClose={onClose}>
      {open && (
        <div className="modal-box space-y-5 p-6">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-lg font-semibold">{title}</h3>
            <button className="btn btn-circle btn-ghost btn-sm" onClick={onClose} aria-label="Close">
              <XMarkIcon className="size-5" />
            </button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  );
}

export function Confirm({ open, title, body, action, danger, onConfirm, onClose }: {
  open: boolean; title: string; body?: string; action: string; danger?: boolean; onConfirm: () => void; onClose: () => void;
}) {
  return (
    <Modal open={open} title={title} onClose={onClose}>
      {body && <p className="text-muted">{body}</p>}
      <div className="flex justify-end gap-3">
        <button className="btn" onClick={onClose}>Not yet</button>
        <button className={`btn ${danger ? "btn-error" : "btn-primary"}`} onClick={() => { onConfirm(); onClose(); }}>{action}</button>
      </div>
    </Modal>
  );
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-2">
      <span className="block text-sm font-medium">{label}</span>
      {children}
      {hint && <span className="block text-xs text-muted">{hint}</span>}
    </label>
  );
}

export function Switch({ label, hint, checked, onChange, disabled }: {
  label: string; hint?: string; checked: boolean; onChange: (value: boolean) => void; disabled?: boolean;
}) {
  return (
    <label className="flex items-center justify-between gap-6 py-3">
      <span>
        <span className="block font-medium">{label}</span>
        {hint && <span className="block text-sm text-muted">{hint}</span>}
      </span>
      <input type="checkbox" className="toggle toggle-primary" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
    </label>
  );
}

export function Rows({ items }: { items: [string, React.ReactNode][] }) {
  return (
    <dl className="divide-y divide-base-300">
      {items.map(([label, value]) => (
        <div key={label} className="flex items-start justify-between gap-6 py-3 first:pt-0 last:pb-0">
          <dt className="text-sm text-muted">{label}</dt>
          <dd className="text-right text-sm font-medium break-words min-w-0">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Bars({ data, format = String }: { data: { label: string; value: number }[]; format?: (value: number) => string }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="flex h-48 items-end gap-2" role="img" aria-label={data.map((d) => `${d.label}: ${format(d.value)}`).join(", ")}>
      {data.map((d) => (
        <div key={d.label} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2" title={`${d.label}: ${format(d.value)}`}>
          <div className="w-full max-w-10 rounded-full bg-primary" style={{ height: `${(d.value / max) * 85}%`, minHeight: d.value ? 8 : 2, opacity: d.value ? 1 : 0.25 }} />
          <span className="truncate text-xs text-muted">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

export function Meters({ data, format = String }: { data: { label: string; value: number }[]; format?: (value: number) => string }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  if (!data.length) return <p className="text-sm text-muted">No data yet</p>;
  return (
    <ul className="space-y-4">
      {data.map((d) => (
        <li key={d.label} className="space-y-1.5">
          <div className="flex justify-between gap-3 text-sm"><span>{d.label}</span><span className="font-medium tabular-nums">{format(d.value)}</span></div>
          <progress className="progress progress-primary block h-2 w-full" value={d.value} max={max} />
        </li>
      ))}
    </ul>
  );
}
