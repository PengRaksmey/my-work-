import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { message } from "antd";
import FormBuilder from "../../../components/formBuilder/FormBuilder";
import { formServices, type FormData } from "../../../api/formServices";

const FormBuilderPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const formId = id ? parseInt(id, 10) : undefined;
  const isEditMode = Boolean(formId);


  const handleSave = (savedForm: FormData) => {
    message.success(
      `Form "${savedForm.title}" ${
        isEditMode ? "updated" : "created"
      } successfully`
    );

    // If it's a new form, redirect to edit mode with the new ID
    if (!isEditMode && savedForm.id) {
      navigate(`/forms/edit/${savedForm.id}`, { replace: true });
    }
  };

  const handlePreview = (form: FormData) => {
    if (form.id) {
      window.open(`/forms/preview/${form.id}`, "_blank");
    } else {
      message.warning("Please save the form first before previewing");
    }
  };

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Form Builder Content */}
      <div className="flex-1 overflow-hidden">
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
