// Enhanced FormBuilder statistics display component

import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  CheckCircle, 
  AlertTriangle, 
  Settings, 
  Eye, 
  List,
  Users,
  Hash,
  Zap,
  Info
} from 'lucide-react';
import { FormStatistics } from '@/utils/formBuilderUtils';
import { FormField } from './FormBuilderTypes';

interface FormBuilderStatsDisplayProps {
  formStats: FormStatistics;
  formFields: FormField[];
  className?: string;
  variant?: 'compact' | 'detailed' | 'cards';
}

export const FormBuilderStatsDisplay: React.FC<FormBuilderStatsDisplayProps> = ({
  formStats,
  formFields,
  className = '',
  variant = 'compact'
}) => {
  
  if (variant === 'compact') {
    return (
      <div className={`flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400 ${className}`}>
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 rounded-full bg-blue-500"></div>
          <span>{formStats.totalFields} fields</span>
        </div>
        
        <div className="flex items-center gap-1">
          <CheckCircle className="w-3 h-3 text-green-500" />
          <span>{formStats.requiredFields} required</span>
        </div>
        
        <div className="flex items-center gap-1">
          <AlertTriangle className="w-3 h-3 text-orange-500" />
          <span>{formStats.fieldsWithValidation} validated</span>
        </div>
        
        {formStats.fieldsWithConditionalLogic > 0 && (
          <div className="flex items-center gap-1">
            <Eye className="w-3 h-3 text-purple-500" />
            <span>{formStats.fieldsWithConditionalLogic} conditional</span>
          </div>
        )}
        
        {formStats.totalSections > 0 && (
          <div className="flex items-center gap-1">
            <List className="w-3 h-3 text-gray-500" />
            <span>{formStats.totalSections} sections</span>
          </div>
        )}
      </div>
    );
  }
  
  if (variant === 'detailed') {
    return (
      <div className={`grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 ${className}`}>
        <div className="flex flex-col items-center p-3 bg-blue-50 dark:bg-blue-950/30 rounded-lg">
          <Hash className="w-5 h-5 text-blue-600 dark:text-blue-400 mb-2" />
          <span className="text-lg font-semibold text-blue-900 dark:text-blue-100">
            {formStats.totalFields}
          </span>
          <span className="text-xs text-blue-700 dark:text-blue-300">Total Fields</span>
        </div>
        
        <div className="flex flex-col items-center p-3 bg-green-50 dark:bg-green-950/30 rounded-lg">
          <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 mb-2" />
          <span className="text-lg font-semibold text-green-900 dark:text-green-100">
            {formStats.requiredFields}
          </span>
          <span className="text-xs text-green-700 dark:text-green-300">Required</span>
        </div>
        
        <div className="flex flex-col items-center p-3 bg-orange-50 dark:bg-orange-950/30 rounded-lg">
          <AlertTriangle className="w-5 h-5 text-orange-600 dark:text-orange-400 mb-2" />
          <span className="text-lg font-semibold text-orange-900 dark:text-orange-100">
            {formStats.fieldsWithValidation}
          </span>
          <span className="text-xs text-orange-700 dark:text-orange-300">Validated</span>
        </div>
        
        <div className="flex flex-col items-center p-3 bg-purple-50 dark:bg-purple-950/30 rounded-lg">
          <Eye className="w-5 h-5 text-purple-600 dark:text-purple-400 mb-2" />
          <span className="text-lg font-semibold text-purple-900 dark:text-purple-100">
            {formStats.fieldsWithConditionalLogic}
          </span>
          <span className="text-xs text-purple-700 dark:text-purple-300">Conditional</span>
        </div>
        
        <div className="flex flex-col items-center p-3 bg-gray-50 dark:bg-gray-800/30 rounded-lg">
          <List className="w-5 h-5 text-gray-600 dark:text-gray-400 mb-2" />
          <span className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            {formStats.totalSections}
          </span>
          <span className="text-xs text-gray-700 dark:text-gray-300">Sections</span>
        </div>
        
        <div className="flex flex-col items-center p-3 bg-indigo-50 dark:bg-indigo-950/30 rounded-lg">
          <Settings className="w-5 h-5 text-indigo-600 dark:text-indigo-400 mb-2" />
          <span className="text-lg font-semibold text-indigo-900 dark:text-indigo-100">
            {formStats.fieldsWithCustomSettings}
          </span>
          <span className="text-xs text-indigo-700 dark:text-indigo-300">Custom Settings</span>
        </div>
      </div>
    );
  }
  
  // Cards variant
  return (
    <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 ${className}`}>
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Hash className="w-4 h-4" />
            Form Structure
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex justify-between">
            <span className="text-sm text-gray-600 dark:text-gray-400">Total Fields:</span>
            <Badge variant="secondary">{formStats.totalFields}</Badge>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-gray-600 dark:text-gray-400">Sections:</span>
            <Badge variant="secondary">{formStats.totalSections}</Badge>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-gray-600 dark:text-gray-400">Options:</span>
            <Badge variant="secondary">{formStats.totalOptions}</Badge>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <CheckCircle className="w-4 h-4" />
            Validation & Requirements
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex justify-between">
            <span className="text-sm text-gray-600 dark:text-gray-400">Required Fields:</span>
            <Badge variant={formStats.requiredFields > 0 ? "default" : "secondary"}>
              {formStats.requiredFields}
            </Badge>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-gray-600 dark:text-gray-400">With Validation:</span>
            <Badge variant={formStats.fieldsWithValidation > 0 ? "default" : "secondary"}>
              {formStats.fieldsWithValidation}
            </Badge>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-gray-600 dark:text-gray-400">Completion Rate:</span>
            <Badge variant="outline">
              {Math.round((formStats.fieldsWithValidation / Math.max(formStats.totalFields, 1)) * 100)}%
            </Badge>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Zap className="w-4 h-4" />
            Advanced Features
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex justify-between">
            <span className="text-sm text-gray-600 dark:text-gray-400">Conditional Logic:</span>
            <Badge variant={formStats.fieldsWithConditionalLogic > 0 ? "default" : "secondary"}>
              {formStats.fieldsWithConditionalLogic}
            </Badge>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-gray-600 dark:text-gray-400">Custom Settings:</span>
            <Badge variant={formStats.fieldsWithCustomSettings > 0 ? "default" : "secondary"}>
              {formStats.fieldsWithCustomSettings}
            </Badge>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-gray-600 dark:text-gray-400">Complexity:</span>
            <Badge variant="outline">
              {getComplexityLevel(formStats)}
            </Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// Helper function to determine form complexity
function getComplexityLevel(stats: FormStatistics): string {
  const complexityScore = 
    stats.totalFields * 1 +
    stats.totalSections * 2 +
    stats.fieldsWithValidation * 1.5 +
    stats.fieldsWithConditionalLogic * 3 +
    stats.fieldsWithCustomSettings * 1.2;
  
  if (complexityScore < 5) return 'Simple';
  if (complexityScore < 15) return 'Moderate';
  if (complexityScore < 30) return 'Complex';
  return 'Advanced';
}

export default FormBuilderStatsDisplay;