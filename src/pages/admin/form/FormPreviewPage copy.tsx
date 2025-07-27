import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button, Spin, message } from "antd";
import { ArrowLeftOutlined, EditOutlined } from "@ant-design/icons";
import { formServices } from "../../../api/formServices";
import type { FormData } from "../../../api/formServices";
import FormPreview from "../../../components/formBuilder/FormPreview";

const FormPreviewPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState<FormData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadForm();
    }
  }, [id]);

  const loadForm = async () => {
    if (!id) return;

    setLoading(true);
    try {
      const response = await formServices.getFormStructure(parseInt(id));
      setForm(response.data.form);
    } catch (error) {
      message.error("Failed to load form");
      navigate("/admin/forms");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (values: any) => {
    console.log("Form submission:", values);
    message.success("Form submitted successfully!");
  };

  const handleBack = () => {
    navigate("/admin/forms");
  };

  const handleEdit = () => {
    navigate(`/admin/forms/edit/${id}`);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Spin size="large" />
      </div>
    );
  }

  if (!form) {
    return (
      <div className="text-center py-8">
        <div className="text-gray-500">Form not found</div>
        <Button onClick={handleBack} className="mt-4">
          Back to Forms
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              icon={<ArrowLeftOutlined />}
              onClick={handleBack}
              type="text"
            >
              Back to Forms
            </Button>
            <div>
              <h1 className="text-xl font-semibold text-gray-900">
                Form Preview
              </h1>
              <p className="text-gray-600 text-sm">
                Preview how your form will appear to users
              </p>
            </div>
          </div>

          <Button type="primary" icon={<EditOutlined />} onClick={handleEdit}>
            Edit Form
          </Button>
        </div>
      </div>

      {/* Preview Content */}
      <div className="p-6">
        <FormPreview form={form} onSubmit={handleSubmit} />
      </div>
    </div>
  );
};

export default FormPreviewPage;
