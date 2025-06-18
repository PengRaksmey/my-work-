import { useEffect, useState } from "react";
import MainLayout from "./components/layouts/MainLayout";
import { ConfigProvider, type ThemeConfig, theme } from "antd";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import OverviewPage from "./pages/overviews/OverviewPage";
import enUS from "antd/locale/en_US";
import kmKH from "antd/locale/km_KH";
import dayjs from "dayjs";
import "dayjs/locale/km";
import RegionsPage from "./pages/regions/RegionsPage";
import ProvincesPage from "./pages/provinces/ProvincesPage";
import LoginPage from "./pages/auth/LoginPage";
import { HappyProvider } from "@ant-design/happy-work-theme";
import UsersPage from "./pages/users/UsersPage";

function App() {
  const [currentTheme, setCurrentTheme] = useState<string>(
    localStorage.getItem("appThemeMode") || "light"
  );
  const [currentLang, setCurrentLang] = useState<string>(
    localStorage.getItem("appLang") || "kmKH"
  );

  useEffect(() => {
    onThemeChange(currentTheme);
    onLangChange(currentLang);
  }, [currentLang, currentTheme]);

  const onThemeChange = (theme: string) => {
    //console.log("Theme changed to:", theme);
    setCurrentTheme(theme);
  };
  const onLangChange = (lang: string) => {
    //console.log("Language changed to:", lang);
    setCurrentLang(lang);
    dayjs.locale(lang);
  };

  const themeConfig: ThemeConfig = {
    algorithm:
      currentTheme === "dark" ? theme.darkAlgorithm : theme.defaultAlgorithm,
    token: {
      colorPrimary: "#1677ff",
      fontFamily: "Kantumruy Pro, sans-serif",
    },
  };

  return (
    <>
      <ConfigProvider
        theme={themeConfig}
        locale={currentLang === "kmKH" ? kmKH : enUS}
      >
        <HappyProvider>
          <BrowserRouter>
            <Routes>
              <Route
                path="/"
                element={
                  <MainLayout
                    onThemeChange={onThemeChange}
                    currentTheme={currentTheme}
                    onLangChange={onLangChange}
                    currentLang={currentLang}
                  />
                }
              >
                <Route index element={<OverviewPage />} />
                {/* User Route */}
                <Route path="user_management/users" element={<UsersPage />} />
                <Route
                  path="school_management/regions"
                  element={<RegionsPage />}
                />
                <Route
                  path="school_management/provinces"
                  element={<ProvincesPage />}
                />
                <Route path="*" element={<div>Not Found 404</div>} />
              </Route>

              {/* Auth */}
              <Route
                path="/login"
                element={
                  <LoginPage
                    onThemeChange={onThemeChange}
                    currentTheme={currentTheme}
                    onLangChange={onLangChange}
                    currentLang={currentLang}
                  />
                }
              />
            </Routes>
          </BrowserRouter>
        </HappyProvider>
      </ConfigProvider>
    </>
  );
}

export default App;
