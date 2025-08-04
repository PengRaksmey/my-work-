// // contexts/AppSettingsProvider.tsx
// import { useState, useEffect, type ReactNode } from "react";
// import {
//   AppSettingsContext,
//   type ThemeMode,
//   type Language,
// } from "./AppSettingsContext";
// import { theme as antdTheme, type ThemeConfig } from "antd";
// import enUS from "antd/locale/en_US";
// import kmKH from "antd/locale/km_KH";
// import dayjs from "dayjs";
// import "dayjs/locale/km";

// export const AppSettingsProvider = ({ children }: { children: ReactNode }) => {
//   const [theme, setTheme] = useState<ThemeMode>(
//     (localStorage.getItem("appThemeMode") as ThemeMode) || "light"
//   );
//   const [lang, setLang] = useState<Language>(
//     (localStorage.getItem("appLang") as Language) || "km"
//   );

//   useEffect(() => {
//     dayjs.locale(lang);
//     localStorage.setItem("appLang", lang);
//     localStorage.setItem("appThemeMode", theme);
//   }, [lang, theme]);

//   const themeConfig: ThemeConfig = {
//     algorithm:
//       theme === "dark" ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
//     token: {
//       colorPrimary: "#1677ff",
//       fontFamily: "Kantumruy Pro, sans-serif",
//     },
//   };

//   const antdLocale = lang === "km" ? kmKH : enUS;

//   return (
//     <AppSettingsContext.Provider
//       value={{ theme, lang, setTheme, setLang, themeConfig, antdLocale }}
//     >
//       {children}
//     </AppSettingsContext.Provider>
//   );
// };

// contexts/AppSettingsProvider.tsx
import { useState, useEffect, type ReactNode, useCallback } from "react";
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
import { useTranslation } from "react-i18next";

function getSystemTheme(): "light" | "dark" {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

export const AppSettingsProvider = ({ children }: { children: ReactNode }) => {
  const { i18n } = useTranslation();
  const [theme, setTheme] = useState<ThemeMode>(
    (localStorage.getItem("appThemeMode") as ThemeMode) || "auto"
  );
  const [lang, setLang] = useState<Language>(
    (localStorage.getItem("appLang") as Language) || "km"
  );

  // Actual theme, resolved from user/system preference
  const [resolvedTheme, setResolvedTheme] = useState<"light" | "dark">(
    theme === "auto" ? getSystemTheme() : (theme as "light" | "dark")
  );

  // Listen to changes in system preference if auto is selected
  useEffect(() => {
    dayjs.locale(lang);
    i18n.changeLanguage(lang);
    localStorage.setItem("appLang", lang);
    localStorage.setItem("appThemeMode", theme);

    if (theme === "auto") {
      const mql = window.matchMedia("(prefers-color-scheme: dark)");
      const handleChange = () => {
        setResolvedTheme(mql.matches ? "dark" : "light");
      };
      handleChange();
      mql.addEventListener("change", handleChange);
      return () => mql.removeEventListener("change", handleChange);
    } else {
      setResolvedTheme(theme as "light" | "dark");
    }
  }, [lang, theme, i18n]);

  const themeConfig: ThemeConfig = {
    algorithm:
      resolvedTheme === "dark"
        ? antdTheme.darkAlgorithm
        : antdTheme.defaultAlgorithm,
    token: {
      colorPrimary: "#1677FF",
      //borderRadius: 10,
      fontFamily:
        lang === "km" ? "Kantumruy Pro, sans-serif" : "Roboto Mono, sans-serif",
      fontSize: 16,
      fontSizeLG: 18,
      fontSizeXL: 20,
    },
  };

  const antdLocale = lang === "km" ? kmKH : enUS;

  // Helper: setTheme with localStorage
  const setThemeMode = useCallback((value: ThemeMode) => {
    setTheme(value);
    localStorage.setItem("appThemeMode", value);
  }, []);

  return (
    <AppSettingsContext.Provider
      value={{
        theme,
        lang,
        setTheme: setThemeMode,
        resolvedTheme,
        setLang,
        themeConfig,
        antdLocale,
      }}
    >
      {children}
    </AppSettingsContext.Provider>
  );
};
