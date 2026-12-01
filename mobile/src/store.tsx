import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { storageKeys } from "@shared/data";
import { buildSeed, reduce, type Action } from "@shared/store";
import type { State } from "@shared/types";
import { walletOf } from "@shared/wallet";

type Store = {
  state: State;
  dispatch: (action: Action) => void;
  onboarded: boolean;
  finishOnboarding: () => void;
};

const Context = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State | null>(null);
  const [onboarded, setOnboarded] = useState(false);

  useEffect(() => {
    (async () => {
      const [[, saved], [, seen]] = await AsyncStorage.multiGet([storageKeys.state, storageKeys.onboarded]);
      let next: State | null = null;
      try {
        next = saved ? (JSON.parse(saved) as State) : null;
      } catch {
        next = null;
      }
      setOnboarded(seen === "yes");
      setState(next?.orders ? next : buildSeed(Date.now(), true));
    })();
  }, []);

  useEffect(() => {
    if (state) AsyncStorage.setItem(storageKeys.state, JSON.stringify(state));
  }, [state]);

  const dispatch = useCallback((action: Action) => {
    setState((current) => (current ? reduce(current, action) : current));
  }, []);

  useEffect(() => {
    const timer = setInterval(() => dispatch({ type: "tick" }), 1000);
    return () => clearInterval(timer);
  }, [dispatch]);

  const finishOnboarding = () => {
    setOnboarded(true);
    AsyncStorage.setItem(storageKeys.onboarded, "yes");
  };

  if (!state) return null;
  return <Context.Provider value={{ state, dispatch, onboarded, finishOnboarding }}>{children}</Context.Provider>;
}

export function useStore() {
  const store = useContext(Context);
  if (!store) throw new Error("useStore must be used inside StoreProvider");
  return store;
}

// Screens behind sign in read the current student from here.
export function useStudent() {
  const { state } = useStore();
  const student = state.students.find((s) => s.id === state.session?.userId) ?? state.students[0];
  const orders = state.orders.filter((o) => o.studentId === student.id).sort((a, b) => b.createdAt - a.createdAt);
  const wallet = state.wallets.find((w) => w.studentId === student.id);
  return { student, orders, wallet, balance: walletOf(state.ledger, student.id) };
}
