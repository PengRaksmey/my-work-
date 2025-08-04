import React from "react";
import { Input, Button, Space } from "antd";
import { DeleteOutlined, DragOutlined } from "@ant-design/icons";
import { useAppSettings } from "../../contexts/useAppSettings";
import type { FormOption } from "../../api/formServices";

interface OptionBuilderProps {
  option: FormOption;
  index: number;
  onChange: (option: FormOption) => void;
  onDelete: () => void;
}

const OptionBuilder: React.FC<OptionBuilderProps> = ({
  option,
  index,
  onChange,
  onDelete,
}) => {
  const { resolvedTheme, themeConfig } = useAppSettings();
  
  // Get font sizes from themeConfig following app pattern
  const baseFontSize = themeConfig?.token?.fontSize || 16;
  const updateOption = (field: keyof FormOption, value: any) => {
    onChange({
      ...option,
      [field]: value,
    });
  };

  // Auto-generate value from option text
  const handleTextChange = (text: string) => {
    updateOption("option_text", text);
    // Generate a clean value from the text
    const cleanValue = text
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "_")
      .replace(/_+/g, "_");
    updateOption("value", cleanValue || `option_${index + 1}`);
  };

  return (
    <div className={`flex items-center gap-2 p-2 border rounded-lg transition-all duration-200 ${
      resolvedTheme === "dark"
        ? "border-slate-600/50 bg-slate-700/50"
        : "border-slate-200/60 bg-slate-50/80"
    }`}>
      <DragOutlined className={`cursor-move ${
        resolvedTheme === "dark" ? "text-slate-500" : "text-slate-400"
      }`} />

      <div className="flex-1 space-y-1">
        <Input
          value={option.option_text}
          onChange={(e) => handleTextChange(e.target.value)}
          placeholder={`Option ${index + 1}`}
          size="small"
          className={`${
            resolvedTheme === "dark"
              ? "bg-slate-800/50 border-slate-600 text-slate-200"
              : "bg-white border-slate-300 text-slate-800"
          }`}
        />
        <Input
          value={option.value}
          onChange={(e) => updateOption("value", e.target.value)}
          placeholder="value"
          size="small"
          className={`text-xs ${
            resolvedTheme === "dark"
              ? "bg-slate-800/50 border-slate-600 text-slate-300"
              : "bg-white border-slate-300 text-slate-600"
          }`}
        />
      </div>

      <Button
        type="text"
        icon={<DeleteOutlined />}
        onClick={onDelete}
        size="small"
        danger
        className={`rounded-lg transition-all duration-200 ${
          resolvedTheme === "dark"
            ? "hover:bg-red-900/30 text-red-400"
            : "hover:bg-red-50 text-red-500"
        }`}
      />
    </div>
  );
};

export default OptionBuilder;
