import React, { useState } from "react";
import { Card, Input, Button, Popconfirm, Space, Collapse } from "antd";
import {
  PlusOutlined,
  DeleteOutlined,
  DragOutlined,
  EditOutlined,
  SettingOutlined,
} from "@ant-design/icons";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { SortableContext, verticalListSortingStrategy, arrayMove } from "@dnd-kit/sortable";
import { DndContext, closestCenter, type DragEndEvent } from "@dnd-kit/core";
import type { QuestionGroup, Question } from "../../api/formServices";
import QuestionBuilder from "./QuestionBuilder";
import { motion, AnimatePresence } from "framer-motion";

const { TextArea } = Input;
const { Panel } = Collapse;

interface QuestionGroupBuilderProps {
  questionGroup: QuestionGroup;
  index: number;
  onChange: (questionGroup: QuestionGroup) => void;
  onDelete: () => void;
  onAddNestedGroup?: (parentGroup: QuestionGroup) => void;
  level?: number;
}

const QuestionGroupBuilder: React.FC<QuestionGroupBuilderProps> = ({
  questionGroup,
  index,
  onChange,
  onDelete,
  onAddNestedGroup,
  level = 0,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editingTitle, setEditingTitle] = useState(questionGroup.title);
  const [editingDescription, setEditingDescription] = useState(
    questionGroup.description || ""
  );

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

  const saveEditing = () => {
    onChange({
      ...questionGroup,
      title: editingTitle,
      description: editingDescription,
    });
    setIsEditing(false);
  };

  const cancelEditing = () => {
    setEditingTitle(questionGroup.title);
    setEditingDescription(questionGroup.description || "");
    setIsEditing(false);
  };

  const addQuestion = () => {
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

  const addNestedGroup = () => {
    if (onAddNestedGroup) {
      onAddNestedGroup(questionGroup);
    }
  };

  const updateNestedGroup = (nestedIndex: number, updatedNestedGroup: QuestionGroup) => {
    const updatedChildren = questionGroup.children?.map((child, i) =>
      i === nestedIndex ? updatedNestedGroup : child
    ) || [];

    onChange({
      ...questionGroup,
      children: updatedChildren,
    });
  };

  const deleteNestedGroup = (nestedIndex: number) => {
    const updatedChildren = questionGroup.children?.filter((_, i) => i !== nestedIndex) || [];

    onChange({
      ...questionGroup,
      children: updatedChildren,
    });
  };

  const handleQuestionDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over || active.id === over.id) {
      return;
    }

    const activeId = String(active.id);
    const overId = String(over.id);

    // Find question indices
    const activeQuestionIndex = questionGroup.questions?.findIndex(
      (q, i) => `question-${questionGroup.id || index}-${q.id || i}` === activeId
    ) ?? -1;
    const overQuestionIndex = questionGroup.questions?.findIndex(
      (q, i) => `question-${questionGroup.id || index}-${q.id || i}` === overId
    ) ?? -1;

    if (activeQuestionIndex !== -1 && overQuestionIndex !== -1 && questionGroup.questions) {
      const newQuestions = arrayMove(questionGroup.questions, activeQuestionIndex, overQuestionIndex);
      
      onChange({
        ...questionGroup,
        questions: newQuestions,
      });
    }
  };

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
          options: ["select_one", "radio", "select_multiple"].includes(fieldData.type)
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

  return (
    <div ref={setNodeRef} style={style} {...attributes} className="relative">
      <Card
        className="mb-4 shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-200"
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        title={
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div
                {...listeners}
                className="cursor-move p-1 hover:bg-gray-100 rounded"
              >
                <DragOutlined className="text-gray-400" />
              </div>
              {isEditing ? (
                <Input
                  value={editingTitle}
                  onChange={(e) => setEditingTitle(e.target.value)}
                  onPressEnter={saveEditing}
                  onBlur={saveEditing}
                  className="font-medium"
                  autoFocus
                />
              ) : (
                <span className="font-medium text-gray-900">
                  {questionGroup.title}
                </span>
              )}
            </div>

            <Space>
              <Button
                type="text"
                icon={<EditOutlined />}
                onClick={() => setIsEditing(!isEditing)}
                size="small"
              />
              <Button
                type="text"
                icon={<PlusOutlined />}
                onClick={addQuestion}
                size="small"
              >
                Add Question
              </Button>
              {level < 2 && onAddNestedGroup && (
                <Button
                  type="text"
                  icon={<PlusOutlined />}
                  onClick={addNestedGroup}
                  size="small"
                  className="text-blue-600 hover:text-blue-700"
                >
                  Add Subsection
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
                />
              </Popconfirm>
            </Space>
          </div>
        }
        extra={
          <span className="text-xs text-gray-500">
            {questionGroup.questions?.length || 0} questions
          </span>
        }
      >
        {/* Description editing */}
        {isEditing && (
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Section Description
            </label>
            <TextArea
              value={editingDescription}
              onChange={(e) => setEditingDescription(e.target.value)}
              placeholder="Enter section description (optional)"
              rows={2}
            />
            <div className="mt-2 space-x-2">
              <Button size="small" type="primary" onClick={saveEditing}>
                Save
              </Button>
              <Button size="small" onClick={cancelEditing}>
                Cancel
              </Button>
            </div>
          </div>
        )}

        {/* Description display */}
        {!isEditing && questionGroup.description && (
          <div className="mb-4 text-gray-600 text-sm">
            {questionGroup.description}
          </div>
        )}

        {/* Questions */}
        {questionGroup.questions && questionGroup.questions.length > 0 && (
          <div className="space-y-4">
            <DndContext
              collisionDetection={closestCenter}
              onDragEnd={(event) => handleQuestionDragEnd(event)}
            >
              <SortableContext
                items={questionGroup.questions.map((q, i) => `question-${questionGroup.id || index}-${q.id || i}`)}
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
            </DndContext>
          </div>
        )}

        {/* Nested Groups */}
        {questionGroup.children && questionGroup.children.length > 0 && (
          <div className="mt-6 space-y-4">
            <div className="text-sm font-medium text-gray-700 mb-3">
              Subsections
            </div>
            {questionGroup.children.map((nestedGroup, nestedIndex) => (
              <div key={nestedGroup.id || nestedIndex} className="ml-6 border-l-2 border-blue-200 pl-4">
                <QuestionGroupBuilder
                  questionGroup={nestedGroup}
                  index={nestedIndex}
                  onChange={(updatedGroup) => updateNestedGroup(nestedIndex, updatedGroup)}
                  onDelete={() => deleteNestedGroup(nestedIndex)}
                  onAddNestedGroup={onAddNestedGroup}
                  level={level + 1}
                />
              </div>
            ))}
          </div>
        )}

        {/* Empty state */}
        {(!questionGroup.questions || questionGroup.questions.length === 0) && 
         (!questionGroup.children || questionGroup.children.length === 0) && (
          <div
            className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors duration-200"
            onDrop={handleDrop}
            onDragOver={handleDragOver}
          >
            <div className="text-gray-400 mb-2">
              Drop fields here or click to add questions
            </div>
            <div className="space-x-2">
              <Button type="dashed" icon={<PlusOutlined />} onClick={addQuestion}>
                Add Question
              </Button>
              {level < 2 && onAddNestedGroup && (
                <Button 
                  type="dashed" 
                  icon={<PlusOutlined />} 
                  onClick={addNestedGroup}
                  className="text-blue-600 border-blue-300 hover:border-blue-400"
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

export default QuestionGroupBuilder;
