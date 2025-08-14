import React from "react";
import { Spin } from "antd";

interface LoadingPanelProps {
  resolvedTheme: "light" | "dark" | "auto";
  fontFamily?: string;
  fontSizePx?: string;
}

const LoadingPanel: React.FC<LoadingPanelProps> = ({
  resolvedTheme,
  fontFamily,
  fontSizePx = "16px",
}) => {
  const isDark = resolvedTheme === "dark";

  return (
    <div
      className={`flex justify-center items-center h-64 rounded-xl shadow-md ${
        isDark ? "bg-gray-800" : "bg-white"
      }`}
      style={{ fontFamily }}
    >
      <div className="flex flex-col items-center">
        <Spin size="large" />
        <span
          className={`mt-2 ${isDark ? "text-gray-200" : "text-gray-600"}`}
          style={{ fontSize: fontSizePx }}
        >
          កំពុងផ្ទុកទិន្នន័យ...
        </span>
      </div>
    </div>
  );
};

export default LoadingPanel;
