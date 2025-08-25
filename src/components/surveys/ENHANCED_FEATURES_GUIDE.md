# FormBuilder Enhanced Features Guide

This guide covers all the enhanced features now available in the FormBuilder component for real-world form creation scenarios.

## 🚀 Overview of Enhanced Features

- ✅ **Complete settings management** - Custom field behaviors and styling
- ✅ **Comprehensive validation system** - Client and server-side validation
- ✅ **Smart required field detection** - Recursive detection at all levels
- ✅ **Advanced conditional logic** - Show/hide fields based on user input
- ✅ **Real-world form scenarios** - Business, individual, and nonprofit forms
- ✅ **Proper field ordering** - Fields stay where you put them after save/edit

## 📋 Using the Enhanced useFormBuilder Hook

### Basic Setup

```typescript
import { useFormBuilder } from '@/components/surveys/useFormBuilder';

const MyFormBuilder = ({ surveyId }: { surveyId?: number }) => {
  const {
    // Basic state
    formFields,
    formTitle,
    selectedField,
    loading,
    saving,
    
    // Actions
    addField,
    updateField,
    deleteField,
    saveForm,
    
    // Enhanced functionality
    getRequiredFieldCount,
    getFormStats,
    validateFormResponse,
    validateFieldValue,
    evaluateFieldVisibility,
    getFieldsWithConditionalLogic,
  } = useFormBuilder(surveyId);
  
  // Your component logic here
};
```

### Enhanced Statistics

```typescript
// Get comprehensive form statistics
const stats = getFormStats();
console.log({
  totalFields: stats.totalFields,
  totalSections: stats.totalSections,
  requiredFields: stats.requiredFields,
  fieldsWithValidation: stats.fieldsWithValidation,
  fieldsWithConditionalLogic: stats.fieldsWithConditionalLogic,
  fieldsWithCustomSettings: stats.fieldsWithCustomSettings,
  totalOptions: stats.totalOptions
});

// Display statistics using the component
import FormBuilderStatsDisplay from './FormBuilderStatsDisplay';

<FormBuilderStatsDisplay 
  formStats={stats} 
  formFields={formFields}
  variant="detailed" // or "compact" or "cards"
/>
```

## 🔧 Field Settings

Every field can now have custom settings that control its behavior and appearance:

```typescript
const fieldWithSettings = {
  id: 'enhanced_field',
  type: 'text',
  label: 'Enhanced Text Field',
  settings: {
    // Layout and display
    layout: 'horizontal', // or 'vertical'
    displayStyle: 'outlined', // custom styling
    
    // Behavior settings
    autoCapitalize: true,
    spellCheck: true,
    trimWhitespace: true,
    
    // Input enhancement
    inputType: 'tel', // for better mobile experience
    formatOnInput: true,
    
    // Custom properties
    backgroundColor: '#f8f9fa',
    borderStyle: 'rounded'
  }
};
```

## ✅ Advanced Validation

### Field-Level Validation Rules

```typescript
const fieldWithValidation = {
  id: 'validated_field',
  type: 'text',
  label: 'Full Name',
  required: true,
  
  // Simple constraints
  minLength: 2,
  maxLength: 100,
  pattern: '^[a-zA-Z\\s.-]+$',
  
  // Advanced validation rules
  validation: [
    {
      type: 'required',
      message: 'Full name is required'
    },
    {
      type: 'min',
      value: 2,
      message: 'Name must be at least 2 characters'
    },
    {
      type: 'pattern',
      value: '^[a-zA-Z\\s.-]+$',
      message: 'Name can only contain letters, spaces, dots, and hyphens'
    }
  ]
};
```

### Response Validation

```typescript
// Validate form responses
const responseData = {
  full_name: 'John Doe',
  email: 'john@example.com',
  age: 25
};

const validationResult = validateFormResponse(responseData);

if (!validationResult.isValid) {
  console.log('Validation errors:', validationResult.errors);
  console.log('Field errors:', validationResult.fieldErrors);
}

// Validate individual field
const fieldValidation = validateFieldValue('full_name', 'John');
if (!fieldValidation.isValid) {
  console.log('Field error:', fieldValidation.message);
}
```

### Using the ValidationService

```typescript
import { ResponseValidationService } from '@/services/responseValidationService';

// Get validation summary for UI display
const summary = ResponseValidationService.getValidationSummary(validationResult);
console.log(summary); // "2 required fields missing and 1 other error"
```

## 🔀 Conditional Logic

### Basic Conditional Logic

```typescript
const conditionalField = {
  id: 'business_name',
  type: 'text',
  label: 'Business Name',
  required: true,
  
  // Show this field only if user_type equals 'business'
  conditionalLogic: [
    {
      fieldId: 'user_type',
      operator: 'equals', // 'not_equals', 'contains', 'greater_than', 'less_than'
      value: 'business'
    }
  ],
  
  // Logic operator for multiple conditions
  conditionLogic: 'and' // or 'or'
};
```

### Multiple Conditions

```typescript
const complexConditionalField = {
  id: 'company_size',
  type: 'select',
  label: 'Company Size',
  
  // Show if user is business AND has employees
  conditionalLogic: [
    {
      fieldId: 'user_type',
      operator: 'equals',
      value: 'business'
    },
    {
      fieldId: 'has_employees',
      operator: 'equals',
      value: 'yes'
    }
  ],
  conditionLogic: 'and' // Both conditions must be met
};
```

### Evaluating Visibility

```typescript
// Check if a field should be visible
const responseData = { user_type: 'business', has_employees: 'yes' };
const visibility = evaluateFieldVisibility('company_size', responseData);

console.log({
  shouldShow: visibility.shouldShow,
  matchedRules: visibility.matchedRules,
  totalRules: visibility.totalRules,
  evaluationDetails: visibility.evaluationDetails
});
```

### Using the ConditionalLogicService

```typescript
import { ConditionalLogicService } from '@/services/conditionalLogicService';

// Get all fields with conditional logic
const conditionalFields = getFieldsWithConditionalLogic();

// Validate conditional logic rules
const field = formFields.find(f => f.id === 'business_name');
const validation = ConditionalLogicService.validateConditionalLogicRules(field, formFields);

if (!validation.isValid) {
  console.log('Conditional logic errors:', validation.errors);
}

// Get dependency information
const dependencies = ConditionalLogicService.getDependencyTree(field, formFields);
console.log('This field depends on:', dependencies.dependsOn);
console.log('These fields depend on this:', dependencies.dependents);
```

## 📊 Form Statistics and Utilities

### Using FormBuilder Utils

```typescript
import { 
  getTotalRequiredFieldCount,
  getAllRequiredFields,
  getFieldsWithValidationCount,
  getFormStatistics
} from '@/utils/formBuilderUtils';

// Get required field count (recursive)
const requiredCount = getTotalRequiredFieldCount(formFields);

// Get detailed required field information
const requiredFields = getAllRequiredFields(formFields);
requiredFields.forEach(({ field, path }) => {
  console.log(`Required field: ${field.label} at ${path}`);
});

// Get comprehensive statistics
const stats = getFormStatistics(formFields);
```

## 🌍 Real-World Examples

### Business Registration Form

```typescript
const businessForm = {
  formFields: [
    {
      id: 'user_type',
      type: 'radio',
      label: 'Registration Type',
      required: true,
      options: [
        { id: 'individual', label: 'Individual', value: 'individual' },
        { id: 'business', label: 'Business', value: 'business' },
        { id: 'nonprofit', label: 'Non-profit', value: 'nonprofit' }
      ],
      settings: { layout: 'horizontal', displayStyle: 'cards' }
    },
    {
      id: 'business_details_section',
      type: 'section',
      label: 'Business Details',
      conditionalLogic: [
        { fieldId: 'user_type', operator: 'not_equals', value: 'individual' }
      ],
      settings: { 
        collapsed: false,
        backgroundColor: '#f8f9fa',
        borderStyle: 'rounded'
      },
      children: [
        {
          id: 'business_name',
          type: 'text',
          label: 'Business Name',
          required: true,
          validation: [
            { type: 'required', message: 'Business name is required' },
            { type: 'min', value: 2, message: 'Must be at least 2 characters' }
          ],
          settings: { autoComplete: 'organization' }
        }
      ]
    }
  ]
};
```

### Survey with Skip Logic

```typescript
const surveyWithSkipLogic = {
  formFields: [
    {
      id: 'satisfaction',
      type: 'radio',
      label: 'Overall Satisfaction',
      required: true,
      options: [
        { id: 'very_satisfied', label: 'Very Satisfied', value: '5' },
        { id: 'satisfied', label: 'Satisfied', value: '4' },
        { id: 'neutral', label: 'Neutral', value: '3' },
        { id: 'dissatisfied', label: 'Dissatisfied', value: '2' },
        { id: 'very_dissatisfied', label: 'Very Dissatisfied', value: '1' }
      ]
    },
    {
      id: 'improvement_suggestions',
      type: 'textarea',
      label: 'How can we improve?',
      required: true,
      conditionalLogic: [
        { fieldId: 'satisfaction', operator: 'less_than', value: '4' }
      ],
      validation: [
        { type: 'required', message: 'Please tell us how we can improve' },
        { type: 'min', value: 10, message: 'Please provide detailed feedback' }
      ],
      settings: { rows: 4, characterCount: true, maxLength: 500 }
    }
  ]
};
```

## 🎯 Best Practices

### 1. Field Organization
- Group related fields in sections
- Use clear, descriptive labels
- Add helpful descriptions and help text

### 2. Validation Strategy
- Always validate required fields
- Use appropriate validation types (email, pattern, etc.)
- Provide clear error messages
- Set reasonable constraints (min/max length, value ranges)

### 3. Conditional Logic
- Keep conditions simple and logical
- Test all conditional paths
- Avoid circular dependencies
- Document complex logic

### 4. Settings Configuration
- Use settings for behavior, not data
- Keep settings consistent across similar fields
- Test settings in different devices/browsers

### 5. Performance Considerations
- Minimize deeply nested sections
- Use conditional logic to reduce form complexity
- Cache validation results where appropriate

## 🔍 Debugging and Testing

### Debug Form Structure

```typescript
// Log form statistics
const stats = getFormStats();
console.log('Form Statistics:', stats);

// Check conditional logic
const conditionalFields = getFieldsWithConditionalLogic();
console.log('Fields with conditional logic:', conditionalFields.length);

// Validate all conditional logic rules
conditionalFields.forEach(field => {
  const validation = ConditionalLogicService.validateConditionalLogicRules(field, formFields);
  if (!validation.isValid) {
    console.warn(`Field ${field.id} has invalid conditional logic:`, validation.errors);
  }
});
```

### Test Form Responses

```typescript
// Test with sample data
const sampleResponse = {
  user_type: 'business',
  business_name: 'Acme Corp',
  email: 'contact@acme.com'
};

const validation = validateFormResponse(sampleResponse);
console.log('Validation result:', validation);

// Test field visibility
const visibility = evaluateFieldVisibility('business_name', sampleResponse);
console.log('Should show business name:', visibility.shouldShow);
```

## 💡 Integration Tips

1. **Use TypeScript**: All enhanced features are fully typed
2. **Import selectively**: Only import the utilities you need
3. **Cache calculations**: Use useMemo for expensive operations
4. **Handle loading states**: Use the loading/saving states from the hook
5. **Error boundaries**: Wrap FormBuilder in error boundaries for production

## 🎉 Summary

The enhanced FormBuilder now supports:
- ✅ Complete real-world form scenarios
- ✅ Advanced validation with custom messages
- ✅ Conditional logic with multiple operators
- ✅ Custom field settings and behaviors  
- ✅ Proper field ordering and persistence
- ✅ Comprehensive statistics and utilities
- ✅ Full TypeScript support
- ✅ Production-ready error handling

All features are tested and working with the backend API. The FormBuilder is now ready for complex, real-world form creation scenarios!