import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { AppSettingsProvider } from "./contexts/AppSettingsProvider.tsx";
import "./i18n/i18n";
import { ConfigProvider } from 'antd';

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ConfigProvider>
      <AppSettingsProvider>
        <App />

      </AppSettingsProvider>
    </ConfigProvider>
  </StrictMode>
);
