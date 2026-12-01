import { CircleAlert, CircleCheck } from "lucide-react-native";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Box, Icon, T } from "./base";

type Toast = { message: string; failed?: boolean; id: number };
const Context = createContext<(message: string, failed?: boolean) => void>(() => {});

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null);
  const { top } = useSafeAreaInsets();
  const show = useCallback((message: string, failed?: boolean) => setToast({ message, failed, id: Date.now() }), []);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);
  return (
    <Context.Provider value={show}>
      {children}
      {toast && (
        <Box c="absolute left-4 right-4 flex items-center gap-2 rounded-xl border border-border bg-white px-4 py-3 shadow-lg"
          style={{ top: top + 12, zIndex: 100 }} pointerEvents="none" accessibilityLiveRegion="polite">
          <Icon as={toast.failed ? CircleAlert : CircleCheck} c={`h-4 w-4 ${toast.failed ? "text-rose-600" : "text-emerald-600"}`} />
          <T c="flex-1 text-[13px] font-medium">{toast.message}</T>
        </Box>
      )}
    </Context.Provider>
  );
}

export const useToast = () => useContext(Context);
