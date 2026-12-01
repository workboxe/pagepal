import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { app } from "./app";
import { currentUser, emptyDraft, emptyState, reduce, type Action, type State } from "./rules";
import type { Draft } from "./types";

type Store = { state: State; dispatch: (action: Action) => void };

const Context = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(app.storageKey).then((saved) => {
      let next = emptyState;
      try {
        if (saved) next = { ...emptyState, ...(JSON.parse(saved) as State) };
      } catch {
        next = emptyState;
      }
      setState(reduce(next, { type: "sweep", at: Date.now() }));
    });
  }, []);

  useEffect(() => {
    if (state) AsyncStorage.setItem(app.storageKey, JSON.stringify(state));
  }, [state]);

  const dispatch = useCallback((action: Action) => {
    setState((current) => (current ? reduce(current, action) : current));
  }, []);

  // Acceptance windows open and close while the app is in use.
  useEffect(() => {
    const timer = setInterval(() => dispatch({ type: "sweep", at: Date.now() }), 30000);
    return () => clearInterval(timer);
  }, [dispatch]);

  if (!state) return null;
  return <Context.Provider value={{ state, dispatch }}>{children}</Context.Provider>;
}

export function useStore() {
  const store = useContext(Context);
  if (!store) throw new Error("useStore must be used inside StoreProvider");
  return store;
}

// Everything belonging to the signed in person. Only used behind sign in.
export function useAccount() {
  const { state, dispatch } = useStore();
  const user = currentUser(state)!;
  const mine = <Item extends { userId: string }>(items: Item[]) => items.filter((item) => item.userId === user?.id);
  const wallet = state.wallets[user?.id] ?? { balance: 0, reserved: 0 };
  const draft: Draft = state.drafts[user?.id] ?? emptyDraft;
  return {
    state, dispatch, user, wallet, draft,
    available: wallet.balance - wallet.reserved,
    orders: mine(state.orders),
    documents: mine(state.documents),
    txns: mine(state.txns),
    notices: mine(state.notices),
    setDraft: (changes: Partial<Draft>) => dispatch({ type: "draft", changes }),
  };
}
