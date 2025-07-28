import React from "react";
import {
  AlignLeftOutlined,
  NumberOutlined,
  CheckCircleOutlined,
  SelectOutlined,
  FileTextOutlined,
  CheckSquareOutlined,
} from "@ant-design/icons";
import { useAppSettings } from "../../contexts/useAppSettings";

interface FieldType {
  type: string;
  label: string;
  icon: React.ReactNode;
  description: string;
}

const fieldTypes: FieldType[] = [
  {
    type: "text",
    label: "Short answer",
    icon: <AlignLeftOutlined className="text-blue-500" />,
    description: "Single line text input",
  },
  {
    type: "textarea",
    label: "Paragraph",
    icon: <FileTextOutlined className="text-green-500" />,
    description: "Long form text input",
  },
  {
    type: "radio",
    label: "Multiple choice",
    icon: <CheckCircleOutlined className="text-purple-500" />,
    description: "Select one option from a set",
  },
  {
    type: "select_multiple",
    label: "Checkboxes",
    icon: <CheckSquareOutlined className="text-orange-500" />,
    description: "Multiple selections allowed",
  },
  {
    type: "select_one",
    label: "Dropdown",
    icon: <SelectOutlined className="text-indigo-500" />,
    description: "Single selection from dropdown",
  },
  {
    type: "number",
    label: "Number",
    icon: <NumberOutlined className="text-red-500" />,
    description: "Numeric input only",
  },
];

const FieldPalette: React.FC = () => {
  const { resolvedTheme, themeConfig } = useAppSettings();
  
  // Get font sizes from themeConfig following app pattern
  const baseFontSize = themeConfig?.token?.fontSize || 16;
  const largeFontSize = (themeConfig?.token?.fontSizeLG || 18) + 2;

  const handleDragStart = (e: React.DragEvent, fieldType: FieldType) => {
    e.dataTransfer.setData("application/json", JSON.stringify(fieldType));
  };

  return (
    <div className={`rounded-xl p-6 backdrop-blur-sm border ${
      resolvedTheme === "dark"
        ? "bg-slate-800/90 border-slate-700/50"
        : "bg-white/95 border-slate-200/50"
    }`}>
      <div className={`border-b pb-4 mb-6 ${
        resolvedTheme === "dark" ? "border-slate-700/50" : "border-slate-200/50"
      }`}>
        <h3 className={`font-semibold ${
          resolvedTheme === "dark" ? "text-slate-100" : "text-slate-900"
        }`} style={{ fontSize: `${largeFontSize}px` }}>Question types</h3>
      </div>
      
      <div className="grid grid-cols-2 gap-3">
        {fieldTypes.map((field) => (
          <div
            key={field.type}
            draggable
            onDragStart={(e) => handleDragStart(e, field)}
            className={`group relative p-4 border rounded-xl cursor-move transition-all duration-300 backdrop-blur-sm ${
              resolvedTheme === "dark"
                ? "border-slate-600/50 bg-slate-700/50 hover:border-blue-500/60 hover:bg-blue-900/30 hover:shadow-lg"
                : "border-slate-200/60 bg-white/80 hover:border-blue-400/60 hover:bg-blue-50/80 hover:shadow-md"
            }`}
          >
            <div className="flex flex-col items-center text-center space-y-2">
              <div className="text-2xl mb-1 group-hover:scale-110 transition-transform duration-200">
                {field.icon}
              </div>
              <div className={`text-sm font-medium ${
                resolvedTheme === "dark" ? "text-slate-200" : "text-slate-900"
              }`}>
                {field.label}
              </div>
              <div className={`text-xs leading-tight ${
                resolvedTheme === "dark" ? "text-slate-400" : "text-slate-500"
              }`}>
                {field.description}
              </div>
            </div>
            
            {/* Drag indicator */}
            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
              <div className="flex space-x-1">
                <div className={`w-1 h-1 rounded-full ${
                  resolvedTheme === "dark" ? "bg-slate-500" : "bg-slate-400"
                }`}></div>
                <div className={`w-1 h-1 rounded-full ${
                  resolvedTheme === "dark" ? "bg-slate-500" : "bg-slate-400"
                }`}></div>
                <div className={`w-1 h-1 rounded-full ${
                  resolvedTheme === "dark" ? "bg-slate-500" : "bg-slate-400"
                }`}></div>
              </div>
              <div className="flex space-x-1 mt-1">
                <div className={`w-1 h-1 rounded-full ${
                  resolvedTheme === "dark" ? "bg-slate-500" : "bg-slate-400"
                }`}></div>
                <div className={`w-1 h-1 rounded-full ${
                  resolvedTheme === "dark" ? "bg-slate-500" : "bg-slate-400"
                }`}></div>
                <div className={`w-1 h-1 rounded-full ${
                  resolvedTheme === "dark" ? "bg-slate-500" : "bg-slate-400"
                }`}></div>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      <div className={`mt-6 p-4 rounded-xl border backdrop-blur-sm ${
        resolvedTheme === "dark"
          ? "bg-slate-700/50 border-slate-600/50"
          : "bg-slate-50/80 border-slate-200/60"
      }`}>
        <div className={`text-sm text-center ${
          resolvedTheme === "dark" ? "text-slate-300" : "text-slate-600"
        }`}>
          <div className="font-medium mb-1">💡 Tip</div>
          <div>Drag question types to add them to your form</div>
        </div>
      </div>
    </div>
  );
};

export default FieldPalette;
