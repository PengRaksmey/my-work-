import { FormField, ValidationResult } from './FormBuilderTypes';

export class FormBuilderValidator {
  
  // Validate entire form structure
  static validateForm(formFields: FormField[], formTitle: string): ValidationResult {
    const errors: Record<string, string> = {};
    
    // Validate form title
    if (!formTitle.trim()) {
      errors.title = 'Form title is required';
    } else if (formTitle.length > 255) {
      errors.title = 'Form title must be less than 255 characters';
    }
    
    // Validate fields
    const usedIds = new Set<string>();
    this.validateFieldsRecursively(formFields, errors, usedIds);
    
    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }
  
  // Validate fields recursively
  private static validateFieldsRecursively(
    fields: FormField[], 
    errors: Record<string, string>, 
    usedIds: Set<string>,
    path = 'form'
  ): void {
    fields.forEach((field, index) => {
      const fieldPath = `${path}.fields[${index}]`;
      
      // Check required fields
      if (!field.id) {
        errors[`${fieldPath}.id`] = 'Field ID is required';
      } else if (usedIds.has(field.id)) {
        errors[`${fieldPath}.id`] = `Duplicate field ID: ${field.id}`;
      } else {
        usedIds.add(field.id);
      }
      
      if (!field.type) {
        errors[`${fieldPath}.type`] = 'Field type is required';
      }
      
      if (!field.label?.trim()) {
        errors[`${fieldPath}.label`] = 'Field label is required';
      } else if (field.label.length > 255) {
        errors[`${fieldPath}.label`] = 'Field label must be less than 255 characters';
      }
      
      // Validate field-specific requirements
      this.validateFieldType(field, errors, fieldPath);
      
      // Validate options for choice fields
      this.validateFieldOptions(field, errors, fieldPath);
      
      // Validate validation rules
      this.validateValidationRules(field, errors, fieldPath);
      
      // Recursively validate children
      if (field.children && field.children.length > 0) {
        this.validateFieldsRecursively(field.children, errors, usedIds, `${fieldPath}.children`);
      }
    });
  }
  
  // Validate field type specific requirements
  private static validateFieldType(field: FormField, errors: Record<string, string>, path: string): void {
    const allowedTypes = [
      'text', 'textarea', 'email', 'number', 'phone', 'url', 'password',
      'select', 'multiselect', 'radio', 'checkbox', 
      'date', 'time', 'datetime',
      'file', 'rating', 'slider', 'hidden', 'separator', 'html', 'section'
    ];
    
    if (!allowedTypes.includes(field.type)) {
      errors[`${path}.type`] = `Invalid field type: ${field.type}`;
    }
    
    // Specific validations for certain field types
    switch (field.type) {
      case 'number':
      case 'rating':
      case 'slider':
        if (field.minValue !== undefined && field.maxValue !== undefined) {
          if (field.minValue >= field.maxValue) {
            errors[`${path}.range`] = 'Minimum value must be less than maximum value';
          }
        }
        break;
        
      case 'text':
      case 'textarea':
        if (field.minLength !== undefined && field.maxLength !== undefined) {
          if (field.minLength >= field.maxLength) {
            errors[`${path}.length`] = 'Minimum length must be less than maximum length';
          }
        }
        break;
        
      case 'section':
        if (field.children && field.children.length === 0) {
          errors[`${path}.children`] = 'Sections should contain at least one field';
        }
        break;
    }
  }
  
  // Validate field options
  private static validateFieldOptions(field: FormField, errors: Record<string, string>, path: string): void {
    const choiceFields = ['select', 'multiselect', 'radio', 'checkbox'];
    
    if (choiceFields.includes(field.type)) {
      if (!field.options || field.options.length === 0) {
        errors[`${path}.options`] = `${field.type} field must have at least one option`;
      } else {
        const optionValues = new Set<string>();
        const optionLabels = new Set<string>();
        
        field.options.forEach((option, optIndex) => {
          const optionPath = `${path}.options[${optIndex}]`;
          
          if (!option.label?.trim()) {
            errors[`${optionPath}.label`] = 'Option label is required';
          } else if (optionLabels.has(option.label)) {
            errors[`${optionPath}.label`] = `Duplicate option label: ${option.label}`;
          } else {
            optionLabels.add(option.label);
          }
          
          const optionValue = String(option.value);
          if (!optionValue.trim()) {
            errors[`${optionPath}.value`] = 'Option value is required';
          } else if (optionValues.has(optionValue)) {
            errors[`${optionPath}.value`] = `Duplicate option value: ${optionValue}`;
          } else {
            optionValues.add(optionValue);
          }
        });
      }
    }
  }
  
  // Validate validation rules
  private static validateValidationRules(field: FormField, errors: Record<string, string>, path: string): void {
    if (!field.validationRules) return;
    
    field.validationRules.forEach((rule, ruleIndex) => {
      const rulePath = `${path}.validationRules[${ruleIndex}]`;
      
      if (!rule.type) {
        errors[`${rulePath}.type`] = 'Validation rule type is required';
        return;
      }
      
      // Validate rule-specific requirements
      switch (rule.type) {
        case 'min':
        case 'max':
          if (rule.value === undefined || rule.value === null) {
            errors[`${rulePath}.value`] = `${rule.type} validation rule requires a value`;
          } else if (typeof rule.value !== 'number') {
            errors[`${rulePath}.value`] = `${rule.type} validation rule value must be a number`;
          }
          break;
          
        case 'pattern':
          if (!rule.value || typeof rule.value !== 'string') {
            errors[`${rulePath}.value`] = 'Pattern validation rule requires a valid regex pattern';
          } else {
            try {
              new RegExp(rule.value as string);
            } catch {
              errors[`${rulePath}.value`] = 'Invalid regex pattern';
            }
          }
          break;
      }
    });
  }
  
  // Validate individual field
  static validateField(field: FormField): ValidationResult {
    const errors: Record<string, string> = {};
    const usedIds = new Set<string>();
    
    this.validateFieldsRecursively([field], errors, usedIds, 'field');
    
    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }
  
  // Get human-readable error messages
  static getErrorSummary(validationResult: ValidationResult): string[] {
    if (validationResult.isValid) return [];
    
    return Object.entries(validationResult.errors).map(([path, message]) => {
      // Simplify path for user readability
      const simplifiedPath = path
        .replace(/^form\.fields\[(\d+)\]/, 'Field $1')
        .replace(/\.children\.fields\[(\d+)\]/, ' > Field $1')
        .replace(/\.options\[(\d+)\]/, ' > Option $1')
        .replace(/\.validationRules\[(\d+)\]/, ' > Validation Rule $1');
      
      return `${simplifiedPath}: ${message}`;
    });
  }
  
  // Check if form has any content
  static hasContent(formFields: FormField[]): boolean {
    if (formFields.length === 0) return false;
    
    // Check if there are any non-section fields or sections with fields
    const hasFields = (fields: FormField[]): boolean => {
      return fields.some(field => {
        if (field.type === 'section') {
          return field.children && hasFields(field.children);
        }
        return true; // Non-section field counts as content
      });
    };
    
    return hasFields(formFields);
  }
  
  // Get form statistics
  static getFormStatistics(formFields: FormField[]): {
    totalSections: number;
    totalFields: number;
    totalOptions: number;
    maxNestingDepth: number;
  } {
    let totalSections = 0;
    let totalFields = 0;
    let totalOptions = 0;
    let maxDepth = 0;
    
    const countRecursively = (fields: FormField[], depth = 0): void => {
      maxDepth = Math.max(maxDepth, depth);
      
      fields.forEach(field => {
        if (field.type === 'section') {
          totalSections++;
          if (field.children) {
            countRecursively(field.children, depth + 1);
          }
        } else {
          totalFields++;
          totalOptions += field.options?.length || 0;
        }
      });
    };
    
    countRecursively(formFields);
    
    return {
      totalSections,
      totalFields,
      totalOptions,
      maxNestingDepth: maxDepth
    };
  }
}