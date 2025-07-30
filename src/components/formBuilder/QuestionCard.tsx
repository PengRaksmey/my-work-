import React, { useState } from 'react';
import {
  Card,
  Input,
  Select,
  Switch,
  Button,
  Space,
  Dropdown,
  Typography,
  Tag,
  Tooltip,
  Badge,
} from 'antd';
import {
  DragOutlined,
  MoreOutlined,
  DeleteOutlined,
  CopyOutlined,
  EditOutlined,
  PlusOutlined,
  QuestionCircleOutlined,
  CheckCircleOutlined,
  FormOutlined,
} from '@ant-design/icons';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

import type { Question, FormOption } from '../../api/formServices';

const { Text, Title } = Typography;
const { TextArea } = Input;
const { Option } = Select;

interface QuestionCardProps {
  id: string;
  question: Question;
  index: number;
  groupIndex: number;
  onChange: (updates: Partial<Question>) => void;
  onDelete: () => void;
  onDuplicate: () => void;
}

const QuestionCard: React.FC<QuestionCardProps> = ({
  id,
  question,
  index,
  groupIndex,
  onChange,
  onDelete,
  onDuplicate,
}) => {
  const [editingQuestion, setEditingQuestion] = useState(false);
  const [editingDescription, setEditingDescription] = useState(false);
  const [showPreview, setShowPreview] = useState(true);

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

  const questionTypes = [
    { value: 'text', label: 'Short Answer', icon: '📝', description: 'Single line text input' },
    { value: 'textarea', label: 'Paragraph', icon: '📄', description: 'Multi-line text input' },
    { value: 'number', label: 'Number', icon: '🔢', description: 'Numeric input' },
    { value: 'radio', label: 'Multiple Choice', icon: '🔘', description: 'Single selection from options' },
    { value: 'select_multiple', label: 'Checkboxes', icon: '☑️', description: 'Multiple selections' },
    { value: 'select_one', label: 'Dropdown', icon: '📋', description: 'Dropdown selection' },
  ];

  const currentType = questionTypes.find(type => type.value === question.answer_type);
  const hasOptions = ['select_one', 'radio', 'select_multiple'].includes(question.answer_type);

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

  const menuItems = [
    {
      key: 'edit',
      icon: <EditOutlined />,
      label: 'Edit Question',
      onClick: () => setEditingQuestion(true),
    },
    {
      key: 'preview',
      icon: <FormOutlined />,
      label: showPreview ? 'Hide Preview' : 'Show Preview',
      onClick: () => setShowPreview(!showPreview),
    },
    {
      key: 'duplicate',
      icon: <CopyOutlined />,
      label: 'Duplicate Question',
      onClick: onDuplicate,
    },
    {
      type: 'divider' as const,
    },
    {
      key: 'delete',
      icon: <DeleteOutlined />,
      label: 'Delete Question',
      danger: true,
      onClick: onDelete,
    },
  ];

  const renderQuestionPreview = () => {
    switch (question.answer_type) {
      case 'text':
        return (
          <div className="border-b-2 border-dotted border-gray-300 pb-2">
            <Text type="secondary" className="text-sm">Short answer text</Text>
          </div>
        );

      case 'textarea':
        return (
          <div className="border-2 border-dotted border-gray-300 rounded p-3 h-20 flex items-center">
            <Text type="secondary" className="text-sm">Long answer text</Text>
          </div>
        );

      case 'number':
        return (
          <div className="border-b-2 border-dotted border-gray-300 pb-2">
            <Text type="secondary" className="text-sm">Number</Text>
          </div>
        );

      case 'radio':
      case 'select_multiple':
      case 'select_one':
        return (
          <div className="space-y-3">
            {question.options?.map((option, optionIndex) => (
              <div key={optionIndex} className="flex items-center gap-3 group">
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
                  onChange={(e) => updateOption(optionIndex, { option_text: e.target.value })}
                  placeholder={`Option ${optionIndex + 1}`}
                  variant="borderless"
                  className="flex-1"
                />

                {/* Delete Option */}
                <Button
                  type="text"
                  size="small"
                  icon={<DeleteOutlined />}
                  className="opacity-0 group-hover:opacity-100 transition-opacity text-red-500 hover:bg-red-50"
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
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes}>
      <Card
        className={`group transition-all duration-200 hover:shadow-md border-l-4 ${
          question.is_required ? 'border-l-red-500' : 'border-l-blue-500'
        } ${isDragging ? 'shadow-lg scale-105' : ''}`}
        size="small"
      >
        <div className="space-y-4">
          {/* Question Header */}
          <div className="flex items-start gap-3">
            {/* Drag Handle */}
            <div
              {...listeners}
              className="cursor-move p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 opacity-0 group-hover:opacity-100 transition-opacity mt-1"
            >
              <DragOutlined className="text-gray-400 text-sm" />
            </div>

            {/* Question Content */}
            <div className="flex-1 space-y-3 min-w-0">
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
                  <div className="flex items-center gap-2">
                    <Title
                      level={5}
                      className="m-0 cursor-pointer hover:text-blue-600 transition-colors flex-1"
                      onClick={() => setEditingQuestion(true)}
                    >
                      {question.question_text || 'Click to edit question'}
                    </Title>
                    <Badge
                      count={index + 1}
                      style={{ backgroundColor: '#1890ff' }}
                      size="small"
                    />
                  </div>
                )}
              </div>

              {/* Description */}
              {(editingDescription || question.description) && (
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
                    <Text
                      type="secondary"
                      className="cursor-pointer hover:text-gray-800 dark:hover:text-gray-200 text-sm block"
                      onClick={() => setEditingDescription(true)}
                    >
                      {question.description || (
                        <span className="italic text-gray-400">
                          Click to add description
                        </span>
                      )}
                    </Text>
                  )}
                </div>
              )}

              {/* Question Preview */}
              {showPreview && (
                <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-lg">{currentType?.icon}</span>
                    <Text strong className="text-sm">{currentType?.label}</Text>
                    <Text type="secondary" className="text-xs">
                      {currentType?.description}
                    </Text>
                  </div>
                  {renderQuestionPreview()}
                </div>
              )}
            </div>

            {/* Question Controls */}
            <div className="flex flex-col gap-3 min-w-0">
              {/* Question Type Selector */}
              <Select
                value={question.answer_type}
                onChange={(value) => onChange({ answer_type: value })}
                className="w-44"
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
              <div className="flex items-center justify-between">
                {/* Required Toggle */}
                <div className="flex items-center gap-2">
                  <Switch
                    size="small"
                    checked={question.is_required}
                    onChange={(checked) => onChange({ is_required: checked })}
                  />
                  <Text className="text-xs">Required</Text>
                  {question.is_required && (
                    <Tooltip title="This question is required">
                      <CheckCircleOutlined className="text-red-500 text-xs" />
                    </Tooltip>
                  )}
                </div>

                {/* More Options */}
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
                  />
                </Dropdown>
              </div>

              {/* Quick Actions */}
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Tooltip title="Add description">
                  <Button
                    type="text"
                    size="small"
                    icon={<QuestionCircleOutlined />}
                    onClick={() => setEditingDescription(true)}
                  />
                </Tooltip>
                <Tooltip title="Toggle preview">
                  <Button
                    type="text"
                    size="small"
                    icon={<FormOutlined />}
                    onClick={() => setShowPreview(!showPreview)}
                  />
                </Tooltip>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default QuestionCard;