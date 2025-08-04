import { Button, Divider, Form, Input, Tabs, message } from "antd";
import { SaveIcon } from "lucide-react";
import { useState, useCallback } from "react";
import DesignForm from "./components/FormDesign";
import Preview from "./components/Preview";
import type { FormDesignData } from "./components/FormDesign";

interface MainFormData {
  title: string;
  description?: string;
}

interface CombinedFormData extends MainFormData, FormDesignData {}

const CreateFormPage = () => {
  const [mainForm] = Form.useForm<MainFormData>();
  const [designForm] = Form.useForm<FormDesignData>();
  const [saving, setSaving] = useState(false);
  const [mainFormValues, setMainFormValues] = useState<MainFormData>(
    {} as MainFormData
  );
  const [designFormValues, setDesignFormValues] = useState<FormDesignData>(
    {} as FormDesignData
  );
  const [messageApi, messageContextHolder] = message.useMessage();

  const validateAllForms = useCallback(async () => {
    const validationPromises = [
      mainForm.validateFields(),
      designForm.validateFields(),
    ];

    try {
      const [mainValues, designValues] = await Promise.all(validationPromises);
      return {
        isValid: true,
        data: { ...mainValues, ...designValues } as CombinedFormData,
      };
    } catch (error) {
      return { isValid: false, error };
    }
  }, [mainForm, designForm]);

  const handleSaveAll = useCallback(async () => {
    setSaving(true);

    try {
      const validation = await validateAllForms();

      if (!validation.isValid) {
        messageApi.error("Please fix validation errors before saving");
        return;
      }

      console.log("Combined form data:", validation.data);

      // Here you would typically make an API call
      // await createForm(validation.data);

      messageApi.success("Form saved successfully!");
    } catch (error) {
      console.error("Save failed:", error);
      messageApi.error("Failed to save form. Please try again.");
    } finally {
      setSaving(false);
    }
  }, [validateAllForms, messageApi]);

  return (
    <>
      {messageContextHolder}
      <div className="space-y-6">
        {/* Main Form Section */}
        <Form
          form={mainForm}
          layout="vertical"
          size="large"
          onValuesChange={(_, allValues) => setMainFormValues(allValues)}
        >
          <Form.Item
            label="Title"
            name="title"
            rules={[{ required: true, message: "Please input title!" }]}
          >
            <Input variant="filled" placeholder="Title" />
          </Form.Item>
          <Form.Item label="Description" name="description">
            <Input variant="filled" placeholder="Description" />
          </Form.Item>
        </Form>

        {/* Save Button */}
        <div className="flex justify-end">
          <Button
            type="primary"
            icon={<SaveIcon />}
            loading={saving}
            onClick={handleSaveAll}
          >
            Save Form
          </Button>
        </div>

        <Divider dashed />

        {/* Tab Forms */}
        <Tabs
          defaultActiveKey="1"
          centered
          items={[
            {
              key: "1",
              label: "Design Form",
              children: (
                <Form
                  form={designForm}
                  layout="vertical"
                  onValuesChange={(_, allValues) =>
                    setDesignFormValues(allValues)
                  }
                >
                  <DesignForm form={designForm} />
                </Form>
              ),
            },
            {
              key: "2",
              label: "Preview",
              children: (
                <Preview
                  mainFormValues={mainFormValues}
                  designFormValues={designFormValues}
                />
              ),
            },
          ]}
        />
      </div>
    </>
  );
};

export default CreateFormPage;
