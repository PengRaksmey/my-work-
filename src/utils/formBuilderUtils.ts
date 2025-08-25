// FormBuilder utility functions for enhanced functionality

import { FormField, ValidationRule, ConditionRule } from '../components/surveys/FormBuilderTypes';

/**
 * Count total required fields recursively (including fields in sections)
 */
export const getTotalRequiredFieldCount = (fields: FormField[]): number => {
  let count = 0;
  
  fields.forEach((field) => {
    if (field.type === "section") {
      // Count required fields inside sections recursively
      count += getTotalRequiredFieldCount(field.children || []);
    } else {
      // Count this field if it's required
      if (field.required) {
        count += 1;
      }
    }
  });
  
  return count;
};

/**
 * Get all required fields with their paths (for debugging/validation)
 */
export const getAllRequiredFields = (fields: FormField[], parentPath = ''): Array<{field: FormField, path: string}> => {
  const requiredFields: Array<{field: FormField, path: string}> = [];
  
  fields.forEach((field, index) => {
    const currentPath = parentPath ? `${parentPath}.children[${index}]` : `fields[${index}]`;
    
    if (field.type === "section") {
      // Recursively get required fields from children
      if (field.children) {
        requiredFields.push(...getAllRequiredFields(field.children, currentPath));
      }
    } else {
      // Add this field if it's required
      if (field.required) {
        requiredFields.push({
          field,
          path: currentPath
        });
      }
    }
  });
  
  return requiredFields;
};

/**
 * Count fields with validation rules recursively
 */
export const getFieldsWithValidationCount = (fields: FormField[]): number => {
  let count = 0;
  
  fields.forEach((field) => {
    if (field.type === "section") {
      count += getFieldsWithValidationCount(field.children || []);
    } else {
      if (field.validationRules && field.validationRules.length > 0) {
        count += 1;
      }
    }
  });
  
  return count;
};

/**
 * Count fields with conditional logic recursively
 */
export const getFieldsWithConditionalLogicCount = (fields: FormField[]): number => {
  let count = 0;
  
  fields.forEach((field) => {
    if (field.type === "section") {
      count += getFieldsWithConditionalLogicCount(field.children || []);
    } else {
      if (field.conditionRules && field.conditionRules.length > 0) {
        count += 1;
      }
    }
  });
  
  return count;
};

/**
 * Count fields with custom settings recursively
 */
export const getFieldsWithCustomSettingsCount = (fields: FormField[]): number => {
  let count = 0;
  
  fields.forEach((field) => {
    if (field.type === "section") {
      count += getFieldsWithCustomSettingsCount(field.children || []);
      // Check if section itself has custom settings
      if (field.settings && Object.keys(field.settings).length > 0) {
        count += 1;
      }
    } else {
      // Check if field has custom settings beyond the defaults
      if (field.settings && Object.keys(field.settings).length > 0) {
        count += 1;
      }
    }
  });
  
  return count;
};

/**
 * Validate conditional logic rules
 */
export const validateConditionalLogic = (
  fields: FormField[], 
  conditionRules: ConditionRule[]
): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];
  
  // Get all field IDs for validation
  const getAllFieldIds = (formFields: FormField[]): string[] => {
    const ids: string[] = [];
    formFields.forEach(field => {
      ids.push(field.id);
      if (field.children) {
        ids.push(...getAllFieldIds(field.children));
      }
    });
    return ids;
  };
  
  const allFieldIds = getAllFieldIds(fields);
  
  conditionRules.forEach((rule, index) => {
    // Check if the referenced field exists
    if (!allFieldIds.includes(rule.fieldId)) {
      errors.push(`Rule ${index + 1}: Referenced field '${rule.fieldId}' does not exist`);
    }
    
    // Validate operator
    const validOperators = ['equals', 'not_equals', 'contains', 'greater_than', 'less_than'];
    if (!validOperators.includes(rule.operator)) {
      errors.push(`Rule ${index + 1}: Invalid operator '${rule.operator}'`);
    }
    
    // Validate value is provided
    if (rule.value === undefined || rule.value === null || rule.value === '') {
      errors.push(`Rule ${index + 1}: Condition value is required`);
    }
  });
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

/**
 * Validate validation rules
 */
export const validateValidationRules = (
  field: FormField,
  validationRules: ValidationRule[]
): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];
  
  validationRules.forEach((rule, index) => {
    // Check rule type
    const validTypes = ['required', 'min', 'max', 'pattern', 'email', 'url', 'number'];
    if (!validTypes.includes(rule.type)) {
      errors.push(`Rule ${index + 1}: Invalid validation type '${rule.type}'`);
    }
    
    // Validate rule-specific requirements
    switch (rule.type) {
      case 'min':
      case 'max':
        if (rule.value === undefined || rule.value === null) {
          errors.push(`Rule ${index + 1}: ${rule.type} validation requires a value`);
        } else if (typeof rule.value !== 'number' && isNaN(Number(rule.value))) {
          errors.push(`Rule ${index + 1}: ${rule.type} validation value must be a number`);
        }
        break;
        
      case 'pattern':
        if (!rule.value || typeof rule.value !== 'string') {
          errors.push(`Rule ${index + 1}: pattern validation requires a regex string`);
        } else {
          try {
            new RegExp(rule.value as string);
          } catch {
            errors.push(`Rule ${index + 1}: Invalid regex pattern '${rule.value}'`);
          }
        }
        break;
        
      case 'email':
      case 'url':
      case 'required':
      case 'number':
        // These types don't require additional validation
        break;
        
      default:
        errors.push(`Rule ${index + 1}: Unknown validation type '${rule.type}'`);
    }
  });
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

/**
 * Get form statistics for display
 */
export interface FormStatistics {
  totalFields: number;
  totalSections: number;
  requiredFields: number;
  fieldsWithValidation: number;
  fieldsWithConditionalLogic: number;
  fieldsWithCustomSettings: number;
  totalOptions: number;
}

export const getFormStatistics = (fields: FormField[]): FormStatistics => {
  const getTotalSections = (formFields: FormField[]): number => {
    let count = 0;
    formFields.forEach(field => {
      if (field.type === 'section') {
        count += 1;
        if (field.children) {
          count += getTotalSections(field.children);
        }
      }
    });
    return count;
  };
  
  const getTotalOptions = (formFields: FormField[]): number => {
    let count = 0;
    formFields.forEach(field => {
      if (field.type === 'section') {
        if (field.children) {
          count += getTotalOptions(field.children);
        }
      } else {
        if (field.options) {
          count += field.options.length;
        }
      }
    });
    return count;
  };
  
  const getTotalFields = (formFields: FormField[]): number => {
    let count = 0;
    formFields.forEach(field => {
      if (field.type === 'section') {
        if (field.children) {
          count += getTotalFields(field.children);
        }
      } else {
        count += 1;
      }
    });
    return count;
  };
  
  return {
    totalFields: getTotalFields(fields),
    totalSections: getTotalSections(fields),
    requiredFields: getTotalRequiredFieldCount(fields),
    fieldsWithValidation: getFieldsWithValidationCount(fields),
    fieldsWithConditionalLogic: getFieldsWithConditionalLogicCount(fields),
    fieldsWithCustomSettings: getFieldsWithCustomSettingsCount(fields),
    totalOptions: getTotalOptions(fields)
  };
};