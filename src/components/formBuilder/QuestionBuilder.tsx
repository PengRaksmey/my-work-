import React, { useState } from 'react';
import {
  Card,
  Input,
  Select,
  Switch,
  Button,
  Dropdown,
  type MenuProps,
} from 'antd';
import {
  DeleteOutlined,
  PlusOutlined,
  MoreOutlined,
  DragOutlined,
  CopyOutlined,
} from '@ant-design/icons';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

import type { Question, FormOption } from '../../api/formServices';

const { TextArea } = Input;
const { Option } = Select;

interface QuestionBuilderProps {
  question: Question;
  index: number;
  groupIndex: number;
  onChange: (updates: Partial<Question>) => void;
  onDelete: () => void;
}

const QuestionBuilder: React.FC<QuestionBuilderProps> = ({
  question,
  index,
  groupIndex,
  onChange,
  onDelete,
}) => {
  const [showDescription, setShowDescription] = useState(!!question.description);
  const [editingQuestion, setEditingQuestion] = useState(false);
  const [editingDescription, setEditingDescription] = useState(false);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: `question-${groupIndex}-${index}`,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  // Option management
  const addOption = () => {
    const newOption: FormOption = {
      option_text: `Option ${(question.options?.length || 0) + 1}`,
      value: `option${(question.options?.length || 0) + 1}`,
      sort_order: (question.options?.length || 0) + 1,
    };

    onChange({
      options: [...(question.options || []), newOption],
    });
  };

  const updateOption = (optionIndex: number, updates: Partial<FormOption>) => {
    const updatedOptions = question.options?.map((opt, i) =>
      i === optionIndex ? { ...opt, ...updates } : opt
    ) || [];

    onChange({ options: updatedOptions });
  };

  const deleteOption = (optionIndex: number) => {
    const updatedOptions = question.options?.filter((_, i) => i !== optionIndex) || [];
    onChange({ options: updatedOptions });
  };

  const hasOptions = ['select_one', 'radio', 'select_multiple'].includes(question.answer_type);

  // Question type configurations
  const questionTypes = [
    { value: 'text', label: 'Short Answer', icon: '📝' },
    { value: 'textarea', label: 'Paragraph', icon: '📄' },
    { value: 'number', label: 'Number', icon: '🔢' },
    { value: 'radio', label: 'Multiple Choice', icon: '🔘' },
    { value: 'select_multiple', label: 'Checkboxes', icon: '☑️' },
    { value: 'select_one', label: 'Dropdown', icon: '📋' },
  ];

  // More options menu
  const moreOptionsItems: MenuProps['items'] = [
    {
      key: 'description',
      label: showDescription ? 'Remove description' : 'Add description',
      onClick: () => {
        setShowDescription(!showDescription);
        if (showDescription) {
          onChange({ description: undefined });
        } else {
          onChange({ description: '' });
        }
      },
    },
    {
      key: 'duplicate',
      label: 'Duplicate question',
      icon: <CopyOutlined />,
    },
    {
      type: 'divider',
    },
    {
      key: 'delete',
      label: 'Delete question',
      icon: <DeleteOutlined />,
      danger: true,
      onClick: onDelete,
    },
  ];

  return (
    <div ref={setNodeRef} style={style} {...attributes}>
      <Card
        className="group hover:shadow-md transition-all duration-200 border-l-4 border-l-blue-500"
        size="small"
      >
        <div className="space-y-4">
          {/* Question Header */}
          <div className="flex items-start gap-3">
            {/* Drag Handle */}
            <div
              {...listeners}
              className="cursor-move p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 mt-1"
            >
              <DragOutlined className="text-gray-400 text-sm" />
            </div>

            {/* Question Content */}
            <div className="flex-1 space-y-3">
              {/* Question Text */}
              <div>
                {editingQuestion ? (
                  <Input
                    value={question.question_text}
                    onChange={(e) => onChange({ question_text: e.target.value })}
                    onBlur={() => setEditingQuestion(false)}
                    onPressEnter={() => setEditingQuestion(false)}
                    className="font-medium text-lg"
                    placeholder="Question"
                    autoFocus
                  />
                ) : (
                  <h4
                    className="font-medium text-lg cursor-pointer hover:text-blue-600 transition-colors"
                    onClick={() => setEditingQuestion(true)}
                  >
                    {question.question_text || 'Click to edit question'}
                  </h4>
                )}
              </div>

              {/* Description */}
              {showDescription && (
                <div>
                  {editingDescription ? (
                    <TextArea
                      value={question.description || ''}
                      onChange={(e) => onChange({ description: e.target.value })}
                      onBlur={() => setEditingDescription(false)}
                      placeholder="Question description (optional)"
                      autoSize={{ minRows: 1, maxRows: 3 }}
                      autoFocus
                    />
                  ) : (
                    <p
                      className="text-gray-600 dark:text-gray-400 text-sm cursor-pointer hover:text-gray-800 dark:hover:text-gray-200"
                      onClick={() => setEditingDescription(true)}
                    >
                      {question.description || 'Click to add description'}
                    </p>
                  )}
                </div>
              )}

              {/* Question Preview */}
              <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
                {/* Answer Type Preview */}
                {question.answer_type === 'text' && (
                  <div className="border-b border-dotted border-gray-400 pb-2">
                    <span className="text-gray-500 text-sm">Short answer text</span>
                  </div>
                )}

                {question.answer_type === 'textarea' && (
                  <div className="border border-dotted border-gray-400 rounded p-3 h-20">
                    <span className="text-gray-500 text-sm">Long answer text</span>
                  </div>
                )}

                {question.answer_type === 'number' && (
                  <div className="border-b border-dotted border-gray-400 pb-2">
                    <span className="text-gray-500 text-sm">Number</span>
                  </div>
                )}

                {/* Options for choice questions */}
                {hasOptions && (
                  <div className="space-y-2">
                    {question.options?.map((option, optionIndex) => (
                      <div
                        key={optionIndex}
                        className="flex items-center gap-3 group/option"
                      >
                        {/* Option Icon */}
                        <div className="w-4 h-4 flex items-center justify-center">
                          {question.answer_type === 'radio' && (
                            <div className="w-3 h-3 border-2 border-gray-400 rounded-full" />
                          )}
                          {question.answer_type === 'select_multiple' && (
                            <div className="w-3 h-3 border-2 border-gray-400 rounded" />
                          )}
                          {question.answer_type === 'select_one' && (
                            <span className="text-sm text-gray-600">{optionIndex + 1}.</span>
                          )}
                        </div>

                        {/* Option Text */}
                        <Input
                          value={option.option_text}
                          onChange={(e) =>
                            updateOption(optionIndex, { option_text: e.target.value })
                          }
                          placeholder={`Option ${optionIndex + 1}`}
                          className="flex-1 border-0 bg-transparent px-1 shadow-none"
                        />

                        {/* Delete Option */}
                        <Button
                          type="text"
                          size="small"
                          icon={<DeleteOutlined />}
                          className="opacity-0 group-hover/option:opacity-100 transition-opacity text-red-500 hover:bg-red-50"
                          onClick={() => deleteOption(optionIndex)}
                        />
                      </div>
                    ))}

                    {/* Add Option */}
                    <div className="flex items-center gap-3 mt-3">
                      <div className="w-4 h-4 flex items-center justify-center">
                        {question.answer_type === 'radio' && (
                          <div className="w-3 h-3 border-2 border-gray-400 rounded-full" />
                        )}
                        {question.answer_type === 'select_multiple' && (
                          <div className="w-3 h-3 border-2 border-gray-400 rounded" />
                        )}
                        {question.answer_type === 'select_one' && (
                          <span className="text-sm text-gray-600">
                            {(question.options?.length || 0) + 1}.
                          </span>
                        )}
                      </div>
                      <Button
                        type="text"
                        icon={<PlusOutlined />}
                        onClick={addOption}
                        className="text-blue-600 hover:bg-blue-50"
                      >
                        Add option
                      </Button>
                    </div>

                    {/* Add "Other" option for radio and checkboxes */}
                    {(question.answer_type === 'radio' || question.answer_type === 'select_multiple') && (
                      <div className="flex items-center gap-3 mt-2">
                        <div className="w-4 h-4 flex items-center justify-center">
                          {question.answer_type === 'radio' && (
                            <div className="w-3 h-3 border-2 border-gray-400 rounded-full" />
                          )}
                          {question.answer_type === 'select_multiple' && (
                            <div className="w-3 h-3 border-2 border-gray-400 rounded" />
                          )}
                        </div>
                        <Button
                          type="text"
                          className="text-green-600 hover:bg-green-50"
                        >
                          Add "Other"
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Question Type Selector */}
            <div className="flex flex-col gap-2">
              <Select
                value={question.answer_type}
                onChange={(value) => onChange({ answer_type: value })}
                className="w-40"
                placeholder="Question type"
              >
                {questionTypes.map((type) => (
                  <Option key={type.value} value={type.value}>
                    <div className="flex items-center gap-2">
                      <span>{type.icon}</span>
                      <span>{type.label}</span>
                    </div>
                  </Option>
                ))}
              </Select>

              {/* Actions */}
              <div className="flex items-center gap-1">
                {/* Required Toggle */}
                <div className="flex items-center gap-1">
                  <Switch
                    size="small"
                    checked={question.is_required}
                    onChange={(checked) => onChange({ is_required: checked })}
                  />
                  <span className="text-xs text-gray-600">Required</span>
                </div>

                {/* More Options */}
                <Dropdown
                  menu={{ items: moreOptionsItems }}
                  trigger={['click']}
                  placement="bottomRight"
                >
                  <Button
                    type="text"
                    size="small"
                    icon={<MoreOutlined />}
                    className="opacity-0 group-hover:opacity-100 transition-opacity"
                  />
                </Dropdown>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default QuestionBuilder;