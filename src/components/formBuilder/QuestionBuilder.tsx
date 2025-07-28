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
  MoreOutlined,
  CopyOutlined,
} from "@ant-design/icons";
import { useAppSettings } from "../../contexts/useAppSettings";
import type { Question, FormOption } from "../../api/formServices";
import {
  AlignJustify,
  CircleChevronDown,
  Disc2,
  GripVerticalIcon,
  SquareCheck,
  SquareSigma,
  TypeOutline,
} from "lucide-react";

const { TextArea } = Input;
const { Option } = Select;

interface QuestionBuilderProps {
  question: Question;
  index: number;
  onChange: (question: Question) => void;
  onDelete: () => void;
  dragHandleProps?: any;
  onShowToolbar?: (
    element: HTMLElement,
    context: "form" | "section" | "question",
    targetId: string
  ) => void;
  onHideToolbar?: () => void;
}

const QuestionBuilder: React.FC<QuestionBuilderProps> = ({
  question,
  index,
  onChange,
  onDelete,
  dragHandleProps,
  onShowToolbar,
  onHideToolbar,
}) => {
  const { resolvedTheme, themeConfig } = useAppSettings();
  const [isSelected, setIsSelected] = useState(false);
  const [showDescription, setShowDescription] = useState(
    !!question.description
  );

  // Get font sizes from themeConfig following app pattern
  const baseFontSize = themeConfig?.token?.fontSize || 16;
  const largeFontSize = (themeConfig?.token?.fontSizeLG || 18) + 2;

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

  const handleQuestionClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsSelected(true);
    if (onShowToolbar) {
      const questionElement = e.currentTarget as HTMLElement;
      onShowToolbar(
        questionElement,
        "question",
        `question-${question.id || index}`
      );
    }
  };

  const handleQuestionMouseEnter = (e: React.MouseEvent) => {
    if (onShowToolbar) {
      const questionElement = e.currentTarget as HTMLElement;
      onShowToolbar(
        questionElement,
        "question",
        `question-${question.id || index}`
      );
    }
  };

  const handleQuestionMouseLeave = () => {
    if (onHideToolbar) {
      onHideToolbar();
    }
  };

  return (
    <div
      data-toolbar-id={`question-${question.id || index}`}
      className={`rounded-xl border transition-all duration-300 mb-4 backdrop-blur-sm question-builder ${
        resolvedTheme === "dark"
          ? "bg-slate-800/90 border-slate-700/50 hover:border-slate-600/70 shadow-lg"
          : "bg-white/95 border-slate-200/50 hover:border-slate-300/70 shadow-md hover:shadow-lg"
      }`}
      onClick={handleQuestionClick}
      onMouseEnter={handleQuestionMouseEnter}
      onBlur={() => setIsSelected(false)}
      onMouseLeave={handleQuestionMouseLeave}
    >
      {/* Drag Handle */}
      <div className="flex">
        <div
          className={`flex items-center justify-center w-6 cursor-move rounded-l-xl transition-colors ${
            resolvedTheme === "dark"
              ? "bg-slate-700/80 hover:bg-slate-600/80 text-slate-400"
              : "bg-slate-100/80 hover:bg-slate-200/80 text-slate-500"
          }`}
          {...dragHandleProps}
        >
          <GripVerticalIcon className="text-xs" />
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
                className={`font-medium border-0 border-b-2 rounded-none shadow-none px-0 ${
                  resolvedTheme === "dark" ? "text-slate-100" : "text-slate-900"
                }`}
                style={{
                  fontSize: `${largeFontSize}px`,
                  background: "transparent",
                  borderBottomColor:
                    resolvedTheme === "dark" ? "#60a5fa" : "#3b82f6",
                }}
              />
              {showDescription && (
                <div className="mt-2">
                  <TextArea
                    value={question.description || ""}
                    onChange={(e) =>
                      updateQuestion("description", e.target.value)
                    }
                    placeholder="Description (optional)"
                    className={`border-0 resize-none shadow-none px-0 ${
                      resolvedTheme === "dark"
                        ? "text-slate-300"
                        : "text-slate-600"
                    }`}
                    style={{
                      fontSize: `${baseFontSize}px`,
                      background: "transparent",
                      borderBottomColor:
                        resolvedTheme === "dark" ? "#60a5fa" : "#3b82f6",
                    }}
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
                className={`w-50 rounded-lg ${
                  resolvedTheme === "dark"
                    ? "bg-slate-700/80 border-slate-600"
                    : "bg-white border-slate-300"
                }`}
                size="large"
                suffixIcon={null}
                style={{
                  borderRadius: "8px",
                }}
              >
                <Option value="text">
                  <div className="flex items-center gap-2">
                    <TypeOutline />
                    <span>Short answer</span>
                  </div>
                </Option>
                <Option value="textarea">
                  <div className="flex items-center gap-2">
                    <AlignJustify />
                    <span>Paragraph</span>
                  </div>
                </Option>
                <Option value="radio">
                  <div className="flex items-center gap-2">
                    <Disc2 />
                    <span>Multiple choice</span>
                  </div>
                </Option>
                <Option value="select_multiple">
                  <div className="flex items-center gap-2">
                    <SquareCheck />
                    <span>Checkboxes</span>
                  </div>
                </Option>
                <Option value="select_one">
                  <div className="flex items-center gap-2">
                    <CircleChevronDown />
                    <span>Dropdown</span>
                  </div>
                </Option>
                <Option value="number">
                  <div className="flex items-center gap-2">
                    <SquareSigma />
                    <span>Number</span>
                  </div>
                </Option>
              </Select>
            </div>
          </div>

          {/* Question Preview/Options */}
          <div className="mb-4">
            {/* Short Answer Preview */}
            {question.answer_type === "text" && (
              <div
                className={`border-b border-dotted py-2 ${
                  resolvedTheme === "dark"
                    ? "border-slate-600"
                    : "border-slate-300"
                }`}
              >
                <span
                  className={`text-sm ${
                    resolvedTheme === "dark"
                      ? "text-slate-400"
                      : "text-slate-500"
                  }`}
                >
                  Short answer text
                </span>
              </div>
            )}

            {/* Paragraph Preview */}
            {question.answer_type === "textarea" && (
              <div
                className={`border border-dotted rounded-lg p-3 h-20 ${
                  resolvedTheme === "dark"
                    ? "border-slate-600"
                    : "border-slate-300"
                }`}
              >
                <span
                  className={`text-sm ${
                    resolvedTheme === "dark"
                      ? "text-slate-400"
                      : "text-slate-500"
                  }`}
                >
                  Long answer text
                </span>
              </div>
            )}

            {/* Number Preview */}
            {question.answer_type === "number" && (
              <div
                className={`border-b border-dotted py-2 ${
                  resolvedTheme === "dark"
                    ? "border-slate-600"
                    : "border-slate-300"
                }`}
              >
                <span
                  className={`text-sm ${
                    resolvedTheme === "dark"
                      ? "text-slate-400"
                      : "text-slate-500"
                  }`}
                >
                  Number
                </span>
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
                        <div
                          className={`w-4 h-4 border-2 rounded-full ${
                            resolvedTheme === "dark"
                              ? "border-slate-500"
                              : "border-slate-400"
                          }`}
                        ></div>
                      )}
                      {question.answer_type === "select_multiple" && (
                        <div
                          className={`w-4 h-4 border-2 rounded ${
                            resolvedTheme === "dark"
                              ? "border-slate-500"
                              : "border-slate-400"
                          }`}
                        ></div>
                      )}
                      {question.answer_type === "select_one" && (
                        <span
                          className={`text-sm ${
                            resolvedTheme === "dark"
                              ? "text-slate-400"
                              : "text-slate-600"
                          }`}
                        >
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
                      className={`flex-1 border-0 border-b rounded-none shadow-none px-1 ${
                        resolvedTheme === "dark"
                          ? "text-slate-200"
                          : "text-slate-800"
                      }`}
                      style={{
                        background: "transparent",
                        borderBottomColor:
                          resolvedTheme === "dark" ? "#64748b" : "#cbd5e1",
                      }}
                    />

                    {/* Delete Option */}
                    <Button
                      type="text"
                      icon={<DeleteOutlined />}
                      size="small"
                      className={`opacity-0 group-hover:opacity-100 transition-all duration-200 rounded-lg ${
                        resolvedTheme === "dark"
                          ? "hover:bg-red-900/30 text-red-400"
                          : "hover:bg-red-50 text-red-500"
                      }`}
                      onClick={() => deleteOption(optionIndex)}
                    />
                  </div>
                ))}

                {/* Add Option */}
                <div className="flex items-center gap-3 mt-3">
                  <div className="flex items-center justify-center w-5 h-5">
                    {question.answer_type === "radio" && (
                      <div
                        className={`w-4 h-4 border-2 rounded-full ${
                          resolvedTheme === "dark"
                            ? "border-slate-500"
                            : "border-slate-400"
                        }`}
                      ></div>
                    )}
                    {question.answer_type === "select_multiple" && (
                      <div
                        className={`w-4 h-4 border-2 rounded ${
                          resolvedTheme === "dark"
                            ? "border-slate-500"
                            : "border-slate-400"
                        }`}
                      ></div>
                    )}
                    {question.answer_type === "select_one" && (
                      <span
                        className={`text-sm ${
                          resolvedTheme === "dark"
                            ? "text-slate-400"
                            : "text-slate-600"
                        }`}
                      >
                        {(question.options?.length || 0) + 1}.
                      </span>
                    )}
                  </div>
                  <Button
                    type="text"
                    icon={<PlusOutlined />}
                    onClick={addOption}
                    className={`px-1 transition-all duration-200 rounded-lg ${
                      resolvedTheme === "dark"
                        ? "text-blue-400 hover:bg-blue-900/20 hover:text-blue-300"
                        : "text-blue-600 hover:bg-blue-50 hover:text-blue-700"
                    }`}
                  >
                    Add option
                  </Button>
                </div>

                {/* Add "Other" option for radio and checkboxes */}
                {(question.answer_type === "radio" ||
                  question.answer_type === "select_multiple") && (
                  <div className="flex items-center gap-3 mt-2">
                    <div className="flex items-center justify-center w-5 h-5">
                      {question.answer_type === "radio" && (
                        <div
                          className={`w-4 h-4 border-2 rounded-full ${
                            resolvedTheme === "dark"
                              ? "border-slate-500"
                              : "border-slate-400"
                          }`}
                        ></div>
                      )}
                      {question.answer_type === "select_multiple" && (
                        <div
                          className={`w-4 h-4 border-2 rounded ${
                            resolvedTheme === "dark"
                              ? "border-slate-500"
                              : "border-slate-400"
                          }`}
                        ></div>
                      )}
                    </div>
                    <Button
                      type="text"
                      className={`px-1 transition-all duration-200 rounded-lg ${
                        resolvedTheme === "dark"
                          ? "text-emerald-400 hover:bg-emerald-900/20 hover:text-emerald-300"
                          : "text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700"
                      }`}
                    >
                      Add "Other"
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Bottom Toolbar */}
          <div
            className={`flex items-center justify-between pt-4 border-t ${
              resolvedTheme === "dark"
                ? "border-slate-700/50"
                : "border-slate-200/50"
            }`}
          >
            <div className="flex items-center gap-4">
              {/* Left side - empty now since add description moved to more options */}
            </div>

            <div className="flex items-center gap-2">
              {/* Required Toggle */}
              <div className="flex items-center gap-2 mr-4">
                <span
                  className={`text-sm ${
                    resolvedTheme === "dark"
                      ? "text-slate-300"
                      : "text-slate-700"
                  }`}
                >
                  Required
                </span>
                <Switch
                  size="small"
                  checked={question.is_required}
                  onChange={(checked) => updateQuestion("is_required", checked)}
                />
              </div>

              {/* Action Buttons */}
              <Tooltip title="Duplicate">
                <Button
                  type="text"
                  icon={<CopyOutlined />}
                  size="small"
                  className={`rounded-lg transition-all duration-200 ${
                    resolvedTheme === "dark"
                      ? "text-slate-400 hover:bg-slate-700/50 hover:text-slate-300"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-700"
                  }`}
                />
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
                  <Button
                    type="text"
                    icon={<DeleteOutlined />}
                    size="small"
                    className={`rounded-lg transition-all duration-200 ${
                      resolvedTheme === "dark"
                        ? "text-red-400 hover:bg-red-900/30 hover:text-red-300"
                        : "text-red-500 hover:bg-red-50 hover:text-red-600"
                    }`}
                  />
                </Popconfirm>
              </Tooltip>

              <Tooltip title="More options">
                <Dropdown
                  overlay={moreOptionsMenu}
                  trigger={["click"]}
                  placement="bottomRight"
                >
                  <Button
                    type="text"
                    icon={<MoreOutlined />}
                    size="small"
                    className={`rounded-lg transition-all duration-200 ${
                      resolvedTheme === "dark"
                        ? "text-slate-400 hover:bg-slate-700/50 hover:text-slate-300"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-700"
                    }`}
                  />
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
