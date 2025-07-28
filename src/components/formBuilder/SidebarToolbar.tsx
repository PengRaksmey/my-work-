import React from "react";
import { Button, Tooltip } from "antd";
import {
  PlusOutlined,
  FileTextOutlined,
  AppstoreAddOutlined,
} from "@ant-design/icons";
import { useAppSettings } from "../../contexts/useAppSettings";

interface SidebarToolbarProps {
  onAddQuestion?: () => void;
  onAddSubsection?: () => void;
  onAddSection?: () => void;
  selectedSectionIndex?: number | null;
  selectedSubsectionIndex?: number | null;
}

const SidebarToolbar: React.FC<SidebarToolbarProps> = ({
  onAddQuestion,
  onAddSubsection,
  onAddSection,
  selectedSectionIndex,
  selectedSubsectionIndex,
}) => {
  const { resolvedTheme } = useAppSettings();

  const toolbarItems = [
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
      key: "add-section",
      icon: <AppstoreAddOutlined />,
      tooltip: "Add section",
      onClick: onAddSection,
    },
  ];

  return (
    <div
      className={`items-center fixed right-30 top-1/2 transform -translate-y-1/2 z-50 flex flex-col gap-2 p-3 rounded-2xl shadow-2xl border backdrop-blur-md transition-all duration-300 ${
        resolvedTheme === "dark"
          ? "bg-slate-800/95 border-slate-700/50"
          : "bg-white/95 border-slate-200/50"
      }`}
      style={{
        minWidth: "60px",
      }}
    >
      {/* Section indicator */}
      {selectedSectionIndex !== null && selectedSectionIndex !== undefined && (
        <div
          className={`text-xs text-center py-1 px-2 rounded-lg mb-2 font-medium ${
            resolvedTheme === "dark"
              ? "bg-blue-900/30 text-blue-400 border border-blue-800/30"
              : "bg-blue-50 text-blue-600 border border-blue-200"
          }`}
        >
          {selectedSubsectionIndex !== null && selectedSubsectionIndex !== undefined 
            ? `Section ${selectedSectionIndex + 1}.${selectedSubsectionIndex + 1}`
            : `Section ${selectedSectionIndex + 1}`
          }
        </div>
      )}
      {toolbarItems.map((item) => (
        <Tooltip key={item.key} title={item.tooltip} placement="left">
          <Button
            type="text"
            icon={item.icon}
            onClick={item.onClick}
            className={`w-12 h-12 rounded-xl transition-all duration-200 flex items-center justify-center hover:scale-110 ${
              resolvedTheme === "dark"
                ? "hover:bg-slate-700/50 text-slate-300 hover:text-blue-400"
                : "hover:bg-slate-100 text-slate-600 hover:text-blue-600"
            }`}
            style={{
              fontSize: "18px",
            }}
          />
        </Tooltip>
      ))}
    </div>
  );
};

export default SidebarToolbar;
