import React, { useState } from 'react';
import {
  Card,
  Input,
  Button,
  Space,
  Tag,
  Dropdown,
  type MenuProps,
} from 'antd';
import {
  PlusOutlined,
  DeleteOutlined,
  MoreOutlined,
  DragOutlined,
} from '@ant-design/icons';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';

import type { QuestionGroup, Question } from '../../api/formServices';
import QuestionBuilder from './QuestionBuilder';

const { TextArea } = Input;

interface QuestionGroupBuilderProps {
  questionGroup: QuestionGroup;
  index: number;
  isSelected?: boolean;
  onChange: (updates: Partial<QuestionGroup>) => void;
  onDelete: () => void;
  onSelect?: () => void;
}

const QuestionGroupBuilder: React.FC<QuestionGroupBuilderProps> = ({
  questionGroup,
  index,
  isSelected = false,
  onChange,
  onDelete,
  onSelect,
}) => {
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
    id: `group-${index}`,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  // Question management
  const addQuestion = () => {
    const newQuestion: Question = {
      question_text: 'New Question',
      description: '',
      answer_type: 'text',
      is_required: false,
      sort_order: (questionGroup.questions?.length || 0) + 1,
      options: [],
    };

    onChange({
      questions: [...(questionGroup.questions || []), newQuestion],
    });
  };

  const updateQuestion = (questionIndex: number, updates: Partial<Question>) => {
    const updatedQuestions = questionGroup.questions?.map((q, i) =>
      i === questionIndex ? { ...q, ...updates } : q
    ) || [];

    onChange({ questions: updatedQuestions });
  };

  const deleteQuestion = (questionIndex: number) => {
    const updatedQuestions = questionGroup.questions?.filter((_, i) => i !== questionIndex) || [];
    onChange({ questions: updatedQuestions });
  };

  // Subsection management
  const addSubsection = () => {
    const newSubsection: QuestionGroup = {
      title: 'New Subsection',
      description: '',
      sort_order: (questionGroup.children?.length || 0) + 1,
      questions: [],
      children: [],
      parent_id: questionGroup.id,
    };

    onChange({
      children: [...(questionGroup.children || []), newSubsection],
    });
  };

  const updateSubsection = (subsectionIndex: number, updates: Partial<QuestionGroup>) => {
    const updatedChildren = questionGroup.children?.map((child, i) =>
      i === subsectionIndex ? { ...child, ...updates } : child
    ) || [];

    onChange({ children: updatedChildren });
  };

  const deleteSubsection = (subsectionIndex: number) => {
    const updatedChildren = questionGroup.children?.filter((_, i) => i !== subsectionIndex) || [];
    onChange({ children: updatedChildren });
  };

  // Dropdown menu items
  const dropdownItems: MenuProps['items'] = [
    {
      key: 'duplicate',
      label: 'Duplicate Section',
      icon: <PlusOutlined />,
    },
    {
      key: 'add-subsection',
      label: 'Add Subsection',
      icon: <PlusOutlined />,
      onClick: addSubsection,
    },
    {
      type: 'divider',
    },
    {
      key: 'delete',
      label: 'Delete Section',
      icon: <DeleteOutlined />,
      danger: true,
      onClick: onDelete,
    },
  ];

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();

    try {
      const fieldData = JSON.parse(e.dataTransfer.getData('application/json'));
      
      if (fieldData.type) {
        const newQuestion: Question = {
          question_text: `New ${fieldData.label} Question`,
          description: '',
          answer_type: fieldData.type,
          is_required: false,
          sort_order: (questionGroup.questions?.length || 0) + 1,
          options: ['select_one', 'radio', 'select_multiple'].includes(fieldData.type)
            ? [
                { option_text: 'Option 1', value: 'option1', sort_order: 1 },
                { option_text: 'Option 2', value: 'option2', sort_order: 2 },
              ]
            : [],
        };

        onChange({
          questions: [...(questionGroup.questions || []), newQuestion],
        });
      }
    } catch (error) {
      console.error('Error parsing dropped data:', error);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes}>
      <Card
        className={`group hover:shadow-lg transition-all duration-200 ${
          isSelected ? 'ring-2 ring-blue-500' : ''
        }`}
        onClick={onSelect}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        title={
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 flex-1">
              {/* Drag Handle */}
              <div
                {...listeners}
                className="cursor-move p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <DragOutlined className="text-gray-400" />
              </div>

              {/* Title */}
              <div className="flex-1">
                {editingTitle ? (
                  <Input
                    value={questionGroup.title}
                    onChange={(e) => onChange({ title: e.target.value })}
                    onBlur={() => setEditingTitle(false)}
                    onPressEnter={() => setEditingTitle(false)}
                    className="font-semibold"
                    autoFocus
                  />
                ) : (
                  <h3
                    className="font-semibold cursor-pointer hover:text-blue-600 transition-colors"
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingTitle(true);
                    }}
                  >
                    {questionGroup.title}
                  </h3>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2">
              <Tag color="blue">
                {questionGroup.questions?.length || 0} Questions
              </Tag>
              
              <Dropdown
                menu={{ items: dropdownItems }}
                trigger={['click']}
                placement="bottomRight"
              >
                <Button
                  type="text"
                  icon={<MoreOutlined />}
                  className="opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={(e) => e.stopPropagation()}
                />
              </Dropdown>
            </div>
          </div>
        }
      >
        {/* Description */}
        {(editingDescription || questionGroup.description) && (
          <div className="mb-4 -mt-2">
            {editingDescription ? (
              <TextArea
                value={questionGroup.description || ''}
                onChange={(e) => onChange({ description: e.target.value })}
                onBlur={() => setEditingDescription(false)}
                placeholder="Section description (optional)"
                autoSize={{ minRows: 1, maxRows: 3 }}
                autoFocus
              />
            ) : (
              <p
                className="text-gray-600 dark:text-gray-400 cursor-pointer hover:text-gray-800 dark:hover:text-gray-200"
                onClick={(e) => {
                  e.stopPropagation();
                  setEditingDescription(true);
                }}
              >
                {questionGroup.description || 'Click to add description'}
              </p>
            )}
          </div>
        )}

        {/* Questions List */}
        {questionGroup.questions && questionGroup.questions.length > 0 && (
          <div className="space-y-4 mb-4">
            <SortableContext
              items={questionGroup.questions.map((_, i) => `question-${index}-${i}`)}
              strategy={verticalListSortingStrategy}
            >
              {questionGroup.questions.map((question, questionIndex) => (
                <QuestionBuilder
                  key={`question-${index}-${questionIndex}`}
                  question={question}
                  index={questionIndex}
                  groupIndex={index}
                  onChange={(updates) => updateQuestion(questionIndex, updates)}
                  onDelete={() => deleteQuestion(questionIndex)}
                />
              ))}
            </SortableContext>
          </div>
        )}

        {/* Subsections */}
        {questionGroup.children && questionGroup.children.length > 0 && (
          <div className="space-y-4 mb-4">
            <div className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
              Subsections
            </div>
            <SortableContext
              items={questionGroup.children.map((_, i) => `subsection-${index}-${i}`)}
              strategy={verticalListSortingStrategy}
            >
              {questionGroup.children.map((subsection, subsectionIndex) => (
                <div key={`subsection-${index}-${subsectionIndex}`} className="ml-4">
                  <QuestionGroupBuilder
                    questionGroup={subsection}
                    index={subsectionIndex}
                    onChange={(updates) => updateSubsection(subsectionIndex, updates)}
                    onDelete={() => deleteSubsection(subsectionIndex)}
                  />
                </div>
              ))}
            </SortableContext>
          </div>
        )}

        {/* Empty State / Add Actions */}
        {(!questionGroup.questions || questionGroup.questions.length === 0) &&
          (!questionGroup.children || questionGroup.children.length === 0) && (
            <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center">
              <p className="text-gray-500 dark:text-gray-400 mb-4">
                Drop fields here or click to add questions
              </p>
              <Space>
                <Button
                  type="dashed"
                  icon={<PlusOutlined />}
                  onClick={(e) => {
                    e.stopPropagation();
                    addQuestion();
                  }}
                >
                  Add Question
                </Button>
                <Button
                  type="dashed"
                  icon={<PlusOutlined />}
                  onClick={(e) => {
                    e.stopPropagation();
                    addSubsection();
                  }}
                >
                  Add Subsection
                </Button>
              </Space>
            </div>
          )}

        {/* Add Question Button */}
        {questionGroup.questions && questionGroup.questions.length > 0 && (
          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <Button
              type="dashed"
              icon={<PlusOutlined />}
              onClick={(e) => {
                e.stopPropagation();
                addQuestion();
              }}
              className="w-full"
            >
              Add Question
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
};

export default QuestionGroupBuilder;