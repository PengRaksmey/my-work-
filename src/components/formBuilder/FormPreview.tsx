import React, { useState } from "react";
import {
  Form as AntForm,
  Input,
  Select,
  Radio,
  Checkbox,
  DatePicker,
  Upload,
  Button,
  Card,
  Divider,
  InputNumber,
} from "antd";
import { UploadOutlined } from "@ant-design/icons";
import type { FormData, Question, QuestionGroup } from "../../api/formServices";

const { TextArea } = Input;
const { Option } = Select;

interface FormPreviewProps {
  form: FormData;
  onSubmit?: (values: any) => void;
}

const FormPreview: React.FC<FormPreviewProps> = ({ form, onSubmit }) => {
  const [antForm] = AntForm.useForm();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (values: any) => {
    setSubmitting(true);
    try {
      onSubmit?.(values);
      console.log("Form values:", values);
    } finally {
      setSubmitting(false);
    }
  };

  const renderQuestion = (question: Question) => {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-6 mb-4">
        {/* Question Title */}
        <div className="mb-4">
          <h3 className="text-lg font-medium text-gray-900 mb-1">
            {question.question_text}
            {question.is_required && <span className="text-red-500 ml-1">*</span>}
          </h3>
          {question.description && (
            <p className="text-sm text-gray-600">{question.description}</p>
          )}
        </div>

        {/* Answer Area */}
        <div className="space-y-3">
          {question.answer_type === "text" && (
            <AntForm.Item
              name={`question_${question.id}`}
              rules={question.is_required ? [{ required: true, message: "This field is required" }] : []}
            >
              <Input
                placeholder="Your answer"
                className="border-0 border-b-2 border-gray-200 hover:border-gray-300 focus:border-blue-500 rounded-none shadow-none px-0"
              />
            </AntForm.Item>
          )}

          {question.answer_type === "textarea" && (
            <AntForm.Item
              name={`question_${question.id}`}
              rules={question.is_required ? [{ required: true, message: "This field is required" }] : []}
            >
              <TextArea
                placeholder="Your answer"
                rows={4}
                className="border border-gray-200 hover:border-gray-300 focus:border-blue-500"
              />
            </AntForm.Item>
          )}

          {question.answer_type === "number" && (
            <AntForm.Item
              name={`question_${question.id}`}
              rules={question.is_required ? [{ required: true, message: "This field is required" }] : []}
            >
              <InputNumber
                placeholder="Your answer"
                className="w-full border-0 border-b-2 border-gray-200 hover:border-gray-300 focus:border-blue-500 rounded-none shadow-none"
                style={{ padding: 0 }}
              />
            </AntForm.Item>
          )}

          {question.answer_type === "select_one" && (
            <AntForm.Item
              name={`question_${question.id}`}
              rules={question.is_required ? [{ required: true, message: "This field is required" }] : []}
            >
              <Select
                placeholder="Choose"
                className="w-full"
                style={{ borderRadius: '8px' }}
              >
                {question.options?.map((option) => (
                  <Option key={option.id || option.value} value={option.value}>
                    {option.option_text}
                  </Option>
                ))}
              </Select>
            </AntForm.Item>
          )}

          {question.answer_type === "radio" && (
            <AntForm.Item
              name={`question_${question.id}`}
              rules={question.is_required ? [{ required: true, message: "This field is required" }] : []}
            >
              <Radio.Group className="w-full">
                <div className="space-y-3">
                  {question.options?.map((option) => (
                    <Radio
                      key={option.id || option.value}
                      value={option.value}
                      className="flex items-center w-full p-3 border border-gray-200 rounded-lg hover:border-gray-300 hover:bg-gray-50"
                    >
                      <span className="ml-2">{option.option_text}</span>
                    </Radio>
                  ))}
                </div>
              </Radio.Group>
            </AntForm.Item>
          )}

          {question.answer_type === "select_multiple" && (
            <AntForm.Item
              name={`question_${question.id}`}
              rules={question.is_required ? [{ required: true, message: "This field is required" }] : []}
            >
              <Checkbox.Group className="w-full">
                <div className="space-y-3">
                  {question.options?.map((option) => (
                    <Checkbox
                      key={option.id || option.value}
                      value={option.value}
                      className="flex items-center w-full p-3 border border-gray-200 rounded-lg hover:border-gray-300 hover:bg-gray-50"
                    >
                      <span className="ml-2">{option.option_text}</span>
                    </Checkbox>
                  ))}
                </div>
              </Checkbox.Group>
            </AntForm.Item>
          )}
        </div>
      </div>
    );
  };

  const renderQuestionGroup = (group: QuestionGroup, index: number) => (
    <div key={group.id || index} className="mb-8">
      {/* Section Header */}
      {group.title !== "Default Section" && (
        <div className="bg-white rounded-lg border border-gray-200 p-6 mb-4">
          <h2 className="text-xl font-medium text-gray-900 mb-2">{group.title}</h2>
          {group.description && (
            <p className="text-gray-600">{group.description}</p>
          )}
        </div>
      )}

      {/* Questions */}
      <div className="space-y-4">
        {group.questions?.map((question, qIndex) => (
          <div key={question.id || qIndex}>
            {renderQuestion(question)}
          </div>
        ))}
      </div>

      {/* Render child groups */}
      {group.children?.map((childGroup, childIndex) => (
        <div key={childGroup.id || childIndex} className="mt-8 ml-6 border-l-4 border-blue-200 pl-6">
          {renderQuestionGroup(childGroup, childIndex)}
        </div>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-purple-50 py-8">
      <div className="max-w-3xl mx-auto px-4">
        {/* Form Header Card */}
        <div className="bg-white rounded-lg border border-gray-200 p-8 mb-6">
          <div className="border-l-4 border-purple-600 pl-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-3">
              {form.title}
            </h1>
            {form.description && (
              <p className="text-lg text-gray-600 leading-relaxed">
                {form.description}
              </p>
            )}
          </div>
          
          {/* Required fields notice */}
          <div className="mt-6 pt-6 border-t border-gray-100">
            <p className="text-sm text-red-600">
              <span className="text-red-500">*</span> Indicates required question
            </p>
          </div>
        </div>

        {/* Form Content */}
        <AntForm
          form={antForm}
          layout="vertical"
          onFinish={handleSubmit}
          scrollToFirstError
        >
          {form.question_groups?.map((group, index) =>
            renderQuestionGroup(group, index)
          )}

          {/* Submit Button */}
          {form.question_groups && form.question_groups.length > 0 && (
            <div className="bg-white rounded-lg border border-gray-200 p-6 text-center">
              <Button
                type="primary"
                htmlType="submit"
                size="large"
                loading={submitting}
                className="bg-purple-600 hover:bg-purple-700 border-purple-600 hover:border-purple-700 px-8 py-2 h-auto text-white font-medium rounded-lg"
              >
                Submit
              </Button>
              <p className="text-xs text-gray-500 mt-3">
                Never submit passwords through Google Forms.
              </p>
            </div>
          )}
        </AntForm>

        {/* Empty State */}
        {(!form.question_groups || form.question_groups.length === 0) && (
          <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
            <div className="text-gray-400 text-lg mb-2">No questions added yet</div>
            <p className="text-gray-500">
              Add some sections and questions to see the preview
            </p>
          </div>
        )}

        {/* Footer */}
        <div className="text-center mt-8">
          <p className="text-sm text-gray-500">
            This content is neither created nor endorsed by Google.
          </p>
        </div>
      </div>
    </div>
  );
};

export default FormPreview;
