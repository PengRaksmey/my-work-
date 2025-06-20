// contexts/AppSettingsProvider.tsx
import { useState, useEffect, type ReactNode } from "react";
import {
  AppSettingsContext,
  type ThemeMode,
  type Language,
} from "./AppSettingsContext";
import { theme as antdTheme, type ThemeConfig } from "antd";
import enUS from "antd/locale/en_US";
import kmKH from "antd/locale/km_KH";
import dayjs from "dayjs";
import "dayjs/locale/km";

export const AppSettingsProvider = ({ children }: { children: ReactNode }) => {
  const [theme, setTheme] = useState<ThemeMode>(
    (localStorage.getItem("appThemeMode") as ThemeMode) || "light"
  );
  const [lang, setLang] = useState<Language>(
    (localStorage.getItem("appLang") as Language) || "km"
  );

  useEffect(() => {
    dayjs.locale(lang);
    localStorage.setItem("appLang", lang);
    localStorage.setItem("appThemeMode", theme);
  }, [lang, theme]);

  const themeConfig: ThemeConfig = {
    algorithm:
      theme === "dark" ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
    token: {
      colorPrimary: "#1677ff",
      fontFamily: "Kantumruy Pro, sans-serif",
    },
  };

  const antdLocale = lang === "km" ? kmKH : enUS;

  return (
    <AppSettingsContext.Provider
      value={{ theme, lang, setTheme, setLang, themeConfig, antdLocale }}
    >
      {children}
    </AppSettingsContext.Provider>
  );
};
