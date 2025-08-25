// Conditional logic service for dynamic field visibility

import { FormField, ConditionRule } from '../components/surveys/FormBuilderTypes';

export interface ConditionalLogicResult {
  shouldShow: boolean;
  matchedRules: number;
  totalRules: number;
  evaluationDetails: Array<{
    rule: ConditionRule;
    result: boolean;
    reason: string;
  }>;
}

export class ConditionalLogicService {
  
  /**
   * Evaluate if a field should be shown based on its conditional logic rules
   */
  static evaluateFieldVisibility(
    field: FormField,
    formData: Record<string, unknown>,
    allFields: FormField[]
  ): ConditionalLogicResult {
    
    // If field has no conditional logic, it should always be shown
    if (!field.conditionRules || field.conditionRules.length === 0) {
      return {
        shouldShow: true,
        matchedRules: 0,
        totalRules: 0,
        evaluationDetails: []
      };
    }
    
    const evaluationDetails = field.conditionRules.map(rule => {
      return this.evaluateRule(rule, formData, allFields);
    });
    
    const matchedRules = evaluationDetails.filter(detail => detail.result).length;
    const totalRules = field.conditionRules.length;
    
    // Determine visibility based on logic operator (default to 'and')
    const logicOperator = field.conditionLogic || 'and';
    let shouldShow: boolean;
    
    if (logicOperator === 'or') {
      // Show if ANY condition is met
      shouldShow = matchedRules > 0;
    } else {
      // Show if ALL conditions are met (default 'and' behavior)
      shouldShow = matchedRules === totalRules;
    }
    
    return {
      shouldShow,
      matchedRules,
      totalRules,
      evaluationDetails
    };
  }
  
  /**
   * Evaluate a single conditional rule
   */
  private static evaluateRule(
    rule: ConditionRule,
    formData: Record<string, unknown>,
    allFields: FormField[]
  ): { rule: ConditionRule; result: boolean; reason: string } {
    
    // Find the field being referenced
    const referencedField = this.findFieldById(allFields, rule.fieldId);
    if (!referencedField) {
      return {
        rule,
        result: false,
        reason: `Referenced field '${rule.fieldId}' not found`
      };
    }
    
    // Get the value of the referenced field
    const fieldValue = formData[rule.fieldId];
    
    // Evaluate the condition based on operator
    const result = this.evaluateOperator(rule.operator, fieldValue, rule.value);
    
    let reason = '';
    if (result) {
      reason = `${referencedField.label} (${fieldValue}) ${this.getOperatorDescription(rule.operator)} ${rule.value}`;
    } else {
      reason = `${referencedField.label} (${fieldValue}) does not ${this.getOperatorDescription(rule.operator)} ${rule.value}`;
    }
    
    return {
      rule,
      result,
      reason
    };
  }
  
  /**
   * Evaluate a condition operator
   */
  private static evaluateOperator(
    operator: ConditionRule['operator'],
    fieldValue: unknown,
    conditionValue: string | number
  ): boolean {
    
    // Convert values to strings for comparison (except for numeric operators)
    const fieldStr = String(fieldValue || '');
    const conditionStr = String(conditionValue);
    const fieldNum = Number(fieldValue);
    const conditionNum = Number(conditionValue);
    
    switch (operator) {
      case 'equals':
        return fieldStr === conditionStr;
        
      case 'not_equals':
        return fieldStr !== conditionStr;
        
      case 'contains':
        return fieldStr.toLowerCase().includes(conditionStr.toLowerCase());
        
      case 'greater_than':
        if (!isNaN(fieldNum) && !isNaN(conditionNum)) {
          return fieldNum > conditionNum;
        }
        // Fallback to string comparison
        return fieldStr > conditionStr;
        
      case 'less_than':
        if (!isNaN(fieldNum) && !isNaN(conditionNum)) {
          return fieldNum < conditionNum;
        }
        // Fallback to string comparison
        return fieldStr < conditionStr;
        
      default:
        console.error(`Unknown operator: ${operator}`);
        return false;
    }
  }
  
  /**
   * Get human-readable description of an operator
   */
  private static getOperatorDescription(operator: ConditionRule['operator']): string {
    switch (operator) {
      case 'equals':
        return 'equals';
      case 'not_equals':
        return 'does not equal';
      case 'contains':
        return 'contains';
      case 'greater_than':
        return 'is greater than';
      case 'less_than':
        return 'is less than';
      default:
        return operator;
    }
  }
  
  /**
   * Find a field by ID recursively
   */
  private static findFieldById(fields: FormField[], id: string): FormField | null {
    for (const field of fields) {
      if (field.id === id) return field;
      if (field.children) {
        const found = this.findFieldById(field.children, id);
        if (found) return found;
      }
    }
    return null;
  }
  
  /**
   * Get all fields that have conditional logic
   */
  static getFieldsWithConditionalLogic(fields: FormField[]): FormField[] {
    const conditionalFields: FormField[] = [];
    
    const findConditionalFields = (formFields: FormField[]) => {
      formFields.forEach(field => {
        if (field.conditionRules && field.conditionRules.length > 0) {
          conditionalFields.push(field);
        }
        if (field.children) {
          findConditionalFields(field.children);
        }
      });
    };
    
    findConditionalFields(fields);
    return conditionalFields;
  }
  
  /**
   * Validate conditional logic rules for consistency
   */
  static validateConditionalLogicRules(
    field: FormField,
    allFields: FormField[]
  ): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];
    
    if (!field.conditionRules || field.conditionRules.length === 0) {
      return { isValid: true, errors: [] };
    }
    
    field.conditionRules.forEach((rule, index) => {
      // Check if referenced field exists
      const referencedField = this.findFieldById(allFields, rule.fieldId);
      if (!referencedField) {
        errors.push(`Rule ${index + 1}: Referenced field '${rule.fieldId}' does not exist`);
        return;
      }
      
      // Check for circular dependencies
      if (this.hasCircularDependency(field, referencedField, allFields)) {
        errors.push(`Rule ${index + 1}: Circular dependency detected with field '${rule.fieldId}'`);
      }
      
      // Validate operator
      const validOperators = ['equals', 'not_equals', 'contains', 'greater_than', 'less_than'];
      if (!validOperators.includes(rule.operator)) {
        errors.push(`Rule ${index + 1}: Invalid operator '${rule.operator}'`);
      }
      
      // Validate condition value
      if (rule.value === undefined || rule.value === null || rule.value === '') {
        errors.push(`Rule ${index + 1}: Condition value is required`);
      }
      
      // Check if the referenced field type is compatible with the operator
      if (referencedField.type === 'checkbox' && rule.operator !== 'contains') {
        console.warn(`Rule ${index + 1}: Using operator '${rule.operator}' with checkbox field may not work as expected`);
      }
    });
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }
  
  /**
   * Check for circular dependencies in conditional logic
   */
  private static hasCircularDependency(
    sourceField: FormField,
    targetField: FormField,
    allFields: FormField[],
    visited = new Set<string>()
  ): boolean {
    
    if (visited.has(targetField.id)) {
      return true; // Found a cycle
    }
    
    if (!targetField.conditionRules) {
      return false; // No dependencies from this field
    }
    
    visited.add(targetField.id);
    
    for (const rule of targetField.conditionRules) {
      if (rule.fieldId === sourceField.id) {
        return true; // Direct circular dependency
      }
      
      const nextField = this.findFieldById(allFields, rule.fieldId);
      if (nextField && this.hasCircularDependency(sourceField, nextField, allFields, new Set(visited))) {
        return true; // Indirect circular dependency
      }
    }
    
    visited.delete(targetField.id);
    return false;
  }
  
  /**
   * Get dependency tree for a field (for debugging)
   */
  static getDependencyTree(field: FormField, allFields: FormField[]): {
    dependsOn: string[];
    dependents: string[];
  } {
    const dependsOn: string[] = [];
    const dependents: string[] = [];
    
    // Find what this field depends on
    if (field.conditionRules) {
      field.conditionRules.forEach(rule => {
        dependsOn.push(rule.fieldId);
      });
    }
    
    // Find what depends on this field
    const findDependents = (formFields: FormField[]) => {
      formFields.forEach(f => {
        if (f.conditionRules) {
          f.conditionRules.forEach(rule => {
            if (rule.fieldId === field.id) {
              dependents.push(f.id);
            }
          });
        }
        if (f.children) {
          findDependents(f.children);
        }
      });
    };
    
    findDependents(allFields);
    
    return {
      dependsOn: [...new Set(dependsOn)], // Remove duplicates
      dependents: [...new Set(dependents)] // Remove duplicates
    };
  }
}