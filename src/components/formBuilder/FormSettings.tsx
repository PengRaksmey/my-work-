import React from "react";
import { Input, Form, Card, Button } from "antd";
import { SaveOutlined } from "@ant-design/icons";
import type { FormData } from "../../api/formServices";

const { TextArea } = Input;

interface FormSettingsProps {
  form: FormData;
  onChange: (form: FormData) => void;
  onSave?: () => void;
  saving?: boolean;
}

const FormSettings: React.FC<FormSettingsProps> = ({
  form,
  onChange,
  onSave,
  saving = false,
}) => {
  const updateForm = (field: keyof FormData, value: any) => {
    onChange({
      ...form,
      [field]: value,
    });
  };

  return (
    <div className="max-w-4xl mx-auto px-8 py-8">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-8">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Form Settings
            </h2>
            <p className="text-gray-600">
              Configure your form's basic information and settings before
              building questions.
            </p>
          </div>

          <Form layout="vertical" className="space-y-6">
            {/* Form Title */}
            <Form.Item
              label={
                <span className="text-base font-medium text-gray-700">
                  Form Title
                </span>
              }
              className="mb-6"
            >
              <Input
                value={form.title}
                onChange={(e) => updateForm("title", e.target.value)}
                placeholder="Enter your form title"
                className="h-12 text-lg"
                size="large"
              />
              <div className="text-sm text-gray-500 mt-1">
                Give your form a clear, descriptive title
              </div>
            </Form.Item>

            {/* Form Description */}
            <Form.Item
              label={
                <span className="text-base font-medium text-gray-700">
                  Description
                </span>
              }
              className="mb-6"
            >
              <TextArea
                value={form.description}
                onChange={(e) => updateForm("description", e.target.value)}
                placeholder="Describe what this form is for and provide any instructions..."
                rows={4}
                className="resize-none"
                size="large"
              />
              <div className="text-sm text-gray-500 mt-1">
                Explain the purpose of your form and any instructions for users
              </div>
            </Form.Item>

            {/* Save Settings */}
            <div className="flex justify-between items-center pt-6 border-t border-gray-200">
              <div className="text-sm text-gray-600">
                Save your settings before proceeding to build questions
              </div>
              <Button
                type="primary"
                size="large"
                icon={<SaveOutlined />}
                loading={saving}
                onClick={onSave}
                className="h-12 px-8"
              >
                Save Settings
              </Button>
            </div>
          </Form>
        </div>
      </div>

      {/* Help Card */}
      <Card className="mt-6 bg-blue-50 border-blue-200">
        <div className="flex items-start gap-4">
          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
            <span className="text-blue-600 text-lg">💡</span>
          </div>
          <div>
            <h3 className="font-semibold text-blue-900 mb-2">
              Tips for creating effective forms
            </h3>
            <ul className="text-blue-800 space-y-1 text-sm">
              <li>
                • Use clear, specific titles that explain the form's purpose
              </li>
              <li>• Provide helpful descriptions to guide users</li>
              <li>• Start with draft status while building and testing</li>
              <li>• Switch to published when ready to collect responses</li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default FormSettings;
