import React, { useState } from 'react';
import {
  Card,
  Form,
  Input,
  Select,
  Radio,
  Checkbox,
  InputNumber,
  Button,
  Typography,
  Space,
  Divider,
  Badge,
  Alert,
} from 'antd';
import { SendOutlined, EyeOutlined } from '@ant-design/icons';

import type { FormData, Question, QuestionGroup } from '../../api/formServices';
import { useAppSettings } from '../../contexts/useAppSettings';

const { Title, Text } = Typography;
const { TextArea } = Input;
const { Option } = Select;

interface FormPreviewPaneProps {
  form: FormData;
  onSubmit?: (values: Record<string, any>) => void;
}

const FormPreviewPane: React.FC<FormPreviewPaneProps> = ({ form, onSubmit }) => {
  const { resolvedTheme } = useAppSettings();
  const [antForm] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop');

  const handleSubmit = async (values: Record<string, any>) => {
    setSubmitting(true);
    try {
      console.log('Form submission:', values);
      onSubmit?.(values);
      // Simulate submission delay
      await new Promise(resolve => setTimeout(resolve, 1000));
    } finally {
      setSubmitting(false);
    }
  };

  const renderQuestion = (question: Question, questionIndex: number, groupIndex: number) => {
    const fieldName = `group_${groupIndex}_question_${questionIndex}`;
    
    const rules = [
      ...(question.is_required
        ? [{ required: true, message: `${question.question_text} is required` }]
        : []),
    ];

    const commonProps = {
      placeholder: getPlaceholderText(question.answer_type),
      size: 'large' as const,
    };

    switch (question.answer_type) {
      case 'text':
        return (
          <Form.Item
            key={fieldName}
            name={fieldName}
            label={
              <div className="flex items-center gap-2">
                <span>{question.question_text}</span>
                {question.is_required && <span className="text-red-500">*</span>}
              </div>
            }
            help={question.description}
            rules={rules}
            className="mb-6"
          >
            <Input {...commonProps} />
          </Form.Item>
        );

      case 'textarea':
        return (
          <Form.Item
            key={fieldName}
            name={fieldName}
            label={
              <div className="flex items-center gap-2">
                <span>{question.question_text}</span>
                {question.is_required && <span className="text-red-500">*</span>}
              </div>
            }
            help={question.description}
            rules={rules}
            className="mb-6"
          >
            <TextArea rows={4} {...commonProps} />
          </Form.Item>
        );

      case 'number':
        return (
          <Form.Item
            key={fieldName}
            name={fieldName}
            label={
              <div className="flex items-center gap-2">
                <span>{question.question_text}</span>
                {question.is_required && <span className="text-red-500">*</span>}
              </div>
            }
            help={question.description}
            rules={rules}
            className="mb-6"
          >
            <InputNumber className="w-full" {...commonProps} />
          </Form.Item>
        );

      case 'radio':
        return (
          <Form.Item
            key={fieldName}
            name={fieldName}
            label={
              <div className="flex items-center gap-2">
                <span>{question.question_text}</span>
                {question.is_required && <span className="text-red-500">*</span>}
              </div>
            }
            help={question.description}
            rules={rules}
            className="mb-6"
          >
            <Radio.Group className="w-full">
              <Space direction="vertical" className="w-full">
                {question.options?.map((option, optionIndex) => (
                  <Radio
                    key={optionIndex}
                    value={option.value}
                    className="flex items-center p-3 border rounded-lg transition-colors hover:border-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                  >
                    <span className="ml-2">{option.option_text}</span>
                  </Radio>
                ))}
              </Space>
            </Radio.Group>
          </Form.Item>
        );

      case 'select_multiple':
        return (
          <Form.Item
            key={fieldName}
            name={fieldName}
            label={
              <div className="flex items-center gap-2">
                <span>{question.question_text}</span>
                {question.is_required && <span className="text-red-500">*</span>}
              </div>
            }
            help={question.description}
            rules={rules}
            className="mb-6"
          >
            <Checkbox.Group className="w-full">
              <Space direction="vertical" className="w-full">
                {question.options?.map((option, optionIndex) => (
                  <Checkbox
                    key={optionIndex}
                    value={option.value}
                    className="flex items-center p-3 border rounded-lg transition-colors hover:border-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                  >
                    <span className="ml-2">{option.option_text}</span>
                  </Checkbox>
                ))}
              </Space>
            </Checkbox.Group>
          </Form.Item>
        );

      case 'select_one':
        return (
          <Form.Item
            key={fieldName}
            name={fieldName}
            label={
              <div className="flex items-center gap-2">
                <span>{question.question_text}</span>
                {question.is_required && <span className="text-red-500">*</span>}
              </div>
            }
            help={question.description}
            rules={rules}
            className="mb-6"
          >
            <Select {...commonProps}>
              {question.options?.map((option, optionIndex) => (
                <Option key={optionIndex} value={option.value}>
                  {option.option_text}
                </Option>
              ))}
            </Select>
          </Form.Item>
        );

      default:
        return null;
    }
  };

  const renderQuestionGroup = (group: QuestionGroup, groupIndex: number) => {
    const questionCount = group.questions?.length || 0;
    const requiredCount = group.questions?.filter(q => q.is_required).length || 0;

    return (
      <Card key={groupIndex} className="mb-6 shadow-sm">
        {/* Group Header */}
        <div className="mb-6 pb-4 border-b border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between mb-2">
            <Title level={4} className="m-0">
              {group.title}
            </Title>
            <div className="flex items-center gap-2">
              <Badge count={questionCount} color="blue" />
              {requiredCount > 0 && (
                <Badge count={`${requiredCount} required`} color="red" />
              )}
            </div>
          </div>
          {group.description && (
            <Text type="secondary" className="block">
              {group.description}
            </Text>
          )}
        </div>

        {/* Questions */}
        <div className="space-y-6">
          {group.questions?.map((question, questionIndex) =>
            renderQuestion(question, questionIndex, groupIndex)
          )}
        </div>

        {/* Render child groups */}
        {group.children && group.children.length > 0 && (
          <div className="mt-8">
            <Divider>Subsections</Divider>
            <div className="ml-4 border-l-2 border-blue-200 dark:border-blue-700 pl-6">
              {group.children.map((childGroup, childIndex) =>
                renderQuestionGroup(childGroup, childIndex)
              )}
            </div>
          </div>
        )}
      </Card>
    );
  };

  const getPlaceholderText = (answerType: string) => {
    switch (answerType) {
      case 'text': return 'Your answer';
      case 'textarea': return 'Your detailed answer';
      case 'number': return 'Enter number';
      default: return 'Select an option';
    }
  };

  const totalQuestions = form.question_groups?.reduce(
    (total, group) => total + (group.questions?.length || 0), 0
  ) || 0;

  const requiredQuestions = form.question_groups?.reduce(
    (total, group) => total + (group.questions?.filter(q => q.is_required).length || 0), 0
  ) || 0;

  return (
    <div className={`min-h-screen py-8 ${
      previewMode === 'mobile' ? 'max-w-md mx-auto' : 'max-w-4xl mx-auto'
    } px-4`}>
      {/* Preview Controls */}
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <EyeOutlined />
            <Text strong>Form Preview</Text>
          </div>
          <div className="flex items-center gap-2">
            <Button.Group>
              <Button
                type={previewMode === 'desktop' ? 'primary' : 'default'}
                onClick={() => setPreviewMode('desktop')}
                size="small"
              >
                Desktop
              </Button>
              <Button
                type={previewMode === 'mobile' ? 'primary' : 'default'}
                onClick={() => setPreviewMode('mobile')}
                size="small"
              >
                Mobile
              </Button>
            </Button.Group>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <Badge count={totalQuestions} color="blue">
            <Text type="secondary">Total Questions</Text>
          </Badge>
          {requiredQuestions > 0 && (
            <Badge count={requiredQuestions} color="red">
              <Text type="secondary">Required</Text>
            </Badge>
          )}
        </div>
      </div>

      {/* Form Header */}
      <Card className="mb-6 text-center shadow-lg">
        <div className="max-w-2xl mx-auto">
          <Title level={2} className="mb-4">
            {form.title || 'Untitled Form'}
          </Title>
          {form.description && (
            <Text type="secondary" className="text-lg block mb-4">
              {form.description}
            </Text>
          )}
          <Divider />
          <Alert
            message={
              <Text className="text-sm">
                Fields marked with <span className="text-red-500">*</span> are required
              </Text>
            }
            type="info"
            showIcon={false}
            className="border-none bg-blue-50 dark:bg-blue-900/20"
          />
        </div>
      </Card>

      {/* Form Content */}
      {form.question_groups && form.question_groups.length > 0 ? (
        <Form
          form={antForm}
          layout="vertical"
          onFinish={handleSubmit}
          scrollToFirstError
          size="large"
        >
          {form.question_groups.map((group, groupIndex) =>
            renderQuestionGroup(group, groupIndex)
          )}

          {/* Submit Section */}
          <Card className="text-center shadow-sm">
            <Space direction="vertical" size="large">
              <Title level={4}>Ready to Submit?</Title>
              <Text type="secondary">
                Please review your answers before submitting the form.
              </Text>
              <Button
                type="primary"
                size="large"
                icon={<SendOutlined />}
                htmlType="submit"
                loading={submitting}
                className="px-8"
              >
                Submit Form
              </Button>
            </Space>
          </Card>
        </Form>
      ) : (
        /* Empty State */
        <Card className="text-center py-12 shadow-sm">
          <div className="text-gray-400">
            <div className="text-6xl mb-4">📝</div>
            <Title level={4} type="secondary">
              No Questions Yet
            </Title>
            <Text type="secondary">
              Add some sections and questions to see the form preview.
            </Text>
          </div>
        </Card>
      )}

      {/* Footer */}
      <div className="text-center mt-8 py-4 border-t border-gray-200 dark:border-gray-700">
        <Text type="secondary" className="text-sm">
          This is a preview of how your form will appear to respondents.
        </Text>
      </div>
    </div>
  );
};

export default FormPreviewPane;