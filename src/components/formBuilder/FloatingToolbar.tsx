import React, { useState, useEffect } from "react";
import { Button, Tooltip } from "antd";
import {
  PlusOutlined,
  FileTextOutlined,
  AppstoreAddOutlined,
  CopyOutlined,
  DeleteOutlined,
  MoreOutlined,
} from "@ant-design/icons";
import { useAppSettings } from "../../contexts/useAppSettings";

interface FloatingToolbarProps {
  position: { x: number; y: number } | null;
  context: "form" | "section" | "question" | null;
  onAddQuestion?: () => void;
  onAddSection?: () => void;
  onAddSubsection?: () => void;
  onDuplicate?: () => void;
  onDelete?: () => void;
  onMoreOptions?: () => void;
  onToolbarHover?: () => void;
}

const FloatingToolbar: React.FC<FloatingToolbarProps> = ({
  position,
  context,
  onAddQuestion,
  onAddSection,
  onAddSubsection,
  onDuplicate,
  onDelete,
  onMoreOptions,
  onToolbarHover,
}) => {
  const { resolvedTheme } = useAppSettings();
  const [isVisible, setIsVisible] = useState(false);
  const [animatedPosition, setAnimatedPosition] = useState(position);

  useEffect(() => {
    if (position) {
      setIsVisible(true);
      setAnimatedPosition(position);
    } else {
      setIsVisible(false);
    }
  }, [position]);

  if (!isVisible || !animatedPosition) {
    return null;
  }

  const getButtons = () => {
    switch (context) {
      case "form":
        return [
          {
            key: "add-section",
            icon: <AppstoreAddOutlined />,
            tooltip: "Add section",
            onClick: onAddSection,
          },
        ];
      case "section":
        return [
          {
            key: "add-question",
            icon: <PlusOutlined />,
            tooltip: "Add question",
            onClick: onAddQuestion,
          },
          {
            key: "add-subsection",
            icon: <FileTextOutlined />,
            tooltip: "Add subsection",
            onClick: onAddSubsection,
          },
          {
            key: "duplicate",
            icon: <CopyOutlined />,
            tooltip: "Duplicate section",
            onClick: onDuplicate,
          },
          {
            key: "delete",
            icon: <DeleteOutlined />,
            tooltip: "Delete section",
            onClick: onDelete,
            danger: true,
          },
        ];
      case "question":
        return [
          {
            key: "add-question",
            icon: <PlusOutlined />,
            tooltip: "Add question",
            onClick: onAddQuestion,
          },
          {
            key: "duplicate",
            icon: <CopyOutlined />,
            tooltip: "Duplicate question",
            onClick: onDuplicate,
          },
          {
            key: "delete",
            icon: <DeleteOutlined />,
            tooltip: "Delete question",
            onClick: onDelete,
            danger: true,
          },
          {
            key: "more",
            icon: <MoreOutlined />,
            tooltip: "More options",
            onClick: onMoreOptions,
          },
        ];
      default:
        return [];
    }
  };

  const buttons = getButtons();

  return (
    <div
      className={`fixed z-50 transition-all duration-200 ease-out ${
        isVisible ? "opacity-100 scale-100" : "opacity-0 scale-95"
      }`}
      style={{
        left: animatedPosition.x,
        top: animatedPosition.y,
        transform: context === "form" ? "translateX(-50%)" : "translateX(0)",
        pointerEvents: isVisible ? "auto" : "none",
      }}
      onMouseEnter={() => {
        // Keep toolbar visible when hovering over it
        if (onToolbarHover) {
          onToolbarHover();
        }
      }}
    >
      <div
        className={`flex flex-col gap-1 p-2 rounded-xl shadow-2xl border backdrop-blur-md ${
          resolvedTheme === "dark"
            ? "bg-slate-800/95 border-slate-700/50"
            : "bg-white/95 border-slate-200/50"
        }`}
        style={{
          minWidth: "48px",
          willChange: "transform",
        }}
      >
        {buttons.map((button) => (
          <Tooltip key={button.key} title={button.tooltip} placement="right">
            <Button
              type="text"
              icon={button.icon}
              onClick={button.onClick}
              danger={button.danger}
              className={`w-10 h-10 rounded-lg transition-all duration-200 flex items-center justify-center ${
                button.danger
                  ? resolvedTheme === "dark"
                    ? "hover:bg-red-900/30 text-red-400"
                    : "hover:bg-red-50 text-red-500"
                  : resolvedTheme === "dark"
                  ? "hover:bg-slate-700/50 text-slate-300"
                  : "hover:bg-slate-100 text-slate-600"
              }`}
            />
          </Tooltip>
        ))}
      </div>
    </div>
  );
};

export default FloatingToolbar;