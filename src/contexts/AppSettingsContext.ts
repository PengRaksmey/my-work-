// contexts/AppSettingsContext.ts
import { createContext } from "react";
import type { ThemeConfig } from "antd";
import enUS from "antd/locale/en_US";
import kmKH from "antd/locale/km_KH";

export type ThemeMode = "light" | "dark" | "auto";
export type Language = "en" | "km";

export interface AppSettingsContextType {
  theme: ThemeMode;
  lang: Language;
  setTheme: (theme: ThemeMode) => void;
  setLang: (lang: Language) => void;
  themeConfig: ThemeConfig;
  antdLocale: typeof enUS | typeof kmKH;
  resolvedTheme: ThemeMode;
}

export const AppSettingsContext = createContext<
  AppSettingsContextType | undefined
>(undefined);
