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
import { useAppSettings } from "../../contexts/useAppSettings";
import type { FormData, Question, QuestionGroup } from "../../api/formServices";

const { TextArea } = Input;
const { Option } = Select;

interface FormPreviewProps {
  form: FormData;
  onSubmit?: (values: any) => void;
}

const FormPreview: React.FC<FormPreviewProps> = ({ form, onSubmit }) => {
  const { resolvedTheme, themeConfig } = useAppSettings();
  const [antForm] = AntForm.useForm();
  const [submitting, setSubmitting] = useState(false);

  // Get font sizes from themeConfig following app pattern
  const baseFontSize = themeConfig?.token?.fontSize || 16;
  const largeFontSize = (themeConfig?.token?.fontSizeLG || 18) + 2;
  const xlFontSize = (themeConfig?.token?.fontSizeXL || 20) + 2;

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
      <div className={`rounded-xl border p-6 mb-4 backdrop-blur-sm transition-all duration-200 ${
        resolvedTheme === "dark"
          ? "bg-slate-800/90 border-slate-700/50 shadow-lg"
          : "bg-white/95 border-slate-200/50 shadow-md"
      }`}>
        {/* Question Title */}
        <div className="mb-4">
          <h3 className={`font-medium mb-1 ${
            resolvedTheme === "dark" ? "text-slate-100" : "text-slate-900"
          }`} style={{ fontSize: `${largeFontSize}px` }}>
            {question.question_text}
            {question.is_required && <span className="text-red-500 ml-1">*</span>}
          </h3>
          {question.description && (
            <p className={`text-sm ${
              resolvedTheme === "dark" ? "text-slate-300" : "text-slate-600"
            }`}>{question.description}</p>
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
                className={`border-0 border-b-2 rounded-none shadow-none px-0 ${
                  resolvedTheme === "dark" ? "text-slate-200" : "text-slate-800"
                }`}
                style={{
                  background: "transparent",
                  borderBottomColor: resolvedTheme === "dark" ? "#64748b" : "#cbd5e1",
                }}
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
                className={`rounded-lg ${
                  resolvedTheme === "dark"
                    ? "border-slate-600 bg-slate-700/50 text-slate-200"
                    : "border-slate-300 bg-white text-slate-800"
                }`}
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
                className={`w-full border-0 border-b-2 rounded-none shadow-none ${
                  resolvedTheme === "dark" ? "text-slate-200" : "text-slate-800"
                }`}
                style={{
                  padding: 0,
                  background: "transparent",
                  borderBottomColor: resolvedTheme === "dark" ? "#64748b" : "#cbd5e1",
                }}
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
                className={`w-full rounded-lg ${
                  resolvedTheme === "dark"
                    ? "border-slate-600 bg-slate-700/50"
                    : "border-slate-300 bg-white"
                }`}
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
                      className={`flex items-center w-full p-3 border rounded-lg transition-all duration-200 ${
                        resolvedTheme === "dark"
                          ? "border-slate-600 hover:border-slate-500 hover:bg-slate-700/50"
                          : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                      }`}
                    >
                      <span className={`ml-2 ${
                        resolvedTheme === "dark" ? "text-slate-200" : "text-slate-800"
                      }`}>{option.option_text}</span>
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
                      className={`flex items-center w-full p-3 border rounded-lg transition-all duration-200 ${
                        resolvedTheme === "dark"
                          ? "border-slate-600 hover:border-slate-500 hover:bg-slate-700/50"
                          : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                      }`}
                    >
                      <span className={`ml-2 ${
                        resolvedTheme === "dark" ? "text-slate-200" : "text-slate-800"
                      }`}>{option.option_text}</span>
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
        <div className={`rounded-xl border p-6 mb-4 backdrop-blur-sm ${
          resolvedTheme === "dark"
            ? "bg-slate-800/90 border-slate-700/50 shadow-lg"
            : "bg-white/95 border-slate-200/50 shadow-md"
        }`}>
          <h2 className={`font-medium mb-2 ${
            resolvedTheme === "dark" ? "text-slate-100" : "text-slate-900"
          }`} style={{ fontSize: `${xlFontSize}px` }}>{group.title}</h2>
          {group.description && (
            <p className={`${
              resolvedTheme === "dark" ? "text-slate-300" : "text-slate-600"
            }`}>{group.description}</p>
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
        <div key={childGroup.id || childIndex} className={`mt-8 ml-6 border-l-4 pl-6 ${
          resolvedTheme === "dark" ? "border-blue-600/50" : "border-blue-300/60"
        }`}>
          {renderQuestionGroup(childGroup, childIndex)}
        </div>
      ))}
    </div>
  );

  return (
    <div className={`min-h-screen py-8 ${
      resolvedTheme === "dark"
        ? "bg-gradient-to-br from-slate-900 via-gray-900 to-slate-800"
        : "bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-50"
    }`}>
      <div className="max-w-3xl mx-auto px-4">
        {/* Form Header Card */}
        <div className={`rounded-xl border p-8 mb-6 backdrop-blur-sm shadow-xl ${
          resolvedTheme === "dark"
            ? "bg-slate-800/90 border-slate-700/50"
            : "bg-white/95 border-slate-200/50"
        }`}>
          <div className={`border-l-4 pl-6 ${
            resolvedTheme === "dark" ? "border-blue-500" : "border-purple-600"
          }`}>
            <h1 className={`font-bold mb-3 ${
              resolvedTheme === "dark" ? "text-slate-100" : "text-slate-900"
            }`} style={{ fontSize: `${xlFontSize + 6}px` }}>
              {form.title}
            </h1>
            {form.description && (
              <p className={`leading-relaxed ${
                resolvedTheme === "dark" ? "text-slate-300" : "text-slate-600"
              }`} style={{ fontSize: `${largeFontSize}px` }}>
                {form.description}
              </p>
            )}
          </div>
          
          {/* Required fields notice */}
          <div className={`mt-6 pt-6 border-t ${
            resolvedTheme === "dark" ? "border-slate-700" : "border-slate-200"
          }`}>
            <p className="text-sm text-red-500">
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
            <div className={`rounded-xl border p-6 text-center backdrop-blur-sm ${
              resolvedTheme === "dark"
                ? "bg-slate-800/90 border-slate-700/50 shadow-lg"
                : "bg-white/95 border-slate-200/50 shadow-md"
            }`}>
              <Button
                type="primary"
                htmlType="submit"
                size="large"
                loading={submitting}
                className={`px-8 py-2 h-auto font-medium rounded-lg ${
                  resolvedTheme === "dark"
                    ? "bg-blue-600 hover:bg-blue-700 border-blue-600 hover:border-blue-700"
                    : "bg-purple-600 hover:bg-purple-700 border-purple-600 hover:border-purple-700"
                } text-white`}
              >
                Submit
              </Button>
              <p className={`text-xs mt-3 ${
                resolvedTheme === "dark" ? "text-slate-400" : "text-slate-500"
              }`}>
                Never submit passwords through Google Forms.
              </p>
            </div>
          )}
        </AntForm>

        {/* Empty State */}
        {(!form.question_groups || form.question_groups.length === 0) && (
          <div className={`rounded-xl border p-12 text-center backdrop-blur-sm ${
            resolvedTheme === "dark"
              ? "bg-slate-800/90 border-slate-700/50 shadow-lg"
              : "bg-white/95 border-slate-200/50 shadow-md"
          }`}>
            <div className={`text-lg mb-2 ${
              resolvedTheme === "dark" ? "text-slate-400" : "text-slate-500"
            }`}>No questions added yet</div>
            <p className={`${
              resolvedTheme === "dark" ? "text-slate-500" : "text-slate-600"
            }`}>
              Add some sections and questions to see the preview
            </p>
          </div>
        )}

        {/* Footer */}
        <div className="text-center mt-8">
          <p className={`text-sm ${
            resolvedTheme === "dark" ? "text-slate-500" : "text-slate-600"
          }`}>
            This content is neither created nor endorsed by Google.
          </p>
        </div>
      </div>
    </div>
  );
};

export default FormPreview;
