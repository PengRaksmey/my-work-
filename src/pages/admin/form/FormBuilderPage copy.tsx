import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "antd";
import { ArrowLeftOutlined } from "@ant-design/icons";
import FormBuilder from "../../../components/formBuilder/FormBuilder";
import type { FormData } from "../../../api/formServices";

const FormBuilderPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const formId = id ? parseInt(id) : undefined;

  const handleSave = (form: FormData) => {
    console.log("Form saved:", form);
    // Optionally navigate back to form list
    // navigate('/admin/forms');
  };

  const handlePreview = (form: FormData) => {
    console.log("Form preview:", form);
  };

  const handleBack = () => {
    navigate("/admin/forms");
  };

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center gap-4">
          <Button icon={<ArrowLeftOutlined />} onClick={handleBack} type="text">
            Back to Forms
          </Button>
          <div>
            <h1 className="text-xl font-semibold text-gray-900">
              {formId ? "Edit Form" : "Create New Form"}
            </h1>
            <p className="text-gray-600 text-sm">
              Build and customize your form with drag-and-drop interface
            </p>
          </div>
        </div>
      </div>

      {/* Form Builder */}
      <div className="flex-1">
        <FormBuilder
          formId={formId}
          onSave={handleSave}
          onPreview={handlePreview}
        />
      </div>
    </div>
  );
};

export default FormBuilderPage;
