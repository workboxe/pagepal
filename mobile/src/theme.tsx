import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useContext, useEffect, useState } from "react";
import { Appearance as DeviceAppearance, useColorScheme } from "react-native";
import { storageKeys } from "@shared/data";
import { palette, type Palette } from "@shared/theme";

export type Appearance = "system" | "light" | "dark";

type Theme = { colors: Palette; dark: boolean; appearance: Appearance; setAppearance: (value: Appearance) => void };

const Context = createContext<Theme | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const device = useColorScheme();
  const [appearance, setValue] = useState<Appearance>("system");
  const dark = (appearance === "system" ? device : appearance) === "dark";

  const apply = (value: Appearance) => {
    setValue(value);
    // Keeps native alerts and keyboards in step with the chosen theme.
    // Browsers have no such setting, so the method is missing there.
    DeviceAppearance.setColorScheme?.(value === "system" ? "unspecified" : value);
  };

  useEffect(() => {
    AsyncStorage.getItem(storageKeys.appearance).then((saved) => {
      if (saved === "light" || saved === "dark") apply(saved);
    });
  }, []);

  const setAppearance = (value: Appearance) => {
    apply(value);
    AsyncStorage.setItem(storageKeys.appearance, value);
  };

  return (
    <Context.Provider value={{ colors: dark ? palette.dark : palette.light, dark, appearance, setAppearance }}>
      {children}
    </Context.Provider>
  );
}

export function useTheme() {
  const theme = useContext(Context);
  if (!theme) throw new Error("useTheme must be used inside ThemeProvider");
  return theme;
}
