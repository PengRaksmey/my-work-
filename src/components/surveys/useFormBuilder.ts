import { useState, useCallback, useEffect } from "react";
import { message } from "antd";
import { useNavigate } from "react-router-dom";
import type {
  FormField,
  Survey,
  ApiResponse,
  FieldOption,
  ValidationRule,
  ConditionRule,
} from "./FormBuilderTypes";
import {
  getSurvey,
  createSurvey,
  updateSurvey,
  getFormStructure,
  saveFormStructure,
} from "../../api/surveyServices";
import {
  getTotalRequiredFieldCount,
  getFormStatistics,
  FormStatistics,
} from "../../utils/formBuilderUtils";
import { ResponseValidationService } from "../../services/responseValidationService";
import { ConditionalLogicService } from "../../services/conditionalLogicService";

export const useFormBuilder = (surveyId?: number) => {
  const navigate = useNavigate();

  // State management
  const [formFields, setFormFields] = useState<FormField[]>([]);
  const [selectedField, setSelectedField] = useState<FormField | null>(null);
  const [formTitle, setFormTitle] = useState("Untitled Form");
  const [formDescription, setFormDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [survey, setSurvey] = useState<Survey | null>(null);

  // Generate unique ID
  const generateId = useCallback(
    () => `field_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`,
    []
  );

  // Load survey data when editing
  useEffect(() => {
    if (surveyId) {
      loadSurvey();
    }
  }, [surveyId]);

  const loadSurvey = async () => {
    if (!surveyId) return;

    try {
      setLoading(true);

      // Load survey basic info
      const surveyResponse = await getSurvey(surveyId);
      const surveyData = surveyResponse.data || surveyResponse;

      if (surveyData) {
        setSurvey(surveyData);
        setFormTitle(surveyData.title);
        setFormDescription(surveyData.description || "");
      }

      // Load form structure
      try {
        const structureResponse = await getFormStructure(surveyId);
        const structure = structureResponse.data || structureResponse;

        if (structure.form_fields && Array.isArray(structure.form_fields)) {
          const convertedFields = convertApiFieldsToFormBuilder(
            structure.form_fields
          );
          console.log("Loaded form fields from API:", convertedFields);
          setFormFields(convertedFields);
        }
      } catch (error) {
        console.warn("No existing form structure found:", error);
      }
    } catch (error) {
      console.error("Error loading survey:", error);
      message.error("Failed to load survey");
    } finally {
      setLoading(false);
    }
  };

  // Convert API fields to FormBuilder format recursively
  const convertApiFieldsToFormBuilder = useCallback(
    (fields: Record<string, unknown>[], parentId?: string): FormField[] => {
      return fields.map((field): FormField => {
        const baseField: FormField = {
          id: (field.id as string) || generateId(),
          type: field.type as string,
          label: field.label as string,
          description: (field.description as string) || "",
          placeholder: (field.placeholder as string) || "",
          required: (field.required as boolean) || false,
          allowMultiple: (field.multiple as boolean) || false,
          options: (field.options as FieldOption[]) || [],
          layout:
            ((field.settings as Record<string, unknown>)?.layout as
              | "horizontal"
              | "vertical") || "vertical",
          collapsed:
            ((field.settings as Record<string, unknown>)
              ?.collapsed as boolean) || false,
          validationRules: (field.validation as ValidationRule[]) || undefined,
          conditionRules:
            (field.conditional_logic as ConditionRule[]) || undefined,
          helpText: (field.helpText as string) || undefined,
          defaultValue: (field.defaultValue as string) || undefined,
          minLength: (field.minLength as number) || undefined,
          maxLength: (field.maxLength as number) || undefined,
          minValue: (field.minValue as number) || undefined,
          maxValue: (field.maxValue as number) || undefined,
          pattern: (field.pattern as string) || undefined,
        };

        if (parentId) {
          baseField.parentId = parentId;
        }

        // Recursively convert children
        if (field.children && Array.isArray(field.children)) {
          baseField.children = convertApiFieldsToFormBuilder(
            field.children,
            baseField.id
          );
        }

        return baseField;
      });
    },
    [generateId]
  );

  // Convert FormBuilder fields to API format
  const convertFormBuilderToApi = useCallback(
    (fields: FormField[]): Record<string, unknown>[] => {
      return fields
        .map((field) => {
          const convertedOptions = (field.options || []).map((option) => ({
            id: option.id || undefined,
            label: option.label,
            value: String(option.value),
            description: option.description || undefined,
            isDefault: option.isDefault || false,
            conditionalLogic: option.conditionalLogic || undefined,
            metadata: option.metadata || undefined,
          }));

          if (!field.id || !field.type || !field.label) {
            console.warn("Skipping invalid field:", field);
            return null;
          }

          const baseField: Record<string, unknown> = {
            id: field.id,
            type: field.type,
            label: field.label,
            description: field.description || "",
            required: field.required || false,
            settings: {
              layout: field.layout || "vertical",
              collapsed: field.collapsed || false,
            },
            options: convertedOptions,
          };

          // Add children for sections
          if (field.type === "section" && field.children) {
            const validChildren = convertFormBuilderToApi(
              field.children
            ).filter(Boolean);
            if (validChildren.length > 0) {
              baseField.children = validChildren;
            }
          }

          // Add non-section specific fields
          if (field.type !== "section") {
            return {
              ...baseField,
              placeholder: field.placeholder || "",
              multiple: field.allowMultiple || false,
              validation: field.validationRules || undefined,
              conditionalLogic: field.conditionRules || undefined,
              helpText: field.helpText || undefined,
              defaultValue: field.defaultValue || undefined,
              minLength: field.minLength || undefined,
              maxLength: field.maxLength || undefined,
              minValue: field.minValue || undefined,
              maxValue: field.maxValue || undefined,
              pattern: field.pattern || undefined,
            };
          }

          return baseField;
        })
        .filter(Boolean) as Record<string, unknown>[];
    },
    []
  );

  // Find field by ID recursively
  const findFieldById = useCallback(
    (fields: FormField[], id: string): FormField | null => {
      for (const field of fields) {
        if (field.id === id) return field;
        if (field.children) {
          const found = findFieldById(field.children, id);
          if (found) return found;
        }
      }
      return null;
    },
    []
  );

  // Add new field
  const addField = useCallback(
    (type: string, parentId?: string) => {
      const newField: FormField = {
        id: generateId(),
        type,
        label:
          type === "section"
            ? "New Section"
            : `New ${type.charAt(0).toUpperCase() + type.slice(1)} Field`,
        required: false,
        options: ["select", "multiselect", "radio", "checkbox"].includes(type)
          ? [
              { id: generateId(), label: "Option 1", value: "option_1" },
              { id: generateId(), label: "Option 2", value: "option_2" },
            ]
          : [],
        children: type === "section" ? [] : undefined,
        layout: "vertical",
        collapsed: false,
      };

      if (parentId) {
        // Add to specific section
        setFormFields((prev) => addFieldToParent(prev, parentId, newField));
      } else {
        // Add to root level
        setFormFields((prev) => [...prev, newField]);
      }

      setSelectedField(newField);
    },
    [generateId]
  );

  // Helper function to add field to parent
  const addFieldToParent = useCallback(
    (
      fields: FormField[],
      parentId: string,
      newField: FormField
    ): FormField[] => {
      return fields.map((field) => {
        if (field.id === parentId && field.type === "section") {
          return {
            ...field,
            children: [...(field.children || []), { ...newField, parentId }],
          };
        } else if (field.children) {
          return {
            ...field,
            children: addFieldToParent(field.children, parentId, newField),
          };
        }
        return field;
      });
    },
    []
  );

  // Update field
  const updateField = useCallback(
    (id: string, updates: Partial<FormField>) => {
      const updateInFields = (fields: FormField[]): FormField[] => {
        return fields.map((field) => {
          if (field.id === id) {
            return { ...field, ...updates };
          } else if (field.children) {
            return { ...field, children: updateInFields(field.children) };
          }
          return field;
        });
      };

      setFormFields(updateInFields);

      // Update selected field if it's the one being updated
      if (selectedField?.id === id) {
        setSelectedField((prev) => (prev ? { ...prev, ...updates } : null));
      }
    },
    [selectedField]
  );

  // Delete field
  const deleteField = useCallback(
    (id: string) => {
      const deleteFromFields = (fields: FormField[]): FormField[] => {
        return fields
          .filter((field) => field.id !== id)
          .map((field) => ({
            ...field,
            children: field.children
              ? deleteFromFields(field.children)
              : undefined,
          }));
      };

      setFormFields(deleteFromFields);

      // Clear selection if deleted field was selected
      if (selectedField?.id === id) {
        setSelectedField(null);
      }
    },
    [selectedField]
  );

  // Save form
  const saveForm = useCallback(async () => {
    if (!formTitle.trim()) {
      message.error("Please enter a form title");
      return;
    }

    try {
      setSaving(true);

      const convertedFields = convertFormBuilderToApi(formFields);
      console.log("Converted fields for API:", convertedFields);

      if (surveyId) {
        // Update existing survey
        await updateSurvey(surveyId, {
          title: formTitle,
          description: formDescription,
        });

        await saveFormStructure(surveyId, {
          title: formTitle,
          description: formDescription,
          form_fields: convertedFields,
        });

        message.success("Survey updated successfully");
      } else {
        // Create new survey
        const newSurveyResponse = await createSurvey({
          title: formTitle,
          description: formDescription,
        });

        const newSurvey = newSurveyResponse.data || newSurveyResponse;
        setSurvey(newSurvey);

        await saveFormStructure(newSurvey.id, {
          title: formTitle,
          description: formDescription,
          form_fields: convertedFields,
        });

        message.success("Survey created successfully");
      }

      // Navigate back to survey list
      navigate("/admin/surveys");
    } catch (error) {
      console.error("Error saving survey:", error);

      if (error && typeof error === "object" && "response" in error) {
        const apiError = error as { response: { data: ApiResponse } };
        let errorMessage = apiError.response?.data?.message || "Unknown error";

        if (apiError.response?.data?.fieldErrors) {
          const fieldErrors = Object.entries(apiError.response.data.fieldErrors)
            .map(([field, error]) => `${field}: ${error}`)
            .join("; ");
          errorMessage += ` Field errors: ${fieldErrors}`;
        }

        message.error(`Failed to save survey: ${errorMessage}`);
      } else {
        message.error("Failed to save survey");
      }
    } finally {
      setSaving(false);
    }
  }, [
    formTitle,
    formDescription,
    formFields,
    surveyId,
    convertFormBuilderToApi,
    navigate,
  ]);

  // Enhanced field statistics
  const getRequiredFieldCount = useCallback(() => {
    return getTotalRequiredFieldCount(formFields);
  }, [formFields]);

  const getFormStats = useCallback((): FormStatistics => {
    return getFormStatistics(formFields);
  }, [formFields]);

  // Validation functions
  const validateFormResponse = useCallback(
    (responseData: Record<string, unknown>) => {
      return ResponseValidationService.validateFormResponse(
        formFields,
        responseData
      );
    },
    [formFields]
  );

  const validateFieldValue = useCallback(
    (fieldId: string, value: unknown) => {
      const field = findFieldById(formFields, fieldId);
      if (!field)
        return { isValid: true, message: "", type: "custom" as const };
      return ResponseValidationService.validateField(field, value);
    },
    [formFields, findFieldById]
  );

  // Conditional logic functions
  const evaluateFieldVisibility = useCallback(
    (fieldId: string, responseData: Record<string, unknown>) => {
      const field = findFieldById(formFields, fieldId);
      if (!field)
        return {
          shouldShow: true,
          matchedRules: 0,
          totalRules: 0,
          evaluationDetails: [],
        };
      return ConditionalLogicService.evaluateFieldVisibility(
        field,
        responseData,
        formFields
      );
    },
    [formFields, findFieldById]
  );

  const getFieldsWithConditionalLogic = useCallback(() => {
    return ConditionalLogicService.getFieldsWithConditionalLogic(formFields);
  }, [formFields]);

  return {
    // State
    formFields,
    setFormFields,
    selectedField,
    setSelectedField,
    formTitle,
    setFormTitle,
    formDescription,
    setFormDescription,
    loading,
    saving,
    survey,

    // Actions
    addField,
    updateField,
    deleteField,
    saveForm,
    findFieldById,
    generateId,

    // Enhanced functionality
    getRequiredFieldCount,
    getFormStats,
    validateFormResponse,
    validateFieldValue,
    evaluateFieldVisibility,
    getFieldsWithConditionalLogic,
  };
};

export type FormBuilderHook = ReturnType<typeof useFormBuilder>;
