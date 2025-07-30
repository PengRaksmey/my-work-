import React, { useState } from 'react';
import {
  Card,
  Input,
  Button,
  Space,
  Dropdown,
  Typography,
  Tag,
  Tooltip,
  Collapse,
  Badge,
} from 'antd';
import {
  DragOutlined,
  MoreOutlined,
  PlusOutlined,
  DeleteOutlined,
  CopyOutlined,
  EditOutlined,
  EyeOutlined,
  EyeInvisibleOutlined,
  QuestionCircleOutlined,
} from '@ant-design/icons';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  SortableContext,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable';

import type { QuestionGroup, Question } from '../../api/formServices';
import QuestionCard from './QuestionCard';
import QuestionTypeSelector from './QuestionTypeSelector';

const { Text, Title } = Typography;
const { TextArea } = Input;
const { Panel } = Collapse;

interface QuestionGroupCardProps {
  id: string;
  group: QuestionGroup;
  index: number;
  isSelected?: boolean;
  onSelect?: () => void;
  onChange: (updates: Partial<QuestionGroup>) => void;
  onDelete: () => void;
  onDuplicate: () => void;
}

const QuestionGroupCard: React.FC<QuestionGroupCardProps> = ({
  id,
  group,
  index,
  isSelected,
  onSelect,
  onChange,
  onDelete,
  onDuplicate,
}) => {
  const [editingTitle, setEditingTitle] = useState(false);
  const [editingDescription, setEditingDescription] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [showQuestionSelector, setShowQuestionSelector] = useState(false);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const addQuestion = (questionType: string) => {
    const newQuestion: Question = {
      question_text: `New ${questionType.charAt(0).toUpperCase() + questionType.slice(1)} Question`,
      description: '',
      answer_type: questionType as Question['answer_type'],
      is_required: false,
      sort_order: (group.questions?.length || 0) + 1,
      options: ['select_one', 'radio', 'select_multiple'].includes(questionType)
        ? [
            { option_text: 'Option 1', value: 'option1', sort_order: 1 },
            { option_text: 'Option 2', value: 'option2', sort_order: 2 },
          ]
        : [],
    };

    onChange({
      questions: [...(group.questions || []), newQuestion],
    });
    setShowQuestionSelector(false);
  };

  const updateQuestion = (questionIndex: number, updates: Partial<Question>) => {
    const updatedQuestions = group.questions?.map((q, i) =>
      i === questionIndex ? { ...q, ...updates } : q
    ) || [];

    onChange({ questions: updatedQuestions });
  };

  const deleteQuestion = (questionIndex: number) => {
    const updatedQuestions = group.questions?.filter((_, i) => i !== questionIndex) || [];
    onChange({ questions: updatedQuestions });
  };

  const duplicateQuestion = (questionIndex: number) => {
    const questionToDuplicate = group.questions?.[questionIndex];
    if (!questionToDuplicate) return;

    const duplicatedQuestion: Question = {
      ...JSON.parse(JSON.stringify(questionToDuplicate)),
      question_text: `${questionToDuplicate.question_text} (Copy)`,
      sort_order: (group.questions?.length || 0) + 1,
    };

    onChange({
      questions: [...(group.questions || []), duplicatedQuestion],
    });
  };

  const reorderQuestions = (activeIndex: number, overIndex: number) => {
    const reorderedQuestions = arrayMove(group.questions || [], activeIndex, overIndex);
    onChange({ questions: reorderedQuestions });
  };

  const menuItems = [
    {
      key: 'edit',
      icon: <EditOutlined />,
      label: 'Edit Section',
      onClick: () => setEditingTitle(true),
    },
    {
      key: 'duplicate',
      icon: <CopyOutlined />,
      label: 'Duplicate Section',
      onClick: onDuplicate,
    },
    {
      key: 'collapse',
      icon: collapsed ? <EyeOutlined /> : <EyeInvisibleOutlined />,
      label: collapsed ? 'Expand Section' : 'Collapse Section',
      onClick: () => setCollapsed(!collapsed),
    },
    {
      type: 'divider' as const,
    },
    {
      key: 'delete',
      icon: <DeleteOutlined />,
      label: 'Delete Section',
      danger: true,
      onClick: onDelete,
    },
  ];

  const questionCount = group.questions?.length || 0;
  const requiredQuestions = group.questions?.filter(q => q.is_required).length || 0;

  return (
    <div ref={setNodeRef} style={style} {...attributes}>
      <Card
        className={`group relative transition-all duration-200 hover:shadow-lg ${
          isSelected 
            ? 'ring-2 ring-blue-500 shadow-lg' 
            : 'border-gray-200 dark:border-gray-700'
        } ${
          isDragging ? 'shadow-2xl scale-105' : ''
        }`}
        onClick={onSelect}
        bodyStyle={{ padding: 0 }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            {/* Drag Handle */}
            <div
              {...listeners}
              className="cursor-move p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <DragOutlined className="text-gray-400" />
            </div>

            {/* Section Info */}
            <div className="flex-1 min-w-0">
              {editingTitle ? (
                <Input
                  value={group.title}
                  onChange={(e) => onChange({ title: e.target.value })}
                  onBlur={() => setEditingTitle(false)}
                  onPressEnter={() => setEditingTitle(false)}
                  className="font-semibold text-lg"
                  autoFocus
                />
              ) : (
                <div>
                  <Title
                    level={5}
                    className="m-0 cursor-pointer hover:text-blue-600 transition-colors truncate"
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingTitle(true);
                    }}
                  >
                    {group.title}
                  </Title>
                  <div className="flex items-center gap-2 mt-1">
                    <Tag color="blue" className="text-xs">
                      {questionCount} Questions
                    </Tag>
                    {requiredQuestions > 0 && (
                      <Tag color="red" className="text-xs">
                        {requiredQuestions} Required
                      </Tag>
                    )}
                    <Text type="secondary" className="text-xs">
                      Section {index + 1}
                    </Text>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1">
            <Tooltip title="Add Question">
              <Button
                type="text"
                size="small"
                icon={<PlusOutlined />}
                className="opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowQuestionSelector(true);
                }}
              />
            </Tooltip>

            <Tooltip title="Collapse/Expand">
              <Button
                type="text"
                size="small"
                icon={collapsed ? <EyeOutlined /> : <EyeInvisibleOutlined />}
                className="opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={(e) => {
                  e.stopPropagation();
                  setCollapsed(!collapsed);
                }}
              />
            </Tooltip>

            <Dropdown
              menu={{ items: menuItems }}
              trigger={['click']}
              placement="bottomRight"
            >
              <Button
                type="text"
                size="small"
                icon={<MoreOutlined />}
                className="opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={(e) => e.stopPropagation()}
              />
            </Dropdown>
          </div>
        </div>

        {/* Description */}
        {!collapsed && (
          <>
            {(editingDescription || group.description) && (
              <div className="px-4 py-2 bg-gray-50 dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700">
                {editingDescription ? (
                  <TextArea
                    value={group.description || ''}
                    onChange={(e) => onChange({ description: e.target.value })}
                    onBlur={() => setEditingDescription(false)}
                    placeholder="Section description (optional)"
                    autoSize={{ minRows: 1, maxRows: 3 }}
                    autoFocus
                  />
                ) : (
                  <Text
                    type="secondary"
                    className="cursor-pointer hover:text-gray-800 dark:hover:text-gray-200 block"
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingDescription(true);
                    }}
                  >
                    {group.description || (
                      <span className="italic text-gray-400">
                        Click to add description
                      </span>
                    )}
                  </Text>
                )}
              </div>
            )}

            {/* Questions */}
            <div className="p-4">
              {group.questions && group.questions.length > 0 ? (
                <SortableContext
                  items={group.questions.map((_, i) => `question-${index}-${i}`)}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="space-y-3">
                    {group.questions.map((question, questionIndex) => (
                      <QuestionCard
                        key={`question-${index}-${questionIndex}`}
                        id={`question-${index}-${questionIndex}`}
                        question={question}
                        index={questionIndex}
                        groupIndex={index}
                        onChange={(updates) => updateQuestion(questionIndex, updates)}
                        onDelete={() => deleteQuestion(questionIndex)}
                        onDuplicate={() => duplicateQuestion(questionIndex)}
                      />
                    ))}
                  </div>
                </SortableContext>
              ) : (
                <div className="text-center py-8 border-2 border-dashed border-gray-200 dark:border-gray-600 rounded-lg">
                  <div className="text-gray-400 mb-4">
                    <QuestionCircleOutlined className="text-3xl" />
                  </div>
                  <Text type="secondary" className="block mb-4">
                    No questions yet. Add your first question to get started.
                  </Text>
                  <Button
                    type="primary"
                    ghost
                    icon={<PlusOutlined />}
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowQuestionSelector(true);
                    }}
                  >
                    Add Question
                  </Button>
                </div>
              )}

              {/* Add Question Button */}
              {group.questions && group.questions.length > 0 && (
                <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
                  <Button
                    type="dashed"
                    icon={<PlusOutlined />}
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowQuestionSelector(true);
                    }}
                    className="w-full"
                  >
                    Add Question
                  </Button>
                </div>
              )}
            </div>
          </>
        )}

        {/* Question Type Selector Modal */}
        {showQuestionSelector && (
          <QuestionTypeSelector
            visible={showQuestionSelector}
            onSelect={addQuestion}
            onCancel={() => setShowQuestionSelector(false)}
          />
        )}
      </Card>
    </div>
  );
};

export default QuestionGroupCard;