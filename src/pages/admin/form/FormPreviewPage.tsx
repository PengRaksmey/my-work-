import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button, message, Spin, Card, Space } from "antd";
import { ArrowLeftOutlined, EditOutlined } from "@ant-design/icons";
import { formServices, type FormData } from "../../../api/formServices";
import FormPreview from "../../../components/formBuilder/FormPreview";

const FormPreviewPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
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

  const handleEdit = () => {
    navigate(`/admin/forms/${id}/edit`);
  };

  const handleBack = () => {
    navigate("/admin/forms");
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
      <div className="text-center py-16">
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          Form not found
        </h3>
        <p className="text-gray-600 mb-4">
          The form you're looking for doesn't exist or has been deleted.
        </p>
        <Button type="primary" onClick={handleBack}>
          Back to Forms
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              type="text"
              icon={<ArrowLeftOutlined />}
              onClick={handleBack}
              className="flex items-center"
            >
              Back to Forms
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {form.title}
              </h1>
              {form.description && (
                <p className="text-gray-600 mt-1">{form.description}</p>
              )}
            </div>
          </div>
          
          <Space>
            <Button
              type="primary"
              icon={<EditOutlined />}
              onClick={handleEdit}
            >
              Edit Form
            </Button>
          </Space>
        </div>
      </div>

      {/* Preview Content */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <FormPreview form={form} />
      </div>
    </div>
  );
};

export default FormPreviewPage;