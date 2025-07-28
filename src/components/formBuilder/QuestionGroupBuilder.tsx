import React, { useState } from "react";
import { Card, Input, Button, Popconfirm, Space, Collapse } from "antd";
import { PlusOutlined, DeleteOutlined } from "@ant-design/icons";
import { useAppSettings } from "../../contexts/useAppSettings";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
// DndContext is now handled by the parent FormBuilder
import type { QuestionGroup, Question } from "../../api/formServices";
import QuestionBuilder from "./QuestionBuilder";
import { motion, AnimatePresence } from "framer-motion";
import { GripVerticalIcon } from "lucide-react";

const { TextArea } = Input;

interface QuestionGroupBuilderProps {
  questionGroup: QuestionGroup;
  index: number;
  onChange: (questionGroup: QuestionGroup) => void;
  onDelete: () => void;
  onAddNestedGroup?: (parentGroup: QuestionGroup) => void;
  level?: number;
  onSelect?: (element: HTMLElement, parentIndex?: number, childIndex?: number) => void;
  isSelected?: boolean;
  selectedSubsectionIndex?: number | null;
  dragHandleProps?: Record<string, unknown>;
}

const QuestionGroupBuilder: React.FC<QuestionGroupBuilderProps> = ({
  questionGroup,
  index,
  onChange,
  onDelete,
  onAddNestedGroup,
  level = 0,
  onSelect,
  isSelected = false,
  selectedSubsectionIndex,
  dragHandleProps,
}) => {
  const { resolvedTheme, themeConfig } = useAppSettings();

  // Get font sizes from themeConfig following app pattern
  const baseFontSize = themeConfig?.token?.fontSize || 16;
  const largeFontSize = (themeConfig?.token?.fontSizeLG || 18) + 2;

  const [editingTitle, setEditingTitle] = useState(false);
  const [editingDescription, setEditingDescription] = useState(false);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: questionGroup.id || `group-${index}`,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  // Title handlers
  const handleTitleClick = () => {
    setEditingTitle(true);
  };

  const handleTitleBlur = () => {
    setEditingTitle(false);
  };

  const handleTitleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      setEditingTitle(false);
    }
  };

  const handleTitleChange = (value: string) => {
    onChange({
      ...questionGroup,
      title: value,
    });
  };

  // Description handlers
  const handleDescriptionClick = () => {
    setEditingDescription(true);
  };

  const handleDescriptionBlur = () => {
    setEditingDescription(false);
  };

  const handleDescriptionKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      setEditingDescription(false);
    }
  };

  const handleDescriptionChange = (value: string) => {
    onChange({
      ...questionGroup,
      description: value,
    });
  };

  const addQuestion = (e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
    }
    const newQuestion: Question = {
      question_text: "New Question",
      description: "",
      answer_type: "text",
      is_required: false,
      sort_order: (questionGroup.questions?.length || 0) + 1,
      options: [],
    };

    onChange({
      ...questionGroup,
      questions: [...(questionGroup.questions || []), newQuestion],
    });
  };

  const updateQuestion = (questionIndex: number, updatedQuestion: Question) => {
    const updatedQuestions =
      questionGroup.questions?.map((q, i) =>
        i === questionIndex ? updatedQuestion : q
      ) || [];

    onChange({
      ...questionGroup,
      questions: updatedQuestions,
    });
  };

  const deleteQuestion = (questionIndex: number) => {
    const updatedQuestions =
      questionGroup.questions?.filter((_, i) => i !== questionIndex) || [];

    onChange({
      ...questionGroup,
      questions: updatedQuestions,
    });
  };

  const addNestedGroup = (e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
    }
    // Handle adding nested group internally, don't use the shared onAddNestedGroup
    const newNestedGroup: QuestionGroup = {
      parent_id: questionGroup.id,
      title: "New Subsection",
      description: "",
      sort_order: (questionGroup.children?.length || 0) + 1,
      questions: [],
      children: [],
    };

    // Update this section through onChange to add the nested group
    onChange({
      ...questionGroup,
      children: [...(questionGroup.children || []), newNestedGroup],
    });
  };

  const updateNestedGroup = (
    nestedIndex: number,
    updatedNestedGroup: QuestionGroup
  ) => {
    const updatedChildren =
      questionGroup.children?.map((child, i) =>
        i === nestedIndex ? updatedNestedGroup : child
      ) || [];

    onChange({
      ...questionGroup,
      children: updatedChildren,
    });
  };

  const deleteNestedGroup = (nestedIndex: number) => {
    const updatedChildren =
      questionGroup.children?.filter((_, i) => i !== nestedIndex) || [];

    onChange({
      ...questionGroup,
      children: updatedChildren,
    });
  };

  // Remove the local drag handlers since they're now handled by the parent FormBuilder

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();

    try {
      const fieldData = JSON.parse(e.dataTransfer.getData("application/json"));

      if (fieldData.type) {
        const newQuestion: Question = {
          question_text: `New ${fieldData.label}`,
          description: "",
          answer_type: fieldData.type,
          is_required: false,
          sort_order: (questionGroup.questions?.length || 0) + 1,
          options: ["select_one", "radio", "select_multiple"].includes(
            fieldData.type
          )
            ? [
                { option_text: "Option 1", value: "option1", sort_order: 1 },
                { option_text: "Option 2", value: "option2", sort_order: 2 },
              ]
            : [],
        };

        onChange({
          ...questionGroup,
          questions: [...(questionGroup.questions || []), newQuestion],
        });
      }
    } catch (error) {
      console.error("Error parsing dropped data:", error);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleSectionClick = (e: React.MouseEvent) => {
    // Handle section selection for both main sections and subsections
    if (onSelect) {
      e.stopPropagation();
      const element = e.currentTarget as HTMLElement;
      // For any level, call onSelect - the parent will pass the correct indices
      onSelect(element);
    }
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} className="relative">
      <Card
        className={`mb-6 shadow-lg border hover:shadow-xl transition-all duration-300 rounded-xl question-group-builder cursor-pointer ${
          isSelected
            ? resolvedTheme === "dark"
              ? "bg-blue-900/30 border-blue-500/70 backdrop-blur-sm ring-2 ring-blue-500/50"
              : "bg-blue-50/80 border-blue-400/70 backdrop-blur-sm ring-2 ring-blue-400/50"
            : resolvedTheme === "dark"
            ? "bg-slate-800/90 border-slate-700/50 backdrop-blur-sm"
            : "bg-white/95 border-slate-200/50 backdrop-blur-sm"
        }`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onClick={handleSectionClick}
        title={
          <div className="space-y-3 py-2">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4 flex-1">
                <div
                  {...(dragHandleProps || listeners)}
                  className={`cursor-move p-2 rounded-lg transition-colors ${
                    resolvedTheme === "dark"
                      ? "hover:bg-slate-700/50 text-slate-400"
                      : "hover:bg-slate-100/50 text-slate-500"
                  }`}
                >
                  <GripVerticalIcon className="text-lg" />
                </div>
                <div className="flex-1 min-w-0">
                  {editingTitle ? (
                    <Input
                      value={questionGroup.title}
                      onChange={(e) => handleTitleChange(e.target.value)}
                      onBlur={handleTitleBlur}
                      onKeyDown={handleTitleKeyDown}
                      className="font-semibold"
                      style={{
                        fontSize: `${largeFontSize}px`,
                        fontWeight: "600",
                        background: "transparent",
                        border: "none",
                        boxShadow: "none",
                        padding: "8px 0",
                        borderBottom: `2px solid ${
                          resolvedTheme === "dark" ? "#60a5fa" : "#3b82f6"
                        }`,
                      }}
                      autoFocus
                    />
                  ) : (
                    <h3
                      className={`font-semibold cursor-pointer py-2 px-3 rounded-lg transition-all ${
                        resolvedTheme === "dark"
                          ? "hover:bg-gray-700 text-gray-100"
                          : "hover:bg-gray-50 text-gray-900"
                      }`}
                      onClick={handleTitleClick}
                      style={{
                        fontSize: `${largeFontSize}px`,
                        minHeight: "32px",
                        display: "flex",
                        alignItems: "center",
                        margin: 0,
                      }}
                    >
                      {questionGroup.title}
                    </h3>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1 ml-4">
                <span
                  className={`text-xs px-3 py-1 rounded-full backdrop-blur-sm border ${
                    resolvedTheme === "dark"
                      ? "bg-slate-700/80 text-slate-300 border-slate-600/50"
                      : "bg-slate-100/80 text-slate-600 border-slate-300/50"
                  }`}
                >
                  {questionGroup.questions?.length || 0} questions
                </span>
                <Space size="small">
                  <Button
                    type="text"
                    icon={<PlusOutlined />}
                    onClick={(e) => addQuestion(e)}
                    size="small"
                    className={`rounded-lg transition-all duration-200 ${
                      resolvedTheme === "dark"
                        ? "hover:bg-blue-800/30 text-blue-400 border border-blue-800/20 hover:border-blue-600/40"
                        : "hover:bg-blue-50 text-blue-600 border border-blue-200/50 hover:border-blue-400/60"
                    }`}
                  >
                    Question
                  </Button>
                  {level < 2 && onAddNestedGroup && (
                    <Button
                      type="text"
                      icon={<PlusOutlined />}
                      onClick={(e) => addNestedGroup(e)}
                      size="small"
                      className={`rounded-lg transition-all duration-200 ${
                        resolvedTheme === "dark"
                          ? "hover:bg-emerald-800/30 text-emerald-400 border border-emerald-800/20 hover:border-emerald-600/40"
                          : "hover:bg-emerald-50 text-emerald-600 border border-emerald-200/50 hover:border-emerald-400/60"
                      }`}
                    >
                      Subsection
                    </Button>
                  )}
                  <Popconfirm
                    title="Delete this section?"
                    description="This action cannot be undone."
                    onConfirm={onDelete}
                    okText="Delete"
                    cancelText="Cancel"
                    okButtonProps={{ danger: true }}
                  >
                    <Button
                      type="text"
                      icon={<DeleteOutlined />}
                      danger
                      size="small"
                      className={`rounded-lg transition-all duration-200 ${
                        resolvedTheme === "dark"
                          ? "hover:bg-red-900/30 text-red-400 border border-red-900/20 hover:border-red-600/40"
                          : "hover:bg-red-50 text-red-500 border border-red-200/50 hover:border-red-400/60"
                      }`}
                    />
                  </Popconfirm>
                </Space>
              </div>
            </div>

            {/* Description below title */}
            <div className="ml-14 -mt-1">
              {editingDescription ? (
                <TextArea
                  value={questionGroup.description || ""}
                  onChange={(e) => handleDescriptionChange(e.target.value)}
                  onBlur={handleDescriptionBlur}
                  onKeyDown={handleDescriptionKeyDown}
                  placeholder="Description (optional)"
                  className={
                    resolvedTheme === "dark" ? "text-gray-300" : "text-gray-600"
                  }
                  style={{
                    fontSize: `${baseFontSize}px`,
                    background: "transparent",
                    border: "none",
                    boxShadow: "none",
                    padding: "4px 0",
                    borderBottom: `1px solid ${
                      resolvedTheme === "dark" ? "#60a5fa" : "#3b82f6"
                    }`,
                    resize: "none",
                  }}
                  autoSize={{ minRows: 1, maxRows: 3 }}
                  autoFocus
                />
              ) : (
                <p
                  className={`cursor-pointer py-1 px-3 rounded-lg transition-all ${
                    questionGroup.description
                      ? resolvedTheme === "dark"
                        ? "text-gray-300 hover:bg-gray-700"
                        : "text-gray-700 hover:bg-gray-50"
                      : resolvedTheme === "dark"
                      ? "text-gray-500 hover:bg-gray-700"
                      : "text-gray-400 hover:bg-gray-50"
                  }`}
                  onClick={handleDescriptionClick}
                  style={{
                    fontSize: `${baseFontSize}px`,
                    minHeight: "24px",
                    display: "flex",
                    alignItems: "center",
                    fontWeight: "normal",
                    //fontStyle: questionGroup.description ? "normal" : "italic",
                  }}
                >
                  {questionGroup.description || "Description (optional)"}
                </p>
              )}
            </div>
          </div>
        }
      >
        {/* Questions */}
        {questionGroup.questions && questionGroup.questions.length > 0 && (
          <div className="space-y-4">
            <SortableContext
              items={questionGroup.questions.map(
                (q, i) => `question-${questionGroup.id || index}-${q.id || i}`
              )}
              strategy={verticalListSortingStrategy}
            >
              <AnimatePresence>
                {questionGroup.questions?.map((question, questionIndex) => (
                  <motion.div
                    key={question.id || questionIndex}
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <SortableQuestionBuilder
                      question={question}
                      index={questionIndex}
                      groupId={questionGroup.id || index}
                      onChange={(updatedQuestion) =>
                        updateQuestion(questionIndex, updatedQuestion)
                      }
                      onDelete={() => deleteQuestion(questionIndex)}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </SortableContext>
          </div>
        )}

        {/* Nested Groups */}
        {questionGroup.children && questionGroup.children.length > 0 && (
          <div className="mt-6 space-y-4">
            <div
              className={`text-sm font-semibold mb-3 ${
                resolvedTheme === "dark" ? "text-slate-300" : "text-slate-700"
              }`}
            >
              Subsections
            </div>
            <SortableContext
              items={questionGroup.children.map(
                (child, i) => child.id?.toString() || `subsection-${index}-${i}`
              )}
              strategy={verticalListSortingStrategy}
            >
              {questionGroup.children.map((nestedGroup, nestedIndex) => (
                <SortableSubsectionBuilder
                  key={nestedGroup.id || nestedIndex}
                  questionGroup={nestedGroup}
                  index={nestedIndex}
                  parentIndex={index}
                  onChange={(updatedGroup) =>
                    updateNestedGroup(nestedIndex, updatedGroup)
                  }
                  onDelete={() => deleteNestedGroup(nestedIndex)}
                  level={level + 1}
                  onSelect={(element) => {
                    // For subsections, we need to pass both parent and child indices
                    if (onSelect) {
                      onSelect(element, index, nestedIndex); // parent index, child index
                    }
                  }}
                  isSelected={selectedSubsectionIndex === nestedIndex} // Show selection for subsections
                  selectedSubsectionIndex={selectedSubsectionIndex}
                  resolvedTheme={resolvedTheme}
                />
              ))}
            </SortableContext>
          </div>
        )}

        {/* Empty state */}
        {(!questionGroup.questions || questionGroup.questions.length === 0) &&
          (!questionGroup.children || questionGroup.children.length === 0) && (
            <div
              className={`border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300 backdrop-blur-sm ${
                resolvedTheme === "dark"
                  ? "border-slate-600/50 bg-slate-800/30 hover:border-slate-500/70 hover:bg-slate-700/40"
                  : "border-slate-300/60 bg-slate-50/50 hover:border-slate-400/80 hover:bg-slate-100/70"
              }`}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
            >
              <div
                className={`mb-2 font-medium ${
                  resolvedTheme === "dark" ? "text-slate-300" : "text-slate-600"
                }`}
              >
                Drop fields here or click to add questions
              </div>
              <div className="space-x-2">
                <Button
                  type="dashed"
                  icon={<PlusOutlined />}
                  onClick={(e) => addQuestion(e)}
                  className={`transition-all duration-200 ${
                    resolvedTheme === "dark"
                      ? "border-blue-600/40 text-blue-400 hover:border-blue-500/60 hover:bg-blue-900/20"
                      : "border-blue-400/50 text-blue-600 hover:border-blue-500/70 hover:bg-blue-50/70"
                  }`}
                >
                  Add Question
                </Button>
                {level < 2 && onAddNestedGroup && (
                  <Button
                    type="dashed"
                    icon={<PlusOutlined />}
                    onClick={(e) => addNestedGroup(e)}
                    className={`transition-all duration-200 ${
                      resolvedTheme === "dark"
                        ? "border-emerald-600/40 text-emerald-400 hover:border-emerald-500/60 hover:bg-emerald-900/20"
                        : "border-emerald-400/50 text-emerald-600 hover:border-emerald-500/70 hover:bg-emerald-50/70"
                    }`}
                  >
                    Add Subsection
                  </Button>
                )}
              </div>
            </div>
          )}
      </Card>
    </div>
  );
};

// Sortable wrapper for QuestionBuilder
interface SortableQuestionBuilderProps {
  question: Question;
  index: number;
  groupId: number | string;
  onChange: (question: Question) => void;
  onDelete: () => void;
}

const SortableQuestionBuilder: React.FC<SortableQuestionBuilderProps> = ({
  question,
  index,
  groupId,
  onChange,
  onDelete,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: `question-${groupId}-${question.id || index}`,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes}>
      <QuestionBuilder
        question={question}
        index={index}
        onChange={onChange}
        onDelete={onDelete}
        dragHandleProps={listeners}
      />
    </div>
  );
};

// Sortable wrapper for subsections
interface SortableSubsectionBuilderProps {
  questionGroup: QuestionGroup;
  index: number;
  parentIndex: number;
  onChange: (questionGroup: QuestionGroup) => void;
  onDelete: () => void;
  level: number;
  onSelect?: (element: HTMLElement, parentIndex?: number, childIndex?: number) => void;
  isSelected?: boolean;
  selectedSubsectionIndex?: number | null;
  resolvedTheme: string;
}

const SortableSubsectionBuilder: React.FC<SortableSubsectionBuilderProps> = ({
  questionGroup,
  index,
  parentIndex,
  onChange,
  onDelete,
  level,
  onSelect,
  isSelected,
  selectedSubsectionIndex,
  resolvedTheme,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: questionGroup.id?.toString() || `subsection-${parentIndex}-${index}`,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div 
      ref={setNodeRef} 
      style={style} 
      {...attributes}
      className={`ml-6 border-l-2 pl-4 ${
        resolvedTheme === "dark"
          ? "border-slate-600/50"
          : "border-slate-300/60"
      }`}
    >
      <QuestionGroupBuilder
        questionGroup={questionGroup}
        index={index}
        onChange={onChange}
        onDelete={onDelete}
        onAddNestedGroup={undefined}
        level={level}
        onSelect={onSelect}
        isSelected={isSelected}
        selectedSubsectionIndex={selectedSubsectionIndex}
        dragHandleProps={listeners}
      />
    </div>
  );
};

export default QuestionGroupBuilder;
