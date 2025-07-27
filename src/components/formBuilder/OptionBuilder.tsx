import React from "react";
import { Input, Button, Space } from "antd";
import { DeleteOutlined, DragOutlined } from "@ant-design/icons";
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
    <div className="flex items-center gap-2 p-2 border border-gray-200 rounded bg-gray-50">
      <DragOutlined className="text-gray-400 cursor-move" />

      <div className="flex-1 space-y-1">
        <Input
          value={option.option_text}
          onChange={(e) => handleTextChange(e.target.value)}
          placeholder={`Option ${index + 1}`}
          size="small"
        />
        <Input
          value={option.value}
          onChange={(e) => updateOption("value", e.target.value)}
          placeholder="value"
          size="small"
          className="text-xs"
        />
      </div>

      <Button
        type="text"
        icon={<DeleteOutlined />}
        onClick={onDelete}
        size="small"
        danger
      />
    </div>
  );
};

export default OptionBuilder;
