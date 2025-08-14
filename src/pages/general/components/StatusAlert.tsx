import React from "react";
import { Alert } from "antd";

interface StatusAlertProps {
  type: "success" | "error";
  message: string;
  onClose?: () => void;
  resolvedTheme: "light" | "dark" | "auto";
  fontFamily?: string;
  fontSizePx?: string;
}

const StatusAlert: React.FC<StatusAlertProps> = ({
  type,
  message,
  onClose,
  resolvedTheme,
  fontFamily,
  fontSizePx = "18px",
}) => {
  const isDark = resolvedTheme === "dark";

  return (
    <Alert
      message={message}
      type={type}
      showIcon
      closable={!!onClose}
      onClose={onClose}
      style={{
        fontFamily,
        fontSize: fontSizePx,
        backgroundColor: isDark
          ? type === "success"
            ? "rgba(0, 128, 0, 0.15)"
            : "rgba(255, 0, 0, 0.15)"
          : undefined,
        color: isDark ? "#d9d9d9" : undefined,
      }}
    />
  );
};

export default StatusAlert;
