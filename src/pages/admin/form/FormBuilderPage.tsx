import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { message } from "antd";
import NewFormBuilder from "../../../components/formBuilder/NewFormBuilder";
import type { FormData as FormDataType } from "../../../api/formServices";

const FormBuilderPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const formId = id ? parseInt(id, 10) : undefined;
  const isEditMode = Boolean(formId);

  const handleSave = (savedForm: FormDataType) => {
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

  const handleClose = () => {
    navigate('/forms');
  };

  return (
    <NewFormBuilder 
      formId={formId} 
      onSave={handleSave}
      onClose={handleClose}
    />
  );
};

export default FormBuilderPage;
