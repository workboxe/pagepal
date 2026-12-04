"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { storageKeys } from "@shared/data";
import { buildSeed, reduce, type Action } from "@shared/store";
import type { Role, Session, State } from "@shared/types";

type Area = "shop" | "admin";
type Saved = { data: State; sessions: Partial<Record<Area, Session>> };
export type Appearance = "system" | "light" | "dark";

type Store = {
  state: State;
  dispatch: (action: Action) => void;
  toast: (message: string) => void;
  appearance: Appearance;
  setAppearance: (value: Appearance) => void;
};

const Context = createContext<Store | null>(null);

const fresh = (): Saved => ({ data: buildSeed(Date.now(), false), sessions: {} });

function load(): Saved {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKeys.state) ?? "null") as Saved | null;
    // Older saved data lacks newer tables, so fill only what is missing from the seed.
    if (!saved?.data?.orders) return fresh();
    const base = fresh().data;
    const data = { ...base, ...saved.data, config: { ...base.config, ...saved.data.config } };
    // Records saved before the console fields existed get them from the matching seed record.
    const fill = <T extends { id: string }>(list: T[], seeds: T[]) =>
      list.map((item) => ({ ...seeds.find((s) => s.id === item.id), ...item }));
    return { ...saved, data: { ...data, shops: fill(data.shops, base.shops), students: fill(data.students, base.students) } };
  } catch {
    return fresh();
  }
}

// Shop and admin keep separate sessions, so both can stay open in two tabs.
function apply(saved: Saved, action: Action, area: Area): Saved {
  const target: Area =
    action.type === "signIn" ? (action.role as Area) : action.type === "registerShop" ? "shop" : area;
  const before: State = { ...saved.data, session: saved.sessions[target] ?? null };
  const after = reduce(before, action);
  if (after === before) return saved;
  const { session, ...data } = after;
  const sessions = action.type === "reset" ? {} : { ...saved.sessions, [target]: session ?? undefined };
  return { data: { ...data, session: null }, sessions };
}

export function Providers({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const area: Area = pathname.startsWith("/admin") ? "admin" : "shop";
  const areaRef = useRef(area);
  areaRef.current = area;

  const [saved, setSaved] = useState<Saved | null>(null);
  const [messages, setMessages] = useState<{ id: number; text: string }[]>([]);
  const [appearance, setTheme] = useState<Appearance>("system");
  const dirty = useRef(false);

  useEffect(() => {
    setSaved(load());
    const theme = localStorage.getItem(storageKeys.appearance);
    if (theme === "light" || theme === "dark") setTheme(theme);
    const sync = (event: StorageEvent) => {
      if (event.key !== storageKeys.state) return;
      dirty.current = false;
      setSaved(load());
    };
    window.addEventListener("storage", sync);
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production")
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    return () => window.removeEventListener("storage", sync);
  }, []);

  useEffect(() => {
    if (!saved || !dirty.current) return;
    localStorage.setItem(storageKeys.state, JSON.stringify(saved));
  }, [saved]);

  const dispatch = useCallback((action: Action) => {
    setSaved((current) => {
      if (!current) return current;
      const next = apply(current, action, areaRef.current);
      if (next !== current) dirty.current = true;
      return next;
    });
  }, []);

  useEffect(() => {
    const timer = setInterval(() => dispatch({ type: "tick" }), 1000);
    return () => clearInterval(timer);
  }, [dispatch]);

  const toast = useCallback((text: string) => {
    const id = Date.now() + Math.random();
    setMessages((list) => [...list, { id, text }]);
    setTimeout(() => setMessages((list) => list.filter((m) => m.id !== id)), 3200);
  }, []);

  const setAppearance = useCallback((value: Appearance) => {
    setTheme(value);
    if (value === "system") {
      localStorage.removeItem(storageKeys.appearance);
      delete document.documentElement.dataset.theme;
    } else {
      localStorage.setItem(storageKeys.appearance, value);
      document.documentElement.dataset.theme = value;
    }
  }, []);

  if (!saved)
    return (
      <div className="grid min-h-dvh place-items-center">
        <span className="loading loading-spinner loading-lg text-info" aria-label="Loading" />
      </div>
    );

  const state: State = { ...saved.data, session: saved.sessions[area] ?? null };

  return (
    <Context.Provider value={{ state, dispatch, toast, appearance, setAppearance }}>
      {children}
      <div className="toast toast-center z-50 mb-16 lg:mb-0" role="status" aria-live="polite">
        {messages.map((m) => (
          <div key={m.id} className="rounded-full bg-base-content px-5 py-3 text-sm font-medium text-base-100">
            {m.text}
          </div>
        ))}
      </div>
    </Context.Provider>
  );
}

export function useStore() {
  const store = useContext(Context);
  if (!store) throw new Error("useStore must be used inside Providers");
  return store;
}

export const roleHome: Record<Role, string> = { shop: "/shop", admin: "/admin", student: "/login" };
