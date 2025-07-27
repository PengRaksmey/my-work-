import React from "react";
import {
  AlignLeftOutlined,
  NumberOutlined,
  CheckCircleOutlined,
  SelectOutlined,
  FileTextOutlined,
  CheckSquareOutlined,
} from "@ant-design/icons";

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
  const handleDragStart = (e: React.DragEvent, fieldType: FieldType) => {
    e.dataTransfer.setData("application/json", JSON.stringify(fieldType));
  };

  return (
    <div className="bg-white">
      <div className="border-b border-gray-200 pb-4 mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Question types</h3>
      </div>
      
      <div className="grid grid-cols-2 gap-3">
        {fieldTypes.map((field) => (
          <div
            key={field.type}
            draggable
            onDragStart={(e) => handleDragStart(e, field)}
            className="group relative p-4 border border-gray-200 rounded-lg cursor-move hover:border-blue-300 hover:shadow-md transition-all duration-200 bg-white hover:bg-blue-50"
          >
            <div className="flex flex-col items-center text-center space-y-2">
              <div className="text-2xl mb-1 group-hover:scale-110 transition-transform duration-200">
                {field.icon}
              </div>
              <div className="text-sm font-medium text-gray-900">
                {field.label}
              </div>
              <div className="text-xs text-gray-500 leading-tight">
                {field.description}
              </div>
            </div>
            
            {/* Drag indicator */}
            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
              <div className="flex space-x-1">
                <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
                <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
                <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
              </div>
              <div className="flex space-x-1 mt-1">
                <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
                <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
                <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
        <div className="text-sm text-gray-600 text-center">
          <div className="font-medium mb-1">💡 Tip</div>
          <div>Drag question types to add them to your form</div>
        </div>
      </div>
    </div>
  );
};

export default FieldPalette;
