import React, { useState } from "react";
import {
  Input,
  Select,
  Switch,
  Button,
  Dropdown,
  Menu,
  Tooltip,
  Popconfirm,
} from "antd";
import {
  DeleteOutlined,
  PlusOutlined,
  DragOutlined,
  MoreOutlined,
  CopyOutlined,
} from "@ant-design/icons";
import type { Question, FormOption } from "../../api/formServices";

const { TextArea } = Input;
const { Option } = Select;

interface QuestionBuilderProps {
  question: Question;
  index: number;
  onChange: (question: Question) => void;
  onDelete: () => void;
  dragHandleProps?: any;
}

const QuestionBuilder: React.FC<QuestionBuilderProps> = ({
  question,
  index,
  onChange,
  onDelete,
  dragHandleProps,
}) => {
  const [isSelected, setIsSelected] = useState(false);
  const [showDescription, setShowDescription] = useState(!!question.description);

  const updateQuestion = (field: keyof Question, value: any) => {
    onChange({
      ...question,
      [field]: value,
    });
  };

  const addOption = () => {
    const newOption: FormOption = {
      option_text: `Option ${(question.options?.length || 0) + 1}`,
      value: `option${(question.options?.length || 0) + 1}`,
      sort_order: (question.options?.length || 0) + 1,
    };

    onChange({
      ...question,
      options: [...(question.options || []), newOption],
    });
  };

  const updateOption = (optionIndex: number, updatedOption: FormOption) => {
    const updatedOptions =
      question.options?.map((opt, i) =>
        i === optionIndex ? updatedOption : opt
      ) || [];

    onChange({
      ...question,
      options: updatedOptions,
    });
  };

  const deleteOption = (optionIndex: number) => {
    const updatedOptions =
      question.options?.filter((_, i) => i !== optionIndex) || [];

    onChange({
      ...question,
      options: updatedOptions,
    });
  };

  const hasOptions = ["select_one", "radio", "select_multiple"].includes(
    question.answer_type
  );

  const getFieldTypeIcon = (type: string) => {
    const icons: Record<string, string> = {
      text: "📝",
      textarea: "📄",
      number: "🔢",
      select_one: "📋",
      radio: "🔘",
      select_multiple: "☑️",
    };
    return icons[type] || "❓";
  };

  const moreOptionsMenu = (
    <Menu
      items={[
        {
          key: "add-description",
          label: showDescription ? "Remove description" : "Add description",
          onClick: () => {
            if (showDescription) {
              // Hide description and clear it
              setShowDescription(false);
              updateQuestion("description", undefined);
            } else {
              // Show description and initialize it
              setShowDescription(true);
              if (question.description === undefined) {
                updateQuestion("description", "");
              }
            }
          },
        },
      ]}
    />
  );

  return (
    <div
      className={`bg-white rounded-lg border transition-all duration-200 mb-4 ${
        isSelected
          ? "border-blue-500 shadow-md"
          : "border-gray-200 hover:border-gray-300"
      }`}
      onClick={() => setIsSelected(true)}
      onBlur={() => setIsSelected(false)}
    >
      {/* Drag Handle */}
      <div className="flex">
        <div
          className="flex items-center justify-center w-6 bg-gray-50 hover:bg-gray-100 cursor-move rounded-l-lg"
          {...dragHandleProps}
        >
          <DragOutlined className="text-gray-400 text-xs" />
        </div>

        {/* Main Content */}
        <div className="flex-1 p-6">
          {/* Question Header */}
          <div className="flex items-start gap-4 mb-4">
            {/* Question Text Input */}
            <div className="flex-1">
              <Input
                value={question.question_text}
                onChange={(e) =>
                  updateQuestion("question_text", e.target.value)
                }
                placeholder="Question"
                className="text-lg font-medium border-0 border-b-2 border-gray-200 hover:border-gray-300 focus:border-blue-500 rounded-none shadow-none px-0"
                style={{ fontSize: "16px" }}
              />
              {showDescription && (
                <div className="mt-2">
                  <TextArea
                    value={question.description || ""}
                    onChange={(e) =>
                      updateQuestion("description", e.target.value)
                    }
                    placeholder="Description (optional)"
                    className="text-sm text-gray-600 border-0 resize-none shadow-none px-0"
                    autoSize={{ minRows: 1, maxRows: 3 }}
                  />
                </div>
              )}
            </div>

            {/* Question Type Selector */}
            <div className="flex items-center gap-2">
              <Select
                value={question.answer_type}
                onChange={(value) => updateQuestion("answer_type", value)}
                className="w-40"
                size="small"
                suffixIcon={null}
                style={{
                  borderRadius: "8px",
                  border: "1px solid #e5e7eb",
                }}
              >
                <Option value="text">
                  <div className="flex items-center gap-2">
                    <span>📝</span> Short answer
                  </div>
                </Option>
                <Option value="textarea">
                  <div className="flex items-center gap-2">
                    <span>📄</span> Paragraph
                  </div>
                </Option>
                <Option value="radio">
                  <div className="flex items-center gap-2">
                    <span>🔘</span> Multiple choice
                  </div>
                </Option>
                <Option value="select_multiple">
                  <div className="flex items-center gap-2">
                    <span>☑️</span> Checkboxes
                  </div>
                </Option>
                <Option value="select_one">
                  <div className="flex items-center gap-2">
                    <span>📋</span> Dropdown
                  </div>
                </Option>
                <Option value="number">
                  <div className="flex items-center gap-2">
                    <span>🔢</span> Number
                  </div>
                </Option>
              </Select>
            </div>
          </div>

          {/* Question Preview/Options */}
          <div className="mb-4">
            {/* Short Answer Preview */}
            {question.answer_type === "text" && (
              <div className="border-b border-dotted border-gray-300 py-2">
                <span className="text-gray-400 text-sm">Short answer text</span>
              </div>
            )}

            {/* Paragraph Preview */}
            {question.answer_type === "textarea" && (
              <div className="border border-dotted border-gray-300 rounded p-3 h-20">
                <span className="text-gray-400 text-sm">Long answer text</span>
              </div>
            )}

            {/* Number Preview */}
            {question.answer_type === "number" && (
              <div className="border-b border-dotted border-gray-300 py-2">
                <span className="text-gray-400 text-sm">Number</span>
              </div>
            )}

            {/* Multiple Choice Options */}
            {hasOptions && (
              <div className="space-y-2">
                {question.options?.map((option, optionIndex) => (
                  <div
                    key={option.id || optionIndex}
                    className="flex items-center gap-3 group"
                  >
                    {/* Option Icon */}
                    <div className="flex items-center justify-center w-5 h-5">
                      {question.answer_type === "radio" && (
                        <div className="w-4 h-4 border-2 border-gray-300 rounded-full"></div>
                      )}
                      {question.answer_type === "select_multiple" && (
                        <div className="w-4 h-4 border-2 border-gray-300"></div>
                      )}
                      {question.answer_type === "select_one" && (
                        <span className="text-gray-400 text-sm">
                          {optionIndex + 1}.
                        </span>
                      )}
                    </div>

                    {/* Option Text */}
                    <Input
                      value={option.option_text}
                      onChange={(e) =>
                        updateOption(optionIndex, {
                          ...option,
                          option_text: e.target.value,
                        })
                      }
                      placeholder={`Option ${optionIndex + 1}`}
                      className="flex-1 border-0 border-b border-gray-200 hover:border-gray-300 focus:border-blue-500 rounded-none shadow-none px-1"
                    />

                    {/* Delete Option */}
                    <Button
                      type="text"
                      icon={<DeleteOutlined />}
                      size="small"
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => deleteOption(optionIndex)}
                    />
                  </div>
                ))}

                {/* Add Option */}
                <div className="flex items-center gap-3 mt-3">
                  <div className="flex items-center justify-center w-5 h-5">
                    {question.answer_type === "radio" && (
                      <div className="w-4 h-4 border-2 border-gray-300 rounded-full"></div>
                    )}
                    {question.answer_type === "select_multiple" && (
                      <div className="w-4 h-4 border-2 border-gray-300"></div>
                    )}
                    {question.answer_type === "select_one" && (
                      <span className="text-gray-400 text-sm">
                        {(question.options?.length || 0) + 1}.
                      </span>
                    )}
                  </div>
                  <Button
                    type="text"
                    icon={<PlusOutlined />}
                    onClick={addOption}
                    className="text-gray-500 hover:text-blue-500 px-1"
                  >
                    Add option
                  </Button>
                </div>

                {/* Add "Other" option for radio and checkboxes */}
                {(question.answer_type === "radio" ||
                  question.answer_type === "select_multiple") && (
                  <div className="flex items-center gap-3 mt-2 text-gray-500">
                    <div className="flex items-center justify-center w-5 h-5">
                      {question.answer_type === "radio" && (
                        <div className="w-4 h-4 border-2 border-gray-300 rounded-full"></div>
                      )}
                      {question.answer_type === "select_multiple" && (
                        <div className="w-4 h-4 border-2 border-gray-300"></div>
                      )}
                    </div>
                    <Button
                      type="text"
                      className="text-gray-500 hover:text-blue-500 px-1"
                    >
                      Add "Other"
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Bottom Toolbar */}
          <div className="flex items-center justify-between pt-4 border-t border-gray-100">
            <div className="flex items-center gap-4">
              {/* Left side - empty now since add description moved to more options */}
            </div>

            <div className="flex items-center gap-2">
              {/* Required Toggle */}
              <div className="flex items-center gap-2 mr-4">
                <span className="text-sm text-gray-600">Required</span>
                <Switch
                  size="small"
                  checked={question.is_required}
                  onChange={(checked) => updateQuestion("is_required", checked)}
                />
              </div>

              {/* Action Buttons */}
              <Tooltip title="Duplicate">
                <Button type="text" icon={<CopyOutlined />} size="small" />
              </Tooltip>

              <Tooltip title="Delete">
                <Popconfirm
                  title="Delete this question?"
                  description="This action cannot be undone."
                  onConfirm={onDelete}
                  okText="Delete"
                  cancelText="Cancel"
                  okButtonProps={{ danger: true }}
                >
                  <Button type="text" icon={<DeleteOutlined />} size="small" />
                </Popconfirm>
              </Tooltip>

              <Tooltip title="More options">
                <Dropdown
                  overlay={moreOptionsMenu}
                  trigger={["click"]}
                  placement="bottomRight"
                >
                  <Button type="text" icon={<MoreOutlined />} size="small" />
                </Dropdown>
              </Tooltip>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuestionBuilder;
