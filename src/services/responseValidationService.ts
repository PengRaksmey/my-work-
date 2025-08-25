// Response validation service for form submissions

import { FormField, ValidationRule } from '../components/surveys/FormBuilderTypes';

export interface ValidationError {
  fieldId: string;
  fieldLabel: string;
  message: string;
  type: 'required' | 'min' | 'max' | 'pattern' | 'email' | 'url' | 'number' | 'custom';
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
  fieldErrors: Record<string, string>;
}

export class ResponseValidationService {
  
  /**
   * Validate form response data against form fields
   */
  static validateFormResponse(
    formFields: FormField[], 
    responseData: Record<string, unknown>
  ): ValidationResult {
    const errors: ValidationError[] = [];
    const fieldErrors: Record<string, string> = {};
    
    // Validate all fields recursively
    this.validateFieldsRecursively(formFields, responseData, errors, fieldErrors);
    
    return {
      isValid: errors.length === 0,
      errors,
      fieldErrors
    };
  }
  
  /**
   * Validate fields recursively including sections
   */
  private static validateFieldsRecursively(
    fields: FormField[], 
    responseData: Record<string, unknown>,
    errors: ValidationError[],
    fieldErrors: Record<string, string>,
    parentPath = ''
  ): void {
    fields.forEach((field) => {
      if (field.type === 'section') {
        // Validate children in sections
        if (field.children) {
          this.validateFieldsRecursively(
            field.children, 
            responseData, 
            errors, 
            fieldErrors, 
            parentPath + field.label + ' > '
          );
        }
      } else {
        // Validate individual field
        const fieldValue = responseData[field.id];
        const fieldValidation = this.validateField(field, fieldValue);
        
        if (!fieldValidation.isValid) {
          const error: ValidationError = {
            fieldId: field.id,
            fieldLabel: parentPath + field.label,
            message: fieldValidation.message,
            type: fieldValidation.type
          };
          
          errors.push(error);
          fieldErrors[field.id] = fieldValidation.message;
        }
      }
    });
  }
  
  /**
   * Validate a single field value
   */
  static validateField(
    field: FormField, 
    value: unknown
  ): { isValid: boolean; message: string; type: ValidationError['type'] } {
    
    // Check if field should be shown based on conditional logic
    if (!this.shouldShowField(field)) {
      return { isValid: true, message: '', type: 'custom' };
    }
    
    // Check required validation first
    if (field.required) {
      if (value === undefined || value === null || value === '') {
        return {
          isValid: false,
          message: `${field.label} is required`,
          type: 'required'
        };
      }
      
      // Check for empty arrays (multi-select, checkboxes)
      if (Array.isArray(value) && value.length === 0) {
        return {
          isValid: false,
          message: `${field.label} is required`,
          type: 'required'
        };
      }
    }
    
    // If field is empty and not required, skip other validations
    if (!field.required && (value === undefined || value === null || value === '')) {
      return { isValid: true, message: '', type: 'custom' };
    }
    
    // Apply validation rules
    if (field.validationRules && field.validationRules.length > 0) {
      for (const rule of field.validationRules) {
        const ruleResult = this.validateRule(field, value, rule);
        if (!ruleResult.isValid) {
          return ruleResult;
        }
      }
    }
    
    // Apply field-specific constraints
    const constraintResult = this.validateFieldConstraints(field, value);
    if (!constraintResult.isValid) {
      return constraintResult;
    }
    
    return { isValid: true, message: '', type: 'custom' };
  }
  
  /**
   * Validate a specific validation rule
   */
  private static validateRule(
    field: FormField,
    value: unknown, 
    rule: ValidationRule
  ): { isValid: boolean; message: string; type: ValidationError['type'] } {
    
    const stringValue = String(value || '');
    const numericValue = Number(value);
    
    switch (rule.type) {
      case 'required':
        if (value === undefined || value === null || value === '' || 
            (Array.isArray(value) && value.length === 0)) {
          return {
            isValid: false,
            message: rule.message || `${field.label} is required`,
            type: 'required'
          };
        }
        break;
        
      case 'min':
        if (field.type === 'number') {
          if (isNaN(numericValue) || numericValue < (rule.value as number)) {
            return {
              isValid: false,
              message: rule.message || `${field.label} must be at least ${rule.value}`,
              type: 'min'
            };
          }
        } else {
          if (stringValue.length < (rule.value as number)) {
            return {
              isValid: false,
              message: rule.message || `${field.label} must be at least ${rule.value} characters`,
              type: 'min'
            };
          }
        }
        break;
        
      case 'max':
        if (field.type === 'number') {
          if (isNaN(numericValue) || numericValue > (rule.value as number)) {
            return {
              isValid: false,
              message: rule.message || `${field.label} must not exceed ${rule.value}`,
              type: 'max'
            };
          }
        } else {
          if (stringValue.length > (rule.value as number)) {
            return {
              isValid: false,
              message: rule.message || `${field.label} must not exceed ${rule.value} characters`,
              type: 'max'
            };
          }
        }
        break;
        
      case 'pattern':
        try {
          const regex = new RegExp(rule.value as string);
          if (!regex.test(stringValue)) {
            return {
              isValid: false,
              message: rule.message || `${field.label} format is invalid`,
              type: 'pattern'
            };
          }
        } catch {
          console.error(`Invalid regex pattern for field ${field.id}: ${rule.value}`);
        }
        break;
        
      case 'email':
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(stringValue)) {
          return {
            isValid: false,
            message: rule.message || `${field.label} must be a valid email address`,
            type: 'email'
          };
        }
        break;
        
      case 'url':
        try {
          new URL(stringValue);
        } catch {
          return {
            isValid: false,
            message: rule.message || `${field.label} must be a valid URL`,
            type: 'url'
          };
        }
        break;
        
      case 'number':
        if (isNaN(numericValue)) {
          return {
            isValid: false,
            message: rule.message || `${field.label} must be a valid number`,
            type: 'number'
          };
        }
        break;
    }
    
    return { isValid: true, message: '', type: 'custom' };
  }
  
  /**
   * Validate field-specific constraints (minLength, maxLength, etc.)
   */
  private static validateFieldConstraints(
    field: FormField, 
    value: unknown
  ): { isValid: boolean; message: string; type: ValidationError['type'] } {
    
    const stringValue = String(value || '');
    const numericValue = Number(value);
    
    // Check minLength
    if (field.minLength && stringValue.length < field.minLength) {
      return {
        isValid: false,
        message: `${field.label} must be at least ${field.minLength} characters`,
        type: 'min'
      };
    }
    
    // Check maxLength
    if (field.maxLength && stringValue.length > field.maxLength) {
      return {
        isValid: false,
        message: `${field.label} must not exceed ${field.maxLength} characters`,
        type: 'max'
      };
    }
    
    // Check minValue (for number fields)
    if (field.minValue !== undefined && !isNaN(numericValue) && numericValue < field.minValue) {
      return {
        isValid: false,
        message: `${field.label} must be at least ${field.minValue}`,
        type: 'min'
      };
    }
    
    // Check maxValue (for number fields)
    if (field.maxValue !== undefined && !isNaN(numericValue) && numericValue > field.maxValue) {
      return {
        isValid: false,
        message: `${field.label} must not exceed ${field.maxValue}`,
        type: 'max'
      };
    }
    
    // Check pattern
    if (field.pattern) {
      try {
        const regex = new RegExp(field.pattern);
        if (!regex.test(stringValue)) {
          return {
            isValid: false,
            message: `${field.label} format is invalid`,
            type: 'pattern'
          };
        }
      } catch {
        console.error(`Invalid pattern for field ${field.id}: ${field.pattern}`);
      }
    }
    
    return { isValid: true, message: '', type: 'custom' };
  }
  
  /**
   * Check if field should be shown based on conditional logic
   * For now, returns true (assuming field should be shown)
   * In a real implementation, this would evaluate the conditional logic
   */
  private static shouldShowField(field: FormField): boolean {
    // TODO: Implement conditional logic evaluation
    // This would check field.conditionRules against form data
    // and return whether the field should be visible
    return true;
  }
  
  /**
   * Get validation summary for display
   */
  static getValidationSummary(result: ValidationResult): string {
    if (result.isValid) {
      return 'All fields are valid';
    }
    
    const errorCount = result.errors.length;
    const requiredErrors = result.errors.filter(e => e.type === 'required').length;
    
    if (requiredErrors > 0) {
      return `${requiredErrors} required field${requiredErrors > 1 ? 's' : ''} missing${errorCount > requiredErrors ? ` and ${errorCount - requiredErrors} other error${errorCount - requiredErrors > 1 ? 's' : ''}` : ''}`;
    }
    
    return `${errorCount} validation error${errorCount > 1 ? 's' : ''} found`;
  }
}