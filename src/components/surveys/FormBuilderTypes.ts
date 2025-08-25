// FormBuilder Types - Centralized type definitions
export interface FieldOption {
  id?: string;
  label: string;
  value: string | number;
  description?: string;
  isDefault?: boolean;
  conditionalLogic?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
}

export interface ValidationRule {
  type: 'required' | 'min' | 'max' | 'pattern' | 'email' | 'url' | 'number';
  value?: string | number;
  message?: string;
}

export interface ConditionRule {
  id?: string;
  fieldId?: string;
  sourceFieldId?: string;
  operator: 'equals' | 'not_equals' | 'contains' | 'greater_than' | 'less_than';
  value: string | number;
}

export interface FormField {
  id: string;
  type: string;
  label: string;
  placeholder?: string;
  required?: boolean;
  options?: FieldOption[];
  children?: FormField[];
  description?: string;
  collapsed?: boolean;
  parentId?: string;
  layout?: "horizontal" | "vertical";
  isValidation?: boolean;
  validationRules?: ValidationRule[] | Record<string, unknown> | null;
  validationMessage?: string;
  allowMultiple?: boolean;
  isConditional?: boolean;
  conditionRules?: ConditionRule[];
  conditionLogic?: "and" | "or";
  conditionalLogic?: Record<string, unknown>; // Backend compatibility
  // Additional properties for real-world usage
  helpText?: string;
  defaultValue?: string;
  minLength?: number;
  maxLength?: number;
  minValue?: number;
  maxValue?: number;
  pattern?: string;
  multiple?: boolean; // Backend compatibility
  settings?: Record<string, unknown>;
}

export interface Survey {
  id: number;
  title: string;
  description?: string;
  status: 'draft' | 'active' | 'closed';
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export interface FormBuilderProps {
  surveyId?: number;
}

export interface ApiResponse<T = unknown> {
  message: string;
  data: T;
  statistics?: {
    total_sections: number;
    total_fields: number;
    total_options: number;
  };
  errors?: Record<string, string[]>;
  fieldErrors?: Record<string, string>;
}

export interface DragEndEvent {
  active: { id: string };
  over: { id: string } | null;
}

export interface FieldPosition {
  index: number;
  parent?: string;
}

// Field type definitions for toolbar
export interface FieldType {
  type: string;
  label: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  category?: 'input' | 'choice' | 'display' | 'layout';
}

// Form validation result
export interface ValidationResult {
  isValid: boolean;
  errors: Record<string, string>;
}