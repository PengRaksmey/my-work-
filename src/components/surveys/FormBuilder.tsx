import React, { useState, useEffect } from "react";
import { useAppSettings } from "@/contexts/useAppSettings";
import { useNavigate } from "react-router-dom";
import { message } from "antd";
import {
  getSurvey,
  updateSurvey,
  createSurvey,
  getFormStructure,
  saveFormStructure,
  type Survey,
} from "@/api/surveyServices";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  DndContext,
  type DragEndEvent,
  type DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCenter,
  DragOverlay,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Type,
  AlignLeft,
  List,
  CheckSquare,
  Circle,
  Calendar,
  Mail,
  Phone,
  Hash,
  ToggleLeft,
  FileText,
  Trash2,
  Copy,
  Settings,
  Eye,
  Save,
  Plus,
  FolderOpen,
  ChevronDown,
  ChevronRight,
  Layers,
  X,
  LayoutPanelTop,
  AlignJustify,
  AlignCenter,
  EllipsisVertical,
  Square,
  Upload,
  Zap,
  GripVertical,
} from "lucide-react";

// Response Validation interfaces
interface ValidationRule {
  id: string;
  type:
    | "text_length"
    | "number_range"
    | "email_format"
    | "url_format"
    | "regex_pattern"
    | "contains_text"
    | "not_contains_text"
    | "is_number"
    | "date_range"
    | "file_size"
    | "file_type"
    | "file_count";
  min?: number;
  max?: number;
  pattern?: string;
  message?: string;
  value?: string;
  allowedTypes?: string[];
}

// Conditional Logic interfaces
interface ConditionRule {
  id: string;
  sourceFieldId: string;
  operator:
    | "equals"
    | "not_equals"
    | "contains"
    | "not_contains"
    | "greater_than"
    | "less_than"
    | "is_empty"
    | "is_not_empty";
  value?: string | number | boolean;
  logic?: "and" | "or";
}

interface FieldOption {
  id?: string;
  label: string;
  value: string | number;
}

interface FormField {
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
  validationRules?: ValidationRule[];
  validationMessage?: string;
  // File upload specific property
  allowMultiple?: boolean;
  // Conditional logic properties
  isConditional?: boolean;
  conditionRules?: ConditionRule[];
  conditionLogic?: "and" | "or"; // How to combine multiple condition rules
}

const fieldTypes = [
  { type: "section", label: "Section", icon: Layers },
  { type: "text", label: "Text Input", icon: Type },
  { type: "textarea", label: "Textarea", icon: AlignLeft },
  { type: "select", label: "Dropdown", icon: List },
  { type: "checkbox", label: "Checkbox", icon: CheckSquare },
  { type: "radio", label: "Radio Group", icon: Circle },
  { type: "email", label: "Email", icon: Mail },
  { type: "tel", label: "Phone", icon: Phone },
  { type: "number", label: "Number", icon: Hash },
  { type: "date", label: "Date", icon: Calendar },
  { type: "file", label: "File Upload", icon: Upload },
  { type: "switch", label: "Toggle", icon: ToggleLeft },
];

interface DraggableFieldProps {
  field: FormField;
  selectedField: FormField | null;
  onSelect: (field: FormField) => void;
  onUpdate: (id: string, updates: Partial<FormField>) => void;
  onDelete: (id: string) => void;
  onDuplicate: (field: FormField) => void;
  onToggleSection: (id: string) => void;
  onAddField: (type: string, parentId?: string) => void;
  allFields: FormField[];
  getAvailableFields: (
    fields: FormField[],
    excludeFieldId?: string
  ) => FormField[];
}

function DraggableField({
  field,
  selectedField,
  onSelect,
  onUpdate,
  onDelete,
  onDuplicate,
  onToggleSection,
  onAddField,
  allFields,
  getAvailableFields,
}: DraggableFieldProps) {
  const { resolvedTheme } = useAppSettings();

  // Inline editing states
  const [isEditingPlaceholder, setIsEditingPlaceholder] = useState(false);
  const [tempPlaceholder, setTempPlaceholder] = useState(
    field.placeholder || ""
  );

  // Update temp values when field changes
  useEffect(() => {
    setTempPlaceholder(field.placeholder || "");
  }, [field.placeholder]);

  // Helper functions for inline editing
  const savePlaceholder = () => {
    onUpdate(field.id, { placeholder: tempPlaceholder.trim() });
    setIsEditingPlaceholder(false);
  };

  const cancelPlaceholderEdit = () => {
    setTempPlaceholder(field.placeholder || "");
    setIsEditingPlaceholder(false);
  };

  const handlePlaceholderKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      savePlaceholder();
    } else if (e.key === "Escape") {
      e.preventDefault();
      cancelPlaceholderEdit();
    }
  };

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: field.id,
    data: { type: field.type, field },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const renderField = () => {
    switch (field.type) {
      case "text":
      case "email":
      case "tel":
      case "number":
        return (
          <div className="relative">
            {isEditingPlaceholder ? (
              <Input
                value={tempPlaceholder}
                onChange={(e) => setTempPlaceholder(e.target.value)}
                onKeyDown={handlePlaceholderKeyDown}
                onBlur={savePlaceholder}
                className="text-sm"
                autoFocus
                placeholder="Enter placeholder text"
              />
            ) : (
              <Input
                type={field.type}
                placeholder={field.placeholder || "Click to set placeholder"}
                onClick={() => setIsEditingPlaceholder(true)}
                className="cursor-text"
                readOnly
                title="Click to edit placeholder text"
              />
            )}
          </div>
        );
      case "textarea":
        return (
          <div className="relative">
            {isEditingPlaceholder ? (
              <Input
                value={tempPlaceholder}
                onChange={(e) => setTempPlaceholder(e.target.value)}
                onKeyDown={handlePlaceholderKeyDown}
                onBlur={savePlaceholder}
                className="text-sm"
                autoFocus
                placeholder="Enter placeholder text"
              />
            ) : (
              <Textarea
                placeholder={field.placeholder || "Click to set placeholder"}
                onClick={() => setIsEditingPlaceholder(true)}
                className="cursor-text"
                readOnly
                rows={3}
                title="Click to edit placeholder text"
              />
            )}
          </div>
        );
      case "select":
        return (
          <div className="space-y-3">
            {/* Select Options Management */}
            <div className="space-y-3">
              {field.options?.map((option, index) => (
                <div key={index} className="flex items-center gap-2">
                  <div className="flex items-center gap-1 text-xs text-gray-500 min-w-8">
                    {index + 1}.
                  </div>
                  <div className="flex-1 grid grid-cols-2 gap-2">
                    <Input
                      variant="underline"
                      value={option.label}
                      onChange={(e) => {
                        const newOptions = [...(field.options || [])];
                        newOptions[index] = {
                          ...option,
                          label: e.target.value,
                        };
                        onUpdate(field.id, { options: newOptions });
                      }}
                      className="h-8 text-xs"
                      placeholder="Option label"
                    />
                    <Input
                      variant="underline"
                      value={option.value}
                      onChange={(e) => {
                        const newOptions = [...(field.options || [])];
                        newOptions[index] = {
                          ...option,
                          value: e.target.value,
                        };
                        onUpdate(field.id, { options: newOptions });
                      }}
                      className="h-8 text-xs"
                      placeholder="Value"
                    />
                  </div>
                  <Button
                    variant="ghost"
                    size="lg"
                    onClick={() => {
                      const newOptions = field.options?.filter(
                        (_, i) => i !== index
                      );
                      onUpdate(field.id, { options: newOptions });
                    }}
                    className="h-6 w-6 p-0"
                  >
                    <X className="w-3 h-3" />
                  </Button>
                </div>
              ))}
              <Button
                variant="ghost"
                size="lg"
                onClick={() => {
                  const optionCount = (field.options?.length || 0) + 1;
                  const newOptions = [
                    ...(field.options || []),
                    { label: `Option ${optionCount}`, value: optionCount },
                  ];
                  onUpdate(field.id, { options: newOptions });
                }}
                className="h-8 text-sm w-full"
              >
                <Plus className="w-6 h-6" />
                Add Option
              </Button>
            </div>
          </div>
        );
      case "checkbox":
        return (
          <div className="space-y-3">
            {/* Checkbox Options Management */}
            <div className="space-y-3">
              {field.options?.map((option, index) => (
                <div key={index} className="flex items-center gap-2">
                  <Square className="text-primary/30 min-w-4" />
                  <div className="flex-1 grid grid-cols-2 gap-2">
                    <Input
                      value={option.label}
                      onChange={(e) => {
                        const newOptions = [...(field.options || [])];
                        newOptions[index] = {
                          ...option,
                          label: e.target.value,
                        };
                        onUpdate(field.id, { options: newOptions });
                      }}
                      className="h-8 text-xs"
                      placeholder="Option label"
                    />
                    <Input
                      value={option.value}
                      onChange={(e) => {
                        const newOptions = [...(field.options || [])];
                        newOptions[index] = {
                          ...option,
                          value: e.target.value,
                        };
                        onUpdate(field.id, { options: newOptions });
                      }}
                      className="h-8 text-xs"
                      placeholder="Value"
                    />
                  </div>
                  <Button
                    variant="ghost"
                    size="lg"
                    onClick={() => {
                      const newOptions = field.options?.filter(
                        (_, i) => i !== index
                      );
                      onUpdate(field.id, { options: newOptions });
                    }}
                    className="h-6 w-6 p-0"
                  >
                    <X className="w-3 h-3" />
                  </Button>
                </div>
              ))}
              <Button
                variant="ghost"
                size="lg"
                onClick={() => {
                  const optionCount = (field.options?.length || 0) + 1;
                  const newOptions = [
                    ...(field.options || []),
                    { label: `Option ${optionCount}`, value: optionCount },
                  ];
                  onUpdate(field.id, { options: newOptions });
                }}
                className="h-8 text-sm w-full"
              >
                <Plus className="w-6 h-6" />
                Add Option
              </Button>
            </div>
          </div>
        );
      case "radio":
        return (
          <div className="space-y-3">
            {/* Radio Options Management */}
            <div className="space-y-3">
              {field.options?.map((option, index) => (
                <div key={index} className="flex items-center gap-2">
                  <Circle className="text-primary/30 min-w-4" />
                  <div className="flex-1 grid grid-cols-2 gap-2">
                    <Input
                      value={option.label}
                      onChange={(e) => {
                        const newOptions = [...(field.options || [])];
                        newOptions[index] = {
                          ...option,
                          label: e.target.value,
                        };
                        onUpdate(field.id, { options: newOptions });
                      }}
                      className="h-8 text-xs"
                      placeholder="Option label"
                    />
                    <Input
                      value={option.value}
                      onChange={(e) => {
                        const newOptions = [...(field.options || [])];
                        newOptions[index] = {
                          ...option,
                          value: e.target.value,
                        };
                        onUpdate(field.id, { options: newOptions });
                      }}
                      className="h-8 text-xs"
                      placeholder="Value"
                    />
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      const newOptions = field.options?.filter(
                        (_, i) => i !== index
                      );
                      onUpdate(field.id, { options: newOptions });
                    }}
                    className="h-6 w-6 p-0"
                  >
                    <X className="w-3 h-3" />
                  </Button>
                </div>
              ))}
            </div>
            <Button
              variant="ghost"
              size="lg"
              onClick={() => {
                const optionCount = (field.options?.length || 0) + 1;
                const newOptions = [
                  ...(field.options || []),
                  { label: `Option ${optionCount}`, value: optionCount },
                ];
                onUpdate(field.id, { options: newOptions });
              }}
              className="h-8 text-sm w-full"
            >
              <Plus className="w-6 h-6" />
              Add Option
            </Button>
          </div>
        );
      case "date":
        return <Input type="date" />;
      case "file": {
        // Extract file constraints from validation rules
        const fileCountRule = field.validationRules?.find(
          (rule) => rule.type === "file_count"
        );
        const fileSizeRule = field.validationRules?.find(
          (rule) => rule.type === "file_size"
        );
        const fileTypeRule = field.validationRules?.find(
          (rule) => rule.type === "file_type"
        );

        // Combine field property with validation rules
        const allowMultiple =
          field.allowMultiple ||
          (fileCountRule && (fileCountRule.max || 1) > 1);
        const maxFiles = fileCountRule?.max;
        const maxSize = fileSizeRule?.max;
        const allowedTypes = fileTypeRule?.allowedTypes;

        return (
          <div className="space-y-3">
            <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center hover:border-gray-400 dark:hover:border-gray-500 transition-colors">
              <Upload className="w-8 h-8 mx-auto mb-2 text-gray-400" />
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {allowMultiple
                  ? "Drop files here or click to upload"
                  : "Drop file here or click to upload"}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                {allowedTypes?.length
                  ? `Accepted: ${allowedTypes.join(", ")}`
                  : "All file types accepted"}
                {maxSize && ` • Max size: ${maxSize}MB`}
                {maxFiles && ` • Max files: ${maxFiles}`}
              </p>
            </div>

            {/* Inline Allow Multiple Files Option */}
            <div className="flex items-center space-x-2 pt-2">
              <Checkbox
                id={`${field.id}_allow_multiple`}
                checked={!!field.allowMultiple}
                onCheckedChange={(checked) =>
                  onUpdate(field.id, { allowMultiple: checked as boolean })
                }
              />
              <Label htmlFor={`${field.id}_allow_multiple`} className="text-sm">
                Allow multiple files
              </Label>
            </div>
          </div>
        );
      }
      case "switch":
        return (
          <div className="flex items-center space-x-2">
            <Switch />
            <Label>{field.label}</Label>
          </div>
        );
      default:
        return null;
    }
  };

  if (field.type === "section") {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className={cn(
          "border border-l-8 rounded-lg transition-colors",
          selectedField?.id === field.id
            ? "border-[#FF9C3F]"
            : resolvedTheme === "dark"
            ? "border-gray-600 hover:border-gray-500"
            : "border-gray-300 hover:border-gray-400"
        )}
        data-field-id={field.id}
      >
        <Collapsible open={!field.collapsed}>
          <div
            className="flex items-center justify-between p-4 cursor-pointer group transition-all duration-200"
            onClick={() => onSelect(field)}
          >
            <div className="flex items-center gap-4 flex-1 min-w-0">
              <div
                {...attributes}
                {...listeners}
                className={cn(
                  "cursor-grab active:cursor-grabbing p-1 rounded flex-shrink-0",
                  resolvedTheme === "dark"
                    ? "hover:bg-gray-700"
                    : "hover:bg-gray-100"
                )}
              >
                <GripVertical className="w-4 h-4" />
              </div>
              <CollapsibleTrigger
                className="flex-shrink-0"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleSection(field.id);
                }}
              >
                {field.collapsed ? (
                  <ChevronRight className="w-4 h-4 transition-transform duration-200" />
                ) : (
                  <ChevronDown className="w-4 h-4 transition-transform duration-200" />
                )}
              </CollapsibleTrigger>
              <LayoutPanelTop className="w-4 h-4 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                {/* Section Title Input */}
                <Input
                  variant="underline"
                  value={field.label}
                  onChange={(e) => {
                    onUpdate(field.id, { label: e.target.value });
                  }}
                  className="h-8 text-xs font-medium w-full min-w-0 sm:min-w-80 md:min-w-96 lg:min-w-[28rem] xl:min-w-[32rem]"
                  placeholder="Enter section title"
                />

                {/* Section Description Input */}
                <div className="mt-0.5">
                  <Input
                    variant="underline"
                    value={field.description || ""}
                    onChange={(e) => {
                      onUpdate(field.id, { description: e.target.value });
                    }}
                    className="h-8 text-xs text-gray-600 dark:text-gray-400 w-full min-w-0 sm:min-w-72 md:min-w-80 lg:min-w-96 xl:min-w-[28rem]"
                    placeholder="Enter section description (optional)"
                  />
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1 flex-shrink-0 ml-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onDuplicate(field);
                }}
              >
                <Copy className="w-3 h-3" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(field.id);
                }}
              >
                <Trash2 className="w-3 h-3" />
              </Button>
            </div>
          </div>
          <CollapsibleContent className="transition-all duration-300 ease-in-out">
            <div className="px-4 pb-4">
              <SectionDropZone
                sectionId={field.id}
                fields={field.children || []}
                selectedField={selectedField}
                onSelect={onSelect}
                onUpdate={onUpdate}
                onDelete={onDelete}
                onDuplicate={onDuplicate}
                onToggleSection={onToggleSection}
                onAddField={onAddField}
                allFields={allFields}
                getAvailableFields={getAvailableFields}
              />
            </div>
          </CollapsibleContent>
        </Collapsible>
      </div>
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "group relative p-4 border border-l-8 rounded-lg transition-colors",
        selectedField?.id === field.id
          ? "border-blue-500"
          : field.isConditional &&
            field.conditionRules &&
            field.conditionRules.length > 0
          ? "border-yellow-400 hover:border-yellow-500"
          : resolvedTheme === "dark"
          ? "border-gray-600 hover:border-gray-500"
          : "border-gray-200 hover:border-gray-300"
      )}
      onClick={() => onSelect(field)}
      data-field-id={field.id}
    >
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center gap-4 flex-1 min-w-0">
          <div
            {...attributes}
            {...listeners}
            className="cursor-grab active:cursor-grabbing p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 flex-shrink-0"
          >
            <GripVertical className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0 max-w-none">
            <div className="space-y-1">
              {/* Label Input */}
              <div className="flex items-center gap-2">
                <Input
                  variant="underline"
                  value={field.label}
                  onChange={(e) => {
                    onUpdate(field.id, { label: e.target.value });
                  }}
                  className="h-8 text-xs font-medium flex-1 min-w-0 sm:min-w-80 md:min-w-96 lg:min-w-[28rem] xl:min-w-[32rem]"
                  placeholder="Enter field label"
                />
                {field.required && (
                  <span className="text-destructive ml-1">*</span>
                )}
                {field.isConditional &&
                  field.conditionRules &&
                  field.conditionRules.length > 0 && (
                    <Badge
                      variant="outline"
                      className="h-5 px-2 text-xs bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-300 dark:border-yellow-800"
                    >
                      <Zap className="w-3 h-3 mr-1" />
                      Conditional
                    </Badge>
                  )}
              </div>
            </div>

            {/* Description Input */}
            <div className="mt-0.5">
              <Input
                variant="underline"
                value={field.description || ""}
                onChange={(e) => {
                  onUpdate(field.id, { description: e.target.value });
                }}
                className="h-8 text-xs text-gray-600 dark:text-gray-400 w-full min-w-0 sm:min-w-72 md:min-w-80 lg:min-w-96 xl:min-w-[28rem]"
                placeholder="Enter field description (optional)"
              />
            </div>
          </div>
        </div>
      </div>

      {/* {renderField()} */}
      <div className="space-y-8">
        <Separator />
        {renderField()}
        {/* Inline Validation Rules UI */}
        {field.isValidation && (
          <div className="mt-4 p-4 border rounded-lg">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Label className="text-sm font-medium">
                    Validation Rules
                  </Label>
                </div>
                <Badge variant="secondary" className="h-5 px-2 text-xs">
                  {field.validationRules?.length || 0} rules
                </Badge>
              </div>

              <div className="space-y-3">
                {(field.validationRules || []).map((rule) => {
                  const getValidationTypesForFieldType = (
                    fieldType: string
                  ) => {
                    switch (fieldType) {
                      case "text":
                      case "textarea":
                        return [
                          { value: "text_length", label: "Text Length" },
                          { value: "contains_text", label: "Contains Text" },
                          {
                            value: "not_contains_text",
                            label: "Doesn't contain text",
                          },
                          {
                            value: "regex_pattern",
                            label: "Regular Expression",
                          },
                        ];
                      case "email":
                        return [
                          { value: "email_format", label: "Email Format" },
                          { value: "text_length", label: "Text Length" },
                        ];
                      case "number":
                        return [
                          { value: "number_range", label: "Number Range" },
                          { value: "is_number", label: "Number Only" },
                        ];
                      case "tel":
                        return [
                          { value: "text_length", label: "Phone Length" },
                          { value: "regex_pattern", label: "Phone Pattern" },
                        ];
                      case "date":
                        return [{ value: "date_range", label: "Date Range" }];
                      case "file":
                        return [
                          { value: "file_size", label: "File Size Limit" },
                          {
                            value: "file_type",
                            label: "File Type Restriction",
                          },
                          { value: "file_count", label: "File Count Limit" },
                        ];
                      case "select":
                      case "radio":
                      case "checkbox":
                        return [
                          {
                            value: "contains_text",
                            label: "Must select option containing",
                          },
                        ];
                      default:
                        return [];
                    }
                  };

                  const availableTypes = getValidationTypesForFieldType(
                    field.type
                  );
                  const ruleType = availableTypes.find(
                    (t) => t.value === rule.type
                  );

                  return (
                    <div key={rule.id} className="p-3 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <Badge variant="outline">
                          {ruleType?.label || rule.type}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            const updatedRules =
                              field.validationRules?.filter(
                                (r) => r.id !== rule.id
                              ) || [];
                            onUpdate(field.id, {
                              validationRules: updatedRules,
                            });
                          }}
                          className="h-6 w-6 p-0"
                        >
                          <X className="w-3 h-3" />
                        </Button>
                      </div>

                      {/* Rule Configuration */}
                      {rule.type === "text_length" && (
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <Label className="text-xs">Min Length</Label>
                            <Input
                              type="number"
                              value={rule.min || 0}
                              onChange={(e) => {
                                const updatedRules =
                                  field.validationRules?.map((r) =>
                                    r.id === rule.id
                                      ? {
                                          ...r,
                                          min: parseInt(e.target.value) || 0,
                                        }
                                      : r
                                  ) || [];
                                onUpdate(field.id, {
                                  validationRules: updatedRules,
                                });
                              }}
                              className="h-7 text-xs"
                            />
                          </div>
                          <div>
                            <Label className="text-xs">Max Length</Label>
                            <Input
                              type="number"
                              value={rule.max || 100}
                              onChange={(e) => {
                                const updatedRules =
                                  field.validationRules?.map((r) =>
                                    r.id === rule.id
                                      ? {
                                          ...r,
                                          max: parseInt(e.target.value) || 100,
                                        }
                                      : r
                                  ) || [];
                                onUpdate(field.id, {
                                  validationRules: updatedRules,
                                });
                              }}
                              className="h-7 text-xs"
                            />
                          </div>
                        </div>
                      )}

                      {rule.type === "number_range" && (
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <Label className="text-xs">Minimum</Label>
                            <Input
                              type="number"
                              value={rule.min || 0}
                              onChange={(e) => {
                                const updatedRules =
                                  field.validationRules?.map((r) =>
                                    r.id === rule.id
                                      ? {
                                          ...r,
                                          min: parseFloat(e.target.value) || 0,
                                        }
                                      : r
                                  ) || [];
                                onUpdate(field.id, {
                                  validationRules: updatedRules,
                                });
                              }}
                              className="h-7 text-xs"
                            />
                          </div>
                          <div>
                            <Label className="text-xs">Maximum</Label>
                            <Input
                              type="number"
                              value={rule.max || 100}
                              onChange={(e) => {
                                const updatedRules =
                                  field.validationRules?.map((r) =>
                                    r.id === rule.id
                                      ? {
                                          ...r,
                                          max:
                                            parseFloat(e.target.value) || 100,
                                        }
                                      : r
                                  ) || [];
                                onUpdate(field.id, {
                                  validationRules: updatedRules,
                                });
                              }}
                              className="h-7 text-xs"
                            />
                          </div>
                        </div>
                      )}

                      {(rule.type === "contains_text" ||
                        rule.type === "not_contains_text") && (
                        <div>
                          <Label className="text-xs">
                            Text to{" "}
                            {rule.type === "contains_text"
                              ? "contain"
                              : "avoid"}
                          </Label>
                          <Input
                            value={rule.value || ""}
                            onChange={(e) => {
                              const updatedRules =
                                field.validationRules?.map((r) =>
                                  r.id === rule.id
                                    ? { ...r, value: e.target.value }
                                    : r
                                ) || [];
                              onUpdate(field.id, {
                                validationRules: updatedRules,
                              });
                            }}
                            placeholder="Enter text..."
                            className="h-7 text-xs"
                          />
                        </div>
                      )}

                      {rule.type === "regex_pattern" && (
                        <div>
                          <Label className="text-xs">
                            Regular Expression Pattern
                          </Label>
                          <Input
                            value={rule.pattern || ""}
                            onChange={(e) => {
                              const updatedRules =
                                field.validationRules?.map((r) =>
                                  r.id === rule.id
                                    ? { ...r, pattern: e.target.value }
                                    : r
                                ) || [];
                              onUpdate(field.id, {
                                validationRules: updatedRules,
                              });
                            }}
                            placeholder="^[A-Za-z0-9]+$"
                            className="h-7 text-xs font-mono"
                          />
                        </div>
                      )}

                      {rule.type === "date_range" && (
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <Label className="text-xs">From Year</Label>
                            <Input
                              type="number"
                              value={rule.min || new Date().getFullYear()}
                              onChange={(e) => {
                                const updatedRules =
                                  field.validationRules?.map((r) =>
                                    r.id === rule.id
                                      ? {
                                          ...r,
                                          min:
                                            parseInt(e.target.value) ||
                                            new Date().getFullYear(),
                                        }
                                      : r
                                  ) || [];
                                onUpdate(field.id, {
                                  validationRules: updatedRules,
                                });
                              }}
                              className="h-7 text-xs"
                            />
                          </div>
                          <div>
                            <Label className="text-xs">To Year</Label>
                            <Input
                              type="number"
                              value={rule.max || new Date().getFullYear() + 10}
                              onChange={(e) => {
                                const updatedRules =
                                  field.validationRules?.map((r) =>
                                    r.id === rule.id
                                      ? {
                                          ...r,
                                          max:
                                            parseInt(e.target.value) ||
                                            new Date().getFullYear() + 10,
                                        }
                                      : r
                                  ) || [];
                                onUpdate(field.id, {
                                  validationRules: updatedRules,
                                });
                              }}
                              className="h-7 text-xs"
                            />
                          </div>
                        </div>
                      )}

                      {/* File validation configurations */}
                      {rule.type === "file_size" && (
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <Label className="text-xs">Min Size (MB)</Label>
                            <Input
                              type="number"
                              value={rule.min || 0}
                              onChange={(e) => {
                                const updatedRules =
                                  field.validationRules?.map((r) =>
                                    r.id === rule.id
                                      ? {
                                          ...r,
                                          min: parseFloat(e.target.value) || 0,
                                        }
                                      : r
                                  ) || [];
                                onUpdate(field.id, {
                                  validationRules: updatedRules,
                                });
                              }}
                              className="h-7 text-xs"
                              min="0"
                              step="0.1"
                            />
                          </div>
                          <div>
                            <Label className="text-xs">Max Size (MB)</Label>
                            <Input
                              type="number"
                              value={rule.max || 10}
                              onChange={(e) => {
                                const updatedRules =
                                  field.validationRules?.map((r) =>
                                    r.id === rule.id
                                      ? {
                                          ...r,
                                          max: parseFloat(e.target.value) || 10,
                                        }
                                      : r
                                  ) || [];
                                onUpdate(field.id, {
                                  validationRules: updatedRules,
                                });
                              }}
                              className="h-7 text-xs"
                              min="0.1"
                              step="0.1"
                            />
                          </div>
                        </div>
                      )}

                      {rule.type === "file_type" && (
                        <div>
                          <Label className="text-xs">Allowed File Types</Label>
                          <Input
                            value={rule.allowedTypes?.join(", ") || ""}
                            onChange={(e) => {
                              const types = e.target.value
                                .split(",")
                                .map((type) => type.trim())
                                .filter(Boolean);
                              const updatedRules =
                                field.validationRules?.map((r) =>
                                  r.id === rule.id
                                    ? { ...r, allowedTypes: types }
                                    : r
                                ) || [];
                              onUpdate(field.id, {
                                validationRules: updatedRules,
                              });
                            }}
                            placeholder=".jpg, .png, .pdf, .doc"
                            className="h-7 text-xs"
                          />
                          <p className="text-xs text-gray-500 mt-1">
                            Comma-separated file extensions (e.g., .jpg, .png,
                            .pdf)
                          </p>
                        </div>
                      )}

                      {rule.type === "file_count" && (
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <Label className="text-xs">Min Files</Label>
                            <Input
                              type="number"
                              value={rule.min || 1}
                              onChange={(e) => {
                                const updatedRules =
                                  field.validationRules?.map((r) =>
                                    r.id === rule.id
                                      ? {
                                          ...r,
                                          min: parseInt(e.target.value) || 1,
                                        }
                                      : r
                                  ) || [];
                                onUpdate(field.id, {
                                  validationRules: updatedRules,
                                });
                              }}
                              className="h-7 text-xs"
                              min="1"
                            />
                          </div>
                          <div>
                            <Label className="text-xs">Max Files</Label>
                            <Input
                              type="number"
                              value={rule.max || 5}
                              onChange={(e) => {
                                const updatedRules =
                                  field.validationRules?.map((r) =>
                                    r.id === rule.id
                                      ? {
                                          ...r,
                                          max: parseInt(e.target.value) || 5,
                                        }
                                      : r
                                  ) || [];
                                onUpdate(field.id, {
                                  validationRules: updatedRules,
                                });
                              }}
                              className="h-7 text-xs"
                              min="1"
                            />
                          </div>
                        </div>
                      )}

                      {/* Custom Error Message */}
                      <div className="mt-2">
                        <Label className="text-xs">Custom Error Message</Label>
                        <Input
                          value={rule.message || ""}
                          onChange={(e) => {
                            const updatedRules =
                              field.validationRules?.map((r) =>
                                r.id === rule.id
                                  ? { ...r, message: e.target.value }
                                  : r
                              ) || [];
                            onUpdate(field.id, {
                              validationRules: updatedRules,
                            });
                          }}
                          placeholder="Enter custom error message..."
                          className="h-7 text-xs"
                        />
                      </div>
                    </div>
                  );
                })}

                {/* Add New Rule Buttons */}
                <div className="pt-2">
                  <Label className="text-xs font-medium">
                    Add Validation Rule
                  </Label>
                  <div className="grid gap-2 mt-2">
                    {(() => {
                      const getValidationTypesForFieldType = (
                        fieldType: string
                      ) => {
                        switch (fieldType) {
                          case "text":
                          case "textarea":
                            return [
                              {
                                value: "text_length",
                                label: "Text Length",
                                description: "Set min/max character length",
                              },
                              {
                                value: "contains_text",
                                label: "Contains Text",
                                description: "Must contain specific text",
                              },
                              {
                                value: "not_contains_text",
                                label: "Doesn't contain text",
                                description: "Must not contain specific text",
                              },
                              {
                                value: "regex_pattern",
                                label: "Regular Expression",
                                description: "Match a custom pattern",
                              },
                            ];
                          case "email":
                            return [
                              {
                                value: "email_format",
                                label: "Email Format",
                                description: "Valid email address format",
                              },
                              {
                                value: "text_length",
                                label: "Text Length",
                                description: "Set min/max character length",
                              },
                            ];
                          case "number":
                            return [
                              {
                                value: "number_range",
                                label: "Number Range",
                                description: "Set minimum and maximum values",
                              },
                              {
                                value: "is_number",
                                label: "Number Only",
                                description: "Must be a valid number",
                              },
                            ];
                          case "tel":
                            return [
                              {
                                value: "text_length",
                                label: "Phone Length",
                                description: "Set min/max digit length",
                              },
                              {
                                value: "regex_pattern",
                                label: "Phone Pattern",
                                description: "Match phone number pattern",
                              },
                            ];
                          case "date":
                            return [
                              {
                                value: "date_range",
                                label: "Date Range",
                                description: "Set allowed date range",
                              },
                            ];
                          case "file":
                            return [
                              {
                                value: "file_size",
                                label: "File Size Limit",
                                description:
                                  "Set minimum and maximum file size",
                              },
                              {
                                value: "file_type",
                                label: "File Type Restriction",
                                description: "Restrict allowed file types",
                              },
                              {
                                value: "file_count",
                                label: "File Count Limit",
                                description:
                                  "Set minimum and maximum file count",
                              },
                            ];
                          case "select":
                          case "radio":
                          case "checkbox":
                            return [
                              {
                                value: "contains_text",
                                label: "Must select option containing",
                                description:
                                  "Selected option must contain specific text",
                              },
                            ];
                          default:
                            return [];
                        }
                      };

                      const availableTypes = getValidationTypesForFieldType(
                        field.type
                      );

                      return availableTypes.map((type) => (
                        <Button
                          key={type.value}
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const newRule: ValidationRule = {
                              id: `validation_${Date.now()}`,
                              type: type.value as ValidationRule["type"],
                              message: `Please enter a valid ${field.type}`,
                            };

                            // Set default values based on type
                            switch (type.value) {
                              case "text_length":
                                newRule.min = 1;
                                newRule.max = 100;
                                break;
                              case "number_range":
                                newRule.min = 0;
                                newRule.max = 100;
                                break;
                              case "date_range":
                                newRule.min = new Date().getFullYear();
                                newRule.max = new Date().getFullYear() + 10;
                                break;
                              case "file_size":
                                newRule.min = 0;
                                newRule.max = 10; // 10MB default
                                break;
                              case "file_type":
                                newRule.allowedTypes = [".jpg", ".png", ".pdf"];
                                break;
                              case "file_count":
                                newRule.min = 1;
                                newRule.max = 5;
                                break;
                            }

                            const updatedRules = [
                              ...(field.validationRules || []),
                              newRule,
                            ];
                            onUpdate(field.id, {
                              validationRules: updatedRules,
                            });
                          }}
                          className="justify-start h-auto p-2 text-xs"
                          disabled={field.validationRules?.some(
                            (rule) => rule.type === type.value
                          )}
                        >
                          <div className="text-left">
                            <div className="font-medium">{type.label}</div>
                            <div className="text-xs text-muted-foreground">
                              {type.description}
                            </div>
                          </div>
                        </Button>
                      ));
                    })()}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Inline Conditional Logic UI */}
        {field.isConditional && field.conditionRules && field.conditionRules.length > 0 && (
          <div className="mt-4 p-4 border rounded-lg">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Label className="text-sm font-medium">
                    Conditional Logic Rules
                  </Label>
                </div>
                <Badge variant="secondary" className="h-5 px-2 text-xs">
                  {field.conditionRules?.length || 0} rules
                </Badge>
              </div>

              <div className="space-y-3">
                {(field.conditionRules || []).map((rule, index) => (
                  <div key={rule.id} className="p-3 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <Badge variant="outline" className="text-xs">
                        Rule {index + 1}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          const updatedRules =
                            field.conditionRules?.filter(
                              (r) => r.id !== rule.id
                            ) || [];
                          onUpdate(field.id, { conditionRules: updatedRules });
                        }}
                        className="h-6 w-6 p-0"
                      >
                        <X className="w-3 h-3" />
                      </Button>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <Label className="text-xs">Field</Label>
                        <Select
                          value={rule.sourceFieldId}
                          onValueChange={(value) => {
                            const updatedRules =
                              field.conditionRules?.map((r) =>
                                r.id === rule.id
                                  ? { ...r, sourceFieldId: value }
                                  : r
                              ) || [];
                            onUpdate(field.id, {
                              conditionRules: updatedRules,
                            });
                          }}
                        >
                          <SelectTrigger className="h-7 text-xs">
                            <SelectValue placeholder="Select field" />
                          </SelectTrigger>
                          <SelectContent>
                            {/* Get all available fields for conditions */}
                            {(() => {
                              const availableFields = getAvailableFields(
                                allFields,
                                field.id
                              );

                              if (availableFields.length === 0) {
                                return (
                                  <SelectItem value="" disabled>
                                    No fields available
                                  </SelectItem>
                                );
                              }

                              return availableFields.map((f: FormField) => (
                                <SelectItem key={f.id} value={f.id}>
                                  {f.label} ({f.type})
                                </SelectItem>
                              ));
                            })()}
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label className="text-xs">Condition</Label>
                        <Select
                          value={rule.operator}
                          onValueChange={(value) => {
                            const updatedRules =
                              field.conditionRules?.map((r) =>
                                r.id === rule.id
                                  ? {
                                      ...r,
                                      operator:
                                        value as ConditionRule["operator"],
                                    }
                                  : r
                              ) || [];
                            onUpdate(field.id, {
                              conditionRules: updatedRules,
                            });
                          }}
                        >
                          <SelectTrigger className="h-7 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {(() => {
                              const sourceField = getAvailableFields(
                                allFields,
                                field.id
                              ).find(
                                (f: FormField) => f.id === rule.sourceFieldId
                              );

                              // Base operators available for all field types
                              const baseOperators = [
                                { value: "equals", label: "Equals" },
                                { value: "not_equals", label: "Not equals" },
                                { value: "is_empty", label: "Is empty" },
                                {
                                  value: "is_not_empty",
                                  label: "Is not empty",
                                },
                              ];

                              // Additional operators based on field type
                              let additionalOperators: Array<{
                                value: string;
                                label: string;
                              }> = [];

                              if (sourceField?.type === "checkbox") {
                                additionalOperators = [
                                  {
                                    value: "contains",
                                    label: "Contains (any selected)",
                                  },
                                  {
                                    value: "not_contains",
                                    label: "Not contains (none selected)",
                                  },
                                  {
                                    value: "greater_than",
                                    label: "More than X selected",
                                  },
                                  {
                                    value: "less_than",
                                    label: "Less than X selected",
                                  },
                                ];
                              } else if (
                                sourceField?.type === "select" ||
                                sourceField?.type === "radio"
                              ) {
                                additionalOperators = [
                                  { value: "contains", label: "Contains text" },
                                  {
                                    value: "not_contains",
                                    label: "Not contains text",
                                  },
                                ];
                              } else if (sourceField?.type === "number") {
                                additionalOperators = [
                                  {
                                    value: "greater_than",
                                    label: "Greater than",
                                  },
                                  { value: "less_than", label: "Less than" },
                                ];
                              } else {
                                // Text fields and others
                                additionalOperators = [
                                  { value: "contains", label: "Contains" },
                                  {
                                    value: "not_contains",
                                    label: "Not contains",
                                  },
                                  {
                                    value: "greater_than",
                                    label: "Greater than",
                                  },
                                  { value: "less_than", label: "Less than" },
                                ];
                              }

                              const allOperators = [
                                ...baseOperators,
                                ...additionalOperators,
                              ];

                              return allOperators.map((op) => (
                                <SelectItem key={op.value} value={op.value}>
                                  {op.label}
                                </SelectItem>
                              ));
                            })()}
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label className="text-xs">Value</Label>
                        {(() => {
                          const sourceField = getAvailableFields(
                            allFields,
                            field.id
                          ).find((f: FormField) => f.id === rule.sourceFieldId);
                          const isDisabled =
                            rule.operator === "is_empty" ||
                            rule.operator === "is_not_empty";

                          // For checkbox fields with greater_than/less_than, show number input for count
                          if (
                            sourceField?.type === "checkbox" &&
                            (rule.operator === "greater_than" ||
                              rule.operator === "less_than")
                          ) {
                            return (
                              <Input
                                type="number"
                                value={rule.value?.toString() || ""}
                                onChange={(e) => {
                                  const updatedRules =
                                    field.conditionRules?.map((r) =>
                                      r.id === rule.id
                                        ? {
                                            ...r,
                                            value:
                                              parseInt(e.target.value) || 0,
                                          }
                                        : r
                                    ) || [];
                                  onUpdate(field.id, {
                                    conditionRules: updatedRules,
                                  });
                                }}
                                placeholder="Number of selections"
                                className="h-7 text-xs"
                                disabled={isDisabled}
                                min="0"
                              />
                            );
                          }

                          // For select/radio/checkbox fields with equals/not_equals, show dropdown of options
                          if (
                            (sourceField?.type === "select" ||
                              sourceField?.type === "radio" ||
                              sourceField?.type === "checkbox") &&
                            (rule.operator === "equals" ||
                              rule.operator === "not_equals") &&
                            sourceField.options &&
                            sourceField.options.length > 0
                          ) {
                            return (
                              <Select
                                value={rule.value?.toString() || ""}
                                onValueChange={(value) => {
                                  const updatedRules =
                                    field.conditionRules?.map((r) =>
                                      r.id === rule.id ? { ...r, value } : r
                                    ) || [];
                                  onUpdate(field.id, {
                                    conditionRules: updatedRules,
                                  });
                                }}
                                disabled={isDisabled}
                              >
                                <SelectTrigger className="h-7 text-xs">
                                  <SelectValue placeholder="Select option" />
                                </SelectTrigger>
                                <SelectContent>
                                  {sourceField.options?.map(
                                    (option: FieldOption, idx: number) => (
                                      <SelectItem
                                        key={idx}
                                        value={String(option.value)}
                                      >
                                        {option.label}
                                      </SelectItem>
                                    )
                                  )}
                                </SelectContent>
                              </Select>
                            );
                          }

                          // Default text input for other cases
                          return (
                            <Input
                              value={rule.value?.toString() || ""}
                              onChange={(e) => {
                                const updatedRules =
                                  field.conditionRules?.map((r) =>
                                    r.id === rule.id
                                      ? { ...r, value: e.target.value }
                                      : r
                                  ) || [];
                                onUpdate(field.id, {
                                  conditionRules: updatedRules,
                                });
                              }}
                              placeholder="Enter value..."
                              className="h-7 text-xs"
                              disabled={isDisabled}
                            />
                          );
                        })()}
                      </div>
                    </div>
                  </div>
                ))}

                {/* Add New Rule Button */}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const newRule: ConditionRule = {
                      id: `condition_${Date.now()}`,
                      sourceFieldId: "",
                      operator: "equals",
                      value: "",
                    };
                    const updatedRules = [
                      ...(field.conditionRules || []),
                      newRule,
                    ];
                    onUpdate(field.id, { conditionRules: updatedRules });
                  }}
                  className="w-full"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Condition Rule
                </Button>

                {/* Logic Operator for Multiple Rules */}
                {(field.conditionRules?.length || 0) > 1 && (
                  <div>
                    <Label className="text-xs font-medium">
                      Logic between rules
                    </Label>
                    <RadioGroup
                      value={field.conditionLogic || "and"}
                      onValueChange={(value) =>
                        onUpdate(field.id, {
                          conditionLogic: value as "and" | "or",
                        })
                      }
                      className="flex gap-4 mt-2"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="and" id={`${field.id}_and`} />
                        <Label htmlFor={`${field.id}_and`} className="text-xs">
                          AND (all must be true)
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="or" id={`${field.id}_or`} />
                        <Label htmlFor={`${field.id}_or`} className="text-xs">
                          OR (any can be true)
                        </Label>
                      </div>
                    </RadioGroup>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        <Separator />
        <div className="flex items-center justify-end gap-2">
          {/* Settings action for radio/checkbox fields */}
          {(field.type === "radio" || field.type === "checkbox") && (
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="ghost" size="sm">
                  <Settings className="w-3 h-3" />
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                      {field.type === "radio" ? (
                        <Circle className="h-5 w-5 text-primary" />
                      ) : (
                        <CheckSquare className="h-5 w-5 text-primary" />
                      )}
                    </div>
                    <div>
                      <DialogTitle className="text-lg font-semibold">
                        {field.type === "radio"
                          ? "Radio Group"
                          : "Checkbox Group "}
                        Settings
                      </DialogTitle>
                      <p className="text-sm text-muted-foreground">
                        Configure the display options for this field
                      </p>
                    </div>
                  </div>
                </DialogHeader>

                <div className="space-y-6 py-4">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">
                        Layout Direction
                      </Label>
                      <p className="text-xs text-muted-foreground">
                        Choose how the options should be displayed
                      </p>
                    </div>

                    <RadioGroup
                      value={field.layout || "horizontal"}
                      onValueChange={(value) =>
                        onUpdate(field.id, {
                          layout: value as "horizontal" | "vertical",
                        })
                      }
                      className="grid grid-cols-2 gap-3"
                    >
                      <div className="relative">
                        <RadioGroupItem
                          value="horizontal"
                          id={`${field.id}_layout_horizontal`}
                          className="peer sr-only"
                        />
                        <Label
                          htmlFor={`${field.id}_layout_horizontal`}
                          className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-muted bg-background p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                        >
                          <AlignJustify className="h-5 w-5 mb-2" />
                          <span className="text-sm font-medium">
                            Horizontal
                          </span>
                          <span className="text-xs text-muted-foreground">
                            Single row
                          </span>
                        </Label>
                      </div>

                      <div className="relative">
                        <RadioGroupItem
                          value="vertical"
                          id={`${field.id}_layout_vertical`}
                          className="peer sr-only"
                        />
                        <Label
                          htmlFor={`${field.id}_layout_vertical`}
                          className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-muted bg-background p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                        >
                          <AlignCenter className="h-5 w-5 mb-2" />
                          <span className="text-sm font-medium">Vertical</span>
                          <span className="text-xs text-muted-foreground">
                            Stacked
                          </span>
                        </Label>
                      </div>
                    </RadioGroup>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          )}

          {/* Duplicate action */}
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onDuplicate(field);
            }}
          >
            <Copy className="w-3 h-3" />
          </Button>

          {/* Delete action */}
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(field.id);
            }}
          >
            <Trash2 className="w-3 h-3" />
          </Button>

          {/* Vertical separator */}
          <div className="h-6 w-px bg-border mx-2"></div>

          <Label htmlFor={`${field.id}_required`} className="text-sm">
            Required
          </Label>
          <Switch
            id={`${field.id}_required`}
            checked={!!field.required}
            onCheckedChange={(checked) =>
              onUpdate(field.id, { required: checked as boolean })
            }
          />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <EllipsisVertical className="w-3 h-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuCheckboxItem
                checked={!!field.isValidation}
                onCheckedChange={(checked) =>
                  onUpdate(field.id, { isValidation: checked })
                )
              >
                Validation Rules
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={!!field.isConditional}
                onCheckedChange={(checked) =>
                  onUpdate(field.id, { isConditional: checked })
                }
              >
                Conditional Logic
              </DropdownMenuCheckboxItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  );
}

interface SectionDropZoneProps {
  sectionId: string;
  fields: FormField[];
  selectedField: FormField | null;
  onSelect: (field: FormField) => void;
  onUpdate: (id: string, updates: Partial<FormField>) => void;
  onDelete: (id: string) => void;
  onDuplicate: (field: FormField) => void;
  onToggleSection: (id: string) => void;
  onAddField: (type: string, parentId?: string) => void;
  allFields: FormField[];
  getAvailableFields: (
    fields: FormField[],
    excludeFieldId?: string
  ) => FormField[];
}

function SectionDropZone({
  sectionId,
  fields,
  selectedField,
  onSelect,
  onUpdate,
  onDelete,
  onDuplicate,
  onToggleSection,
  onAddField,
  allFields,
  getAvailableFields,
}: SectionDropZoneProps) {
  const { resolvedTheme } = useAppSettings();
  const fieldIds = fields.map((field) => field.id);

  return (
    <SortableContext items={fieldIds} strategy={verticalListSortingStrategy}>
      <div
        className="space-y-4 min-h-[60px] p-2 rounded-lg"
        data-section-id={sectionId}
      >
        {fields.length > 0 ? (
          fields.map((field) => (
            <DraggableField
              key={field.id}
              field={field}
              selectedField={selectedField}
              onSelect={onSelect}
              onUpdate={onUpdate}
              onDelete={onDelete}
              onDuplicate={onDuplicate}
              onToggleSection={onToggleSection}
              onAddField={onAddField}
              allFields={allFields}
              getAvailableFields={getAvailableFields}
            />
          ))
        ) : (
          <div
            className={cn(
              "text-center py-8 border-2 border-dashed rounded-lg transition-colors",
              resolvedTheme === "dark"
                ? "border-gray-600 hover:border-gray-500"
                : "border-gray-200 hover:border-gray-300"
            )}
          >
            <Plus className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Drop fields here or click to add</p>
            <div className="mt-4 flex flex-wrap gap-2 justify-center">
              {fieldTypes.slice(1).map((element) => {
                const Icon = element.icon;
                return (
                  <Button
                    key={element.type}
                    variant="ghost"
                    size="sm"
                    onClick={() => onAddField(element.type, sectionId)}
                    className="text-xs"
                  >
                    <Icon className="w-3 h-3 mr-1" />
                    {element.label}
                  </Button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </SortableContext>
  );
}

function PreviewForm({
  formTitle,
  formDescription,
  formFields,
}: {
  formTitle: string;
  formDescription: string;
  formFields: FormField[];
}) {
  const [formData, setFormData] = useState<Record<string, unknown>>({});
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleInputChange = (fieldId: string, value: unknown) => {
    setFormData((prev) => ({ ...prev, [fieldId]: value }));

    // Real-time validation
    const field = findFieldInArray(formFields, fieldId);
    if (field) {
      const error = validateField(field, value);
      setFieldErrors((prev) => ({ ...prev, [fieldId]: error }));
    }
  };

  // Helper function to find field by ID
  const findFieldInArray = (
    fields: FormField[],
    targetId: string
  ): FormField | null => {
    for (const field of fields) {
      if (field.id === targetId) {
        return field;
      }
      if (field.children) {
        const found = findFieldInArray(field.children, targetId);
        if (found) return found;
      }
    }
    return null;
  };

  // Condition evaluation logic
  const evaluateCondition = (rule: ConditionRule): boolean => {
    const sourceValue = formData[rule.sourceFieldId];
    const ruleValue = rule.value;

    // Get the source field to understand its type
    const sourceField = findFieldInArray(formFields, rule.sourceFieldId);

    switch (rule.operator) {
      case "equals":
        if (sourceField?.type === "checkbox" && Array.isArray(sourceValue)) {
          // For checkboxes, check if the specific value is selected
          return sourceValue.includes(String(ruleValue));
        }
        return String(sourceValue) === String(ruleValue);

      case "not_equals":
        if (sourceField?.type === "checkbox" && Array.isArray(sourceValue)) {
          // For checkboxes, check if the specific value is NOT selected
          return !sourceValue.includes(String(ruleValue));
        }
        return String(sourceValue) !== String(ruleValue);

      case "contains":
        if (sourceField?.type === "checkbox" && Array.isArray(sourceValue)) {
          // For checkboxes, check if any selected value contains the rule value
          return sourceValue.some((val) =>
            String(val)
              .toLowerCase()
              .includes(String(ruleValue || "").toLowerCase())
          );
        }
        return String(sourceValue || "")
          .toLowerCase()
          .includes(String(ruleValue || "").toLowerCase());

      case "not_contains":
        if (sourceField?.type === "checkbox" && Array.isArray(sourceValue)) {
          // For checkboxes, check if no selected value contains the rule value
          return !sourceValue.some((val) =>
            String(val)
              .toLowerCase()
              .includes(String(ruleValue || "").toLowerCase())
          );
        }
        return !String(sourceValue || "")
          .toLowerCase()
          .includes(String(ruleValue || "").toLowerCase());

      case "greater_than":
        if (sourceField?.type === "checkbox" && Array.isArray(sourceValue)) {
          // For checkboxes, compare the count of selected items
          return sourceValue.length > Number(ruleValue);
        }
        return Number(sourceValue) > Number(ruleValue);

      case "less_than":
        if (sourceField?.type === "checkbox" && Array.isArray(sourceValue)) {
          // For checkboxes, compare the count of selected items
          return sourceValue.length < Number(ruleValue);
        }
        return Number(sourceValue) < Number(ruleValue);

      case "is_empty":
        if (sourceField?.type === "checkbox") {
          return !Array.isArray(sourceValue) || sourceValue.length === 0;
        }
        return !sourceValue || String(sourceValue).trim() === "";

      case "is_not_empty":
        if (sourceField?.type === "checkbox") {
          return Array.isArray(sourceValue) && sourceValue.length > 0;
        }
        return !!sourceValue && String(sourceValue).trim() !== "";

      default:
        return false;
    }
  };

  // Check if field should be visible based on conditions
  const isFieldVisible = (field: FormField): boolean => {
    if (
      !field.isConditional ||
      !field.conditionRules ||
      field.conditionRules.length === 0
    ) {
      return true; // Show field if no conditions are set
    }

    const logic = field.conditionLogic || "and";
    const results = field.conditionRules.map((rule) => evaluateCondition(rule));

    if (logic === "and") {
      return results.every((result) => result); // All conditions must be true
    } else {
      return results.some((result) => result); // At least one condition must be true
    }
  };

  // Validation evaluation function
  const validateField = (field: FormField, value: unknown): string => {
    if (!field.isValidation || !field.validationRules) {
      return "";
    }

    for (const rule of field.validationRules) {
      const error = validateRule(rule, value);
      if (error) {
        return error;
      }
    }

    return "";
  };

  // Individual rule validation
  const validateRule = (rule: ValidationRule, value: unknown): string => {
    const stringValue = String(value || "");
    const numValue = parseFloat(stringValue);

    switch (rule.type) {
      case "text_length": {
        if (rule.min !== undefined && stringValue.length < rule.min) {
          return rule.message || `Minimum ${rule.min} characters required`;
        }
        if (rule.max !== undefined && stringValue.length > rule.max) {
          return rule.message || `Maximum ${rule.max} characters allowed`;
        }
        break;
      }
      case "number_range": {
        if (isNaN(numValue)) {
          return rule.message || "Please enter a valid number";
        }
        if (rule.min !== undefined && numValue < rule.min) {
          return rule.message || `Minimum value is ${rule.min}`;
        }
        if (rule.max !== undefined && numValue > rule.max) {
          return rule.message || `Maximum value is ${rule.max}`;
        }
        break;
      }
      case "email_format": {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (stringValue && !emailRegex.test(stringValue)) {
          return rule.message || "Please enter a valid email address";
        }
        break;
      }
      case "contains_text": {
        if (
          rule.value &&
          stringValue &&
          !stringValue.toLowerCase().includes(rule.value.toLowerCase())
        ) {
          return rule.message || `Must contain "${rule.value}"`;
        }
        break;
      }
      case "not_contains_text": {
        if (
          rule.value &&
          stringValue &&
          stringValue.toLowerCase().includes(rule.value.toLowerCase())
        ) {
          return rule.message || `Must not contain "${rule.value}"`;
        }
        break;
      }
      case "regex_pattern": {
        if (rule.pattern && stringValue) {
          try {
            const regex = new RegExp(rule.pattern);
            if (!regex.test(stringValue)) {
              return rule.message || "Invalid format";
            }
          } catch {
            return "Invalid pattern";
          }
        }
        break;
      }
      case "date_range": {
        if (stringValue) {
          const date = new Date(stringValue);
          const year = date.getFullYear();
          if (rule.min !== undefined && year < rule.min) {
            return rule.message || `Year must be ${rule.min} or later`;
          }
          if (rule.max !== undefined && year > rule.max) {
            return rule.message || `Year must be ${rule.max} or earlier`;
          }
        }
        break;
      }
      case "is_number": {
        if (stringValue && isNaN(numValue)) {
          return rule.message || "Please enter a valid number";
        }
        break;
      }
      case "file_size": {
        if (Array.isArray(value)) {
          const files = value as File[];
          for (const file of files) {
            const fileSizeMB = file.size / 1024 / 1024;
            if (rule.min !== undefined && fileSizeMB < rule.min) {
              return (
                rule.message ||
                `File "${file.name}" is too small. Minimum size is ${rule.min}MB`
              );
            }
            if (rule.max !== undefined && fileSizeMB > rule.max) {
              return (
                rule.message ||
                `File "${file.name}" is too large. Maximum size is ${rule.max}MB`
              );
            }
          }
        }
        break;
      }
      case "file_type": {
        if (Array.isArray(value) && rule.allowedTypes?.length) {
          const files = value as File[];
          for (const file of files) {
            const fileExtension =
              "." + file.name.split(".").pop()?.toLowerCase();
            if (!rule.allowedTypes.includes(fileExtension)) {
              return (
                rule.message ||
                `File "${
                  file.name
                }" has an invalid type. Allowed types: ${rule.allowedTypes.join(
                  ", "
                )}`
              );
            }
          }
        }
        break;
      }
      case "file_count": {
        if (Array.isArray(value)) {
          const files = value as File[];
          if (rule.min !== undefined && files.length < rule.min) {
            return rule.message || `At least ${rule.min} file(s) required`;
          }
          if (rule.max !== undefined && files.length > rule.max) {
            return rule.message || `Maximum ${rule.max} file(s) allowed`;
          }
        }
        break;
      }
    }

    return "";
  };

  // Validate all fields and collect errors
  const validateAllFields = (fields: FormField[]): Record<string, string> => {
    const errors: Record<string, string> = {};

    const validateFieldsRecursive = (fieldsToValidate: FormField[]) => {
      fieldsToValidate.forEach((field) => {
        if (field.type === "section") {
          if (field.children) {
            validateFieldsRecursive(field.children);
          }
        } else {
          const fieldValue = formData[field.id];
          const error = validateField(field, fieldValue);
          if (error) {
            errors[field.id] = error;
          }

          // Check required fields
          if (
            field.required &&
            (!fieldValue ||
              (Array.isArray(fieldValue) && fieldValue.length === 0))
          ) {
            errors[field.id] = `${field.label} is required`;
          }
        }
      });
    };

    validateFieldsRecursive(fields);
    return errors;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validate all fields
    const errors = validateAllFields(formFields);
    setFieldErrors(errors);

    if (Object.keys(errors).length === 0) {
      console.log("Form submitted:", formData);
      alert("Form submitted successfully! Check console for data.");
    } else {
      alert(
        `Please fix ${
          Object.keys(errors).length
        } validation error(s) before submitting.`
      );
    }
  };

  const handleBlur = (fieldId: string, value: unknown) => {
    const field = findFieldInArray(formFields, fieldId);
    if (field) {
      // Check required validation on blur
      let error = validateField(field, value);
      if (
        !error &&
        field.required &&
        (!value || (Array.isArray(value) && value.length === 0))
      ) {
        error = `${field.label} is required`;
      }
      setFieldErrors((prev) => ({ ...prev, [fieldId]: error }));
    }
  };

  const renderPreviewField = (field: FormField): React.ReactNode => {
    const value = (formData[field.id] as string) || "";
    const hasError = !!fieldErrors[field.id];

    switch (field.type) {
      case "text":
      case "email":
      case "tel":
      case "number":
        return (
          <Input
            type={field.type}
            placeholder={field.placeholder}
            value={value}
            onChange={(e) => handleInputChange(field.id, e.target.value)}
            onBlur={(e) => handleBlur(field.id, e.target.value)}
            required={field.required}
            className={
              hasError ? "border-red-500 focus-visible:ring-red-500" : ""
            }
          />
        );
      case "textarea":
        return (
          <Textarea
            placeholder={field.placeholder}
            value={value}
            onChange={(e) => handleInputChange(field.id, e.target.value)}
            onBlur={(e) => handleBlur(field.id, e.target.value)}
            required={field.required}
            rows={3}
            className={
              hasError ? "border-red-500 focus-visible:ring-red-500" : ""
            }
          />
        );
      case "select":
        return (
          <Select
            value={value}
            onValueChange={(val) => {
              handleInputChange(field.id, val);
              handleBlur(field.id, val);
            }}
            required={field.required}
          >
            <SelectTrigger
              className={hasError ? "border-red-500 focus:ring-red-500" : ""}
            >
              <SelectValue
                placeholder={field.placeholder || "Select an option"}
              />
            </SelectTrigger>
            <SelectContent>
              {field.options?.map((option, index) => (
                <SelectItem key={index} value={String(option.value)}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );
      case "checkbox":
        return (
          <div
            className={
              field.layout === "vertical" ? "space-y-2" : "flex flex-wrap gap-4"
            }
          >
            {field.options?.map((option, index) => {
              const isChecked = Array.isArray(value)
                ? value.includes(String(option.value))
                : false;

              return (
                <div key={index} className="flex items-center space-x-2">
                  <Checkbox
                    id={`${field.id}_option_${index}`}
                    checked={isChecked}
                    onCheckedChange={(checked) => {
                      const currentValues = Array.isArray(value) ? value : [];
                      const optionVal = String(option.value);
                      let newValues;

                      if (checked) {
                        newValues = [...currentValues, optionVal];
                      } else {
                        newValues = currentValues.filter(
                          (v) => v !== optionVal
                        );
                      }

                      handleInputChange(field.id, newValues);
                      handleBlur(field.id, newValues);
                    }}
                  />
                  <Label htmlFor={`${field.id}_option_${index}`}>
                    {option.label}
                  </Label>
                </div>
              );
            })}
          </div>
        );
      case "radio":
        return (
          <RadioGroup
            value={value}
            onValueChange={(val) => {
              handleInputChange(field.id, val);
              handleBlur(field.id, val);
            }}
            required={field.required}
            className={
              field.layout === "vertical" ? "" : "flex flex-wrap gap-4"
            }
          >
            {field.options?.map((option, index) => (
              <div key={index} className="flex items-center space-x-2">
                <RadioGroupItem
                  value={String(option.value)}
                  id={`${field.id}_option_${index}`}
                />
                <Label htmlFor={`${field.id}_option_${index}`}>
                  {option.label}
                </Label>
              </div>
            ))}
          </RadioGroup>
        );
      case "date":
        return (
          <Input
            type="date"
            value={value}
            onChange={(e) => handleInputChange(field.id, e.target.value)}
            onBlur={(e) => handleBlur(field.id, e.target.value)}
            required={field.required}
            className={
              hasError ? "border-red-500 focus-visible:ring-red-500" : ""
            }
          />
        );
      case "file": {
        // Extract file constraints from validation rules
        const fileCountRule = field.validationRules?.find(
          (rule) => rule.type === "file_count"
        );
        const fileSizeRule = field.validationRules?.find(
          (rule) => rule.type === "file_size"
        );
        const fileTypeRule = field.validationRules?.find(
          (rule) => rule.type === "file_type"
        );

        // Combine field property with validation rules
        const allowMultiple =
          field.allowMultiple ||
          (fileCountRule && (fileCountRule.max || 1) > 1);
        const maxFiles = fileCountRule?.max;
        const maxSize = fileSizeRule?.max;
        const allowedTypes = fileTypeRule?.allowedTypes;

        return (
          <div className="space-y-3">
            <div
              className={cn(
                "border-2 border-dashed rounded-lg p-6 text-center transition-colors cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800",
                hasError
                  ? "border-red-500 hover:border-red-400"
                  : "border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500"
              )}
              onClick={() => {
                const input = document.createElement("input");
                input.type = "file";
                input.multiple = !!allowMultiple;
                if (allowedTypes?.length) {
                  input.accept = allowedTypes.join(",");
                }
                input.onchange = (e) => {
                  const target = e.target as HTMLInputElement;
                  const newFiles = Array.from(target.files || []);

                  if (allowMultiple) {
                    // Append new files to existing ones
                    const existingFiles = Array.isArray(formData[field.id])
                      ? (formData[field.id] as File[])
                      : [];
                    const combinedFiles = [...existingFiles, ...newFiles];
                    handleInputChange(field.id, combinedFiles);
                    handleBlur(field.id, combinedFiles);
                  } else {
                    // Replace with single file
                    handleInputChange(field.id, newFiles);
                    handleBlur(field.id, newFiles);
                  }
                };
                input.click();
              }}
            >
              <Upload className="w-8 h-8 mx-auto mb-2 text-gray-400" />
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {allowMultiple
                  ? "Click to add more files (files will be added to existing selection)"
                  : "Click to upload file"}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                {allowedTypes?.length
                  ? `Accepted: ${allowedTypes.join(", ")}`
                  : "All file types accepted"}
                {maxSize && ` • Max size: ${maxSize}MB`}
                {maxFiles && ` • Max files: ${maxFiles}`}
              </p>
            </div>

            {/* Display selected files */}
            {Array.isArray(formData[field.id]) &&
              (formData[field.id] as unknown[]).length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm font-medium">
                      Selected Files ({(formData[field.id] as File[]).length})
                    </Label>
                    {allowMultiple &&
                      (formData[field.id] as File[]).length > 1 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            handleInputChange(field.id, []);
                            handleBlur(field.id, []);
                          }}
                          className="h-6 text-xs text-gray-500 hover:text-red-500"
                        >
                          Clear All
                        </Button>
                      )}
                  </div>
                  <div className="space-y-1">
                    {(formData[field.id] as File[]).map(
                      (file: File, index: number) => (
                        <div
                          key={index}
                          className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-800 rounded text-sm"
                        >
                          <div className="flex items-center gap-2">
                            <FileText className="w-4 h-4 text-gray-500" />
                            <span className="truncate">{file.name}</span>
                            <span className="text-xs text-gray-500">
                              ({(file.size / 1024 / 1024).toFixed(2)}MB)
                            </span>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              const files = formData[field.id] as File[];
                              const updatedFiles = files.filter(
                                (_, i) => i !== index
                              );
                              handleInputChange(field.id, updatedFiles);
                              handleBlur(field.id, updatedFiles);
                            }}
                            className="h-6 w-6 p-0 text-gray-500 hover:text-red-500"
                          >
                            <X className="w-3 h-3" />
                          </Button>
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}
          </div>
        );
      }
      case "switch":
        return (
          <div className="flex items-center space-x-2">
            <Switch
              checked={Boolean(formData[field.id])}
              onCheckedChange={(checked) => {
                handleInputChange(field.id, checked);
                handleBlur(field.id, checked);
              }}
            />
            <Label>{field.label}</Label>
          </div>
        );
      default:
        return null;
    }
  };

  const renderPreviewFields = (fields: FormField[]): React.ReactNode => {
    return fields
      .filter((field) => isFieldVisible(field)) // Only render visible fields
      .map((field) => {
        if (field.type === "section") {
          return (
            <div
              key={field.id}
              className="space-y-4 p-4 border rounded-lg border-amber-400"
            >
              <div>
                <h3 className="text-lg font-semibold">{field.label}</h3>
                {field.description && (
                  <p className="text-sm mt-1">{field.description}</p>
                )}
              </div>
              <div className="space-y-4">
                {field.children && renderPreviewFields(field.children)}
              </div>
            </div>
          );
        }

        return (
          <div
            key={field.id}
            className="space-y-4 group relative p-4 border border-dashed border-black dark:border-white rounded-lg transition-colors"
          >
            <div className="space-y-1">
              <Label className="text-sm font-medium">
                {field.label}
                {field.required && (
                  <span className="text-destructive ml-1">*</span>
                )}
              </Label>
              {field.description && (
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {field.description}
                </p>
              )}
            </div>
            {renderPreviewField(field)}
            {/* Display validation errors */}
            {fieldErrors[field.id] && (
              <div className="mt-2 text-sm text-red-600 dark:text-red-400 flex items-center gap-1">
                <X className="w-4 h-4" />
                {fieldErrors[field.id]}
              </div>
            )}
          </div>
        );
      });
  };

  return (
    <div className="w-full max-w-none p-6">
      <Card className="py-2">
        <CardHeader className="border-b-6 border-b-blue-500 rounded-b-lg p-6">
          <CardTitle className="text-2xl font-bold mb-1">{formTitle}</CardTitle>
          {formDescription && (
            <p className="text-gray-600 dark:text-gray-300 text-base leading-relaxed">
              {formDescription}
            </p>
          )}
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {formFields.length === 0 ? (
              <div className="text-center py-8">
                <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No form fields to preview</p>
              </div>
            ) : (
              renderPreviewFields(formFields)
            )}

            {formFields.length > 0 && (
              <div className="pb-4">
                <Button type="submit" className="w-full">
                  Submit Form
                </Button>
              </div>
            )}
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

interface FormBuilderProps {
  surveyId?: number;
}

export default function FormBuilder({ surveyId }: FormBuilderProps) {
  const navigate = useNavigate();
  const [formFields, setFormFields] = useState<FormField[]>([]);
  const [selectedField, setSelectedField] = useState<FormField | null>(null);
  const [formTitle, setFormTitle] = useState("Untitled Form");
  const [formDescription, setFormDescription] = useState("");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [draggedField, setDraggedField] = useState<FormField | null>(null);
  const [previewMode, setPreviewMode] = useState(false);
  const [titleError, setTitleError] = useState("");
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [survey, setSurvey] = useState<Survey | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const generateId = () =>
    `field_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;

  // Load survey data when editing
  useEffect(() => {
    const loadSurvey = async () => {
      if (!surveyId) return;

      try {
        setLoading(true);
        const response = await getSurvey(surveyId);
        const surveyData = response.data || response;
        setSurvey(surveyData);

        if (surveyData.title) {
          setFormTitle(surveyData.title);
        }
        if (surveyData.description) {
          setFormDescription(surveyData.description);
        }

        // Try to load form structure
        try {
          const structureResponse = await getFormStructure(surveyId);
          const structure = structureResponse.data || structureResponse;

          if (structure.form_fields && Array.isArray(structure.form_fields)) {
            // Recursive conversion function to handle nested sections
            const convertApiFieldToFormBuilder = (
              field: Record<string, unknown>,
              parentId?: string
            ): FormField => {
              // Helper function to safely parse JSON fields
              const parseJsonField = (value: unknown): unknown => {
                if (value === null || value === undefined) {
                  return null;
                }
                if (typeof value === 'string') {
                  try {
                    return JSON.parse(value);
                  } catch {
                    console.warn('Failed to parse JSON field:', value);
                    return null;
                  }
                }
                return value;
              };

              // Parse JSON fields
              const settings = parseJsonField(field.settings) as Record<string, unknown> || {};
              const validationRules = parseJsonField(field.validation_rules);
              const conditionalLogic = parseJsonField(field.conditional_logic);

              // Handle conditional logic parsing with proper structure - similar to validation rules
              let parsedConditionRules: ConditionRule[] | undefined = undefined;
              if (conditionalLogic && Array.isArray(conditionalLogic)) {
                parsedConditionRules = conditionalLogic.map((rule: Record<string, unknown>) => ({
                  id: rule.id as string || `condition_${Date.now()}`,
                  sourceFieldId: rule.sourceFieldId as string || rule.fieldId as string,
                  operator: rule.operator as 'equals' | 'not_equals' | 'contains' | 'greater_than' | 'less_than',
                  value: rule.value as string | number
                }));
              } else if (conditionalLogic && typeof conditionalLogic === 'object' && !Array.isArray(conditionalLogic)) {
                // Handle single rule object (similar to how validation rules might be stored)
                const rule = conditionalLogic as Record<string, unknown>;
                parsedConditionRules = [{
                  id: rule.id as string || `condition_${Date.now()}`,
                  sourceFieldId: rule.sourceFieldId as string || rule.fieldId as string,
                  operator: rule.operator as 'equals' | 'not_equals' | 'contains' | 'greater_than' | 'less_than',
                  value: rule.value as string | number
                }];
              }
              // Handle validation rules parsing with proper structure
              let parsedValidationRules: ValidationRule[] | undefined = undefined;
              if (validationRules && Array.isArray(validationRules)) {
                parsedValidationRules = validationRules.map((rule: Record<string, unknown>) => ({
                  id: rule.id as string || `validation_${Date.now()}`,
                  type: rule.type as ValidationRule['type'],
                  message: rule.message as string || 'Please enter a valid value',
                  min: rule.min as number | undefined,
                  max: rule.max as number | undefined,
                  value: rule.value as string | undefined,
                  pattern: rule.pattern as string | undefined,
                  allowedTypes: rule.allowedTypes as string[] | undefined,
                }));
              }
              
              const baseField: FormField = {
                id: (field.id as string) || generateId(),
                type: field.type as string,
                label: field.label as string,
                description: (field.description as string) || "",
                placeholder: (field.placeholder as string) || "",
                required: (field.required as boolean) || false,
                allowMultiple: (field.multiple as boolean) || false,
                options: (field.options as FieldOption[]) || [],
                layout: (settings.layout as "horizontal" | "vertical") || "vertical",
                collapsed: (settings.collapsed as boolean) || false,
                children: undefined, // Initialize to avoid TypeScript issues
                validationRules: parsedValidationRules,
                conditionRules: parsedConditionRules,
                isConditional: (field.isConditional as boolean) || (parsedConditionRules && parsedConditionRules.length > 0),
                isValidation: (field.isValidation as boolean) || (parsedValidationRules && parsedValidationRules.length > 0),
              };

              // Add parentId if provided
              if (parentId) {
                baseField.parentId = parentId;
              }

              // Recursively convert children if they exist
              if (field.children && Array.isArray(field.children)) {
                baseField.children = field.children.map(
                  (child: Record<string, unknown>) =>
                    convertApiFieldToFormBuilder(child, baseField.id)
                );
              }

              return baseField;
            };

            const convertedFields = structure.form_fields.map(
              (field: Record<string, unknown>) =>
                convertApiFieldToFormBuilder(field)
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

    loadSurvey();
  }, [surveyId]);

  // Helper function to get all available fields for conditions
  const getAvailableFields = (
    fields: FormField[],
    excludeFieldId?: string
  ): FormField[] => {
    let availableFields: FormField[] = [];
    fields.forEach((f: FormField) => {
      if (f.id !== excludeFieldId && f.type !== "section") {
        availableFields.push(f);
      }
      if (f.children) {
        availableFields = [
          ...availableFields,
          ...getAvailableFields(f.children, excludeFieldId),
        ];
      }
    });
    return availableFields;
  };

  // Validate form title
  const validateTitle = (title: string) => {
    if (!title.trim()) {
      setTitleError("Form title is required");
      return false;
    }
    if (title.trim().length < 3) {
      setTitleError("Form title must be at least 3 characters long");
      return false;
    }
    setTitleError("");
    return true;
  };

  // Count total fields (including fields in sections)
  const getTotalFieldCount = (fields: FormField[]): number => {
    let count = 0;
    fields.forEach((field) => {
      if (field.type === "section") {
        // Count fields inside sections
        count += getTotalFieldCount(field.children || []);
      } else {
        // Count regular fields
        count += 1;
      }
    });
    return count;
  };

  // Validate form has at least one field
  const validateFormFields = () => {
    const fieldCount = getTotalFieldCount(formFields);
    if (fieldCount === 0) {
      setFormError("Form must have at least one field");
      return false;
    }
    setFormError("");
    return true;
  };

  // Handle title change with validation
  const handleTitleChange = (value: string) => {
    setFormTitle(value);
    if (titleError) {
      validateTitle(value);
    }
  };

  // Check if form can be saved/previewed
  const canSaveForm = () => {
    const hasValidTitle = formTitle.trim().length >= 3;
    const hasFields = getTotalFieldCount(formFields) > 0;
    return hasValidTitle && hasFields;
  };

  // Get validation message for disabled state
  const getValidationMessage = () => {
    const hasValidTitle = formTitle.trim().length >= 3;
    const hasFields = getTotalFieldCount(formFields) > 0;

    if (!hasValidTitle && !hasFields) {
      return "Form title is required and must have at least one field";
    }
    if (!hasValidTitle) {
      return "Form title is required";
    }
    if (!hasFields) {
      return "Form must have at least one field";
    }
    return "";
  };

  // Handle form save
  const handleSaveForm = async () => {
    const titleValid = validateTitle(formTitle);
    const fieldsValid = validateFormFields();

    if (!titleValid || !fieldsValid) {
      return;
    }

    try {
      setSaving(true);

      // Convert FormField format to API format
      const convertFormFields = (
        fields: FormField[]
      ): Record<string, unknown>[] => {
        return fields
          .map((field) => {
            // Convert options to ensure string values
            const convertedOptions = (field.options || []).map((option) => ({
              id: option.id || undefined,
              label: option.label,
              value: String(option.value), // Ensure value is always string
              description: undefined,
              isDefault: false,
              conditionalLogic: undefined,
              metadata: undefined,
            }));

            // Ensure we have required fields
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
              validation_rules: field.validationRules || null,
              conditional_logic: field.conditionRules || null,
              options: convertedOptions.length > 0 ? convertedOptions : [],
            };

            // Add children for sections
            if (field.type === "section" && field.children) {
              const validChildren = convertFormFields(field.children).filter(
                Boolean
              );
              if (validChildren.length > 0) {
                baseField.children = validChildren;
              }
            }

            // Only add placeholder and multiple for non-section fields
            if (field.type !== "section") {
              return {
                ...baseField,
                placeholder: field.placeholder || "",
                multiple: field.allowMultiple || false,
              };
            }

            return baseField;
          })
          .filter(Boolean) as Record<string, unknown>[]; // Remove any null entries and assert type
      };

      const convertedFields = convertFormFields(formFields);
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
          form_fields: convertedFields as any,
        });

        message.success("Survey updated successfully");
        // Navigate back to survey list after successful update
        navigate("/admin/surveys");
      } else {
        // Create new survey
        const newSurveyResponse = await createSurvey({
          title: formTitle,
          description: formDescription,
          is_public: false,
        });

        const newSurvey = newSurveyResponse.data || newSurveyResponse;
        setSurvey(newSurvey);

        await saveFormStructure(newSurvey.id, {
          title: formTitle,
          description: formDescription,
          form_fields: convertedFields,
        });

        message.success("Survey created successfully");
        // Navigate back to survey list after successful creation
        navigate("/admin/surveys");
      }
    } catch (error) {
      console.error("Error saving survey:", error);
      // More detailed error message
      if (error instanceof Error) {
        message.error(`Failed to save survey: ${error.message}`);
      } else if (error && typeof error === "object" && "response" in error) {
        const apiError = error as {
          response: {
            data: { message?: string; fieldErrors?: Record<string, string[]> };
          };
        };
        let errorMessage = apiError.response?.data?.message || "Unknown error";

        // Show field-specific errors if available
        if (apiError.response?.data?.fieldErrors) {
          const fieldErrors = Object.entries(apiError.response.data.fieldErrors)
            .map(([field, errors]) => `${field}: ${errors.join(", ")}`)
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
  };

  const addField = (type: string, parentId?: string) => {
    // Auto-determine parent section based on current selection if no parentId provided
    let targetParentId = parentId;
    if (!targetParentId && selectedField) {
      if (selectedField.type === "section") {
        // If a section is selected, add to that section
        targetParentId = selectedField.id;
      } else if (selectedField.parentId) {
        // If a field within a section is selected, add to the same section
        targetParentId = selectedField.parentId;
      }
    }

    const newField: FormField = {
      id: generateId(),
      type,
      label:
        type === "section"
          ? "New Section"
          : `${type.charAt(0).toUpperCase() + type.slice(1)} Field`,
      placeholder:
        type === "section"
          ? undefined
          : type === "select" || type === "radio" || type === "checkbox"
          ? "Select an option"
          : `Enter ${type}...`,
      required: false,
      options:
        type === "select" || type === "radio" || type === "checkbox"
          ? [
              { label: "Option 1", value: "1" },
              { label: "Option 2", value: "2" },
            ]
          : [],
      children: type === "section" ? [] : undefined,
      description: "",
      collapsed: type === "section" ? false : undefined,
      parentId: targetParentId,
      layout: "vertical",
      // File upload default
      allowMultiple: type === "file" ? false : undefined,
    };

    if (targetParentId) {
      setFormFields((fields) =>
        addFieldToParent(fields, targetParentId, newField)
      );
    } else {
      setFormFields([...formFields, newField]);
    }
    setSelectedField(newField);
  };

  const addFieldToParent = (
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
  };

  const findFieldById = (fields: FormField[], id: string): FormField | null => {
    for (const field of fields) {
      if (field.id === id) return field;
      if (field.children) {
        const found = findFieldById(field.children, id);
        if (found) return found;
      }
    }
    return null;
  };

  const updateField = (id: string, updates: Partial<FormField>) => {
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

    setFormFields(updateInFields(formFields));
    if (selectedField?.id === id) {
      setSelectedField({ ...selectedField, ...updates });
    }
  };

  const deleteField = (id: string) => {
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

    setFormFields(deleteFromFields(formFields));
    if (selectedField?.id === id) {
      setSelectedField(null);
    }
  };

  const duplicateField = (field: FormField) => {
    const duplicateWithNewIds = (originalField: FormField): FormField => {
      return {
        ...originalField,
        id: generateId(),
        label: `${originalField.label} (Copy)`,
        children: originalField.children?.map(duplicateWithNewIds),
      };
    };

    const newField = duplicateWithNewIds(field);

    if (field.parentId) {
      setFormFields((fields) =>
        addFieldToParent(fields, field.parentId!, newField)
      );
    } else {
      setFormFields([...formFields, newField]);
    }
  };

  const toggleSection = (id: string) => {
    updateField(id, { collapsed: !findFieldById(formFields, id)?.collapsed });
  };

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    setActiveId(active.id as string);
    const field = findFieldById(formFields, active.id as string);
    setDraggedField(field);
  };

  const handleDragOver = () => {
    // Visual feedback for drag over
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);
    setDraggedField(null);

    if (!over || active.id === over.id) {
      return;
    }

    const activeId = active.id as string;
    const overId = over.id as string;

    // Find the dragged field
    const draggedField = findFieldById(formFields, activeId);
    if (!draggedField) return;

    // Prevent dropping a section inside itself
    if (draggedField.type === "section") {
      const isDescendant = (parentId: string, childId: string): boolean => {
        const parent = findFieldById(formFields, parentId);
        if (!parent?.children) return false;
        return parent.children.some(
          (child) =>
            child.id === childId ||
            (child.type === "section" && isDescendant(child.id, childId))
        );
      };

      if (activeId === overId || isDescendant(activeId, overId)) {
        return;
      }
    }

    // Get section information from DOM
    const overElement = document.querySelector(`[data-field-id="${overId}"]`);
    const overSection = overElement?.closest("[data-section-id]");
    const overSectionId = overSection?.getAttribute("data-section-id");

    setFormFields((currentFields) => {
      // Find original positions
      const getFieldPosition = (
        fields: FormField[],
        targetId: string,
        parentId?: string
      ): { index: number; parent?: string } | null => {
        for (let i = 0; i < fields.length; i++) {
          if (fields[i].id === targetId) {
            return { index: i, parent: parentId };
          }
          if (fields[i].children) {
            const childResult = getFieldPosition(
              fields[i].children || [],
              targetId,
              fields[i].id
            );
            if (childResult) return childResult;
          }
        }
        return null;
      };

      const activePos = getFieldPosition(currentFields, activeId);
      const overPos = getFieldPosition(currentFields, overId);

      if (!activePos || !overPos) return currentFields;

      // Determine if we're dragging down (active index < over index) or up
      const isDraggingDown =
        activePos.parent === overPos.parent && activePos.index < overPos.index;

      // Remove the dragged field first
      const removeField = (fields: FormField[]): FormField[] => {
        return fields.reduce((acc, field) => {
          if (field.id === activeId) {
            return acc; // Skip the dragged field
          }
          if (field.children) {
            return [
              ...acc,
              { ...field, children: removeField(field.children) },
            ];
          }
          return [...acc, field];
        }, [] as FormField[]);
      };

      const fieldsWithoutDragged = removeField(currentFields);

      // Insert the field at the correct position
      const insertField = (
        fields: FormField[],
        parentId?: string
      ): FormField[] => {
        const result: FormField[] = [];

        for (let i = 0; i < fields.length; i++) {
          const field = fields[i];

          if (field.id === overId && parentId === overSectionId) {
            if (isDraggingDown) {
              // When dragging down, insert AFTER the target
              result.push(field);
              result.push({
                ...draggedField,
                parentId: overSectionId || undefined,
              });
            } else {
              // When dragging up, insert BEFORE the target
              result.push({
                ...draggedField,
                parentId: overSectionId || undefined,
              });
              result.push(field);
            }
          } else {
            if (field.children) {
              result.push({
                ...field,
                children: insertField(field.children, field.id),
              });
            } else {
              result.push(field);
            }
          }
        }

        return result;
      };

      // Handle root level insertion
      if (!overSectionId) {
        const result: FormField[] = [];

        for (let i = 0; i < fieldsWithoutDragged.length; i++) {
          const field = fieldsWithoutDragged[i];

          if (field.id === overId) {
            if (isDraggingDown) {
              // Insert after when dragging down
              result.push(field);
              result.push({
                ...draggedField,
                parentId: undefined,
              });
            } else {
              // Insert before when dragging up
              result.push({
                ...draggedField,
                parentId: undefined,
              });
              result.push(field);
            }
          } else {
            result.push(field);
          }
        }

        return result;
      }

      return insertField(fieldsWithoutDragged);
    });
  };

  const renderFormFields = (fields: FormField[]) => {
    const fieldIds = fields.map((field) => field.id);

    return (
      <SortableContext items={fieldIds} strategy={verticalListSortingStrategy}>
        <div className="space-y-4">
          {fields.map((field) => (
            <DraggableField
              key={field.id}
              field={field}
              selectedField={selectedField}
              onSelect={setSelectedField}
              onUpdate={updateField}
              onDelete={deleteField}
              onDuplicate={duplicateField}
              onToggleSection={toggleSection}
              onAddField={addField}
              allFields={formFields}
              getAvailableFields={getAvailableFields}
            />
          ))}
        </div>
      </SortableContext>
    );
  };

  // Preview Mode Render
  if (previewMode) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50 dark:from-[#141414] dark:via-[#141414] dark:to-[#141414]">
        <div className="container mx-auto px-4 py-4">
          {/* Header */}
          <div className="max-w-4xl mx-auto mb-6">
            <div className="flex items-center justify-between bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 dark:bg-blue-900/30">
                  <Eye className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                    Form Preview
                  </h1>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Preview how your form will look to users
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Badge
                  variant="secondary"
                  className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                >
                  Live Preview
                </Badge>
                <Button
                  onClick={() => setPreviewMode(false)}
                  variant="outline"
                  className="shadow-sm border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  <Settings className="w-4 h-4 mr-2" />
                  Back to Editor
                </Button>
              </div>
            </div>
          </div>

          {/* Form Preview */}
          <div className="max-w-4xl mx-auto">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
              <PreviewForm
                formTitle={formTitle || "Untitled Form"}
                formDescription={formDescription}
                formFields={formFields}
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Show loading spinner when loading survey data
  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading survey...</p>
        </div>
      </div>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="flex max-h-[703px] border rounded-lg">
        {/* Left Sidebar - Components */}
        <div className="w-64 border-r p-4 overflow-auto">
          <div className="mb-6">
            <h2 className="text-lg font-semibold mb-4">Form Elements</h2>
            <div className="grid gap-3">
              {fieldTypes.map((element) => {
                const Icon = element.icon;
                return (
                  <Button
                    key={element.type}
                    variant="ghost"
                    className="group justify-start h-14 px-3 py-2 text-left gap-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800/40"
                    onClick={() => addField(element.type)}
                  >
                    <div
                      className={cn(
                        "flex h-10 w-10 items-center justify-center rounded-lg border",
                        element.type === "section"
                          ? "bg-amber-50 dark:bg-amber-900/30 border-amber-200 text-amber-600 dark:border-amber-800"
                          : "bg-blue-50 dark:bg-blue-900/30 border-blue-200 text-blue-600 dark:border-blue-800"
                      )}
                    >
                      <Icon
                        className={cn(
                          "h-5 w-5 transition-transform group-hover:scale-105",
                          element.type === "section"
                            ? "text-amber-600 dark:text-amber-400"
                            : "text-blue-600 dark:text-blue-400"
                        )}
                      />
                    </div>
                    <span className="text-[15px] font-medium text-gray-800 dark:text-gray-100">
                      {element.label}
                    </span>
                  </Button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Main Content - Form Builder */}
        <div className="flex-1 flex flex-col">
          {/* Clean Top Toolbar */}
          <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 px-6 py-4">
            <div className="flex items-center justify-between gap-6">
              {/* Left Section - Form Details */}
              <div className="flex-1 min-w-0">
                <div className="space-y-3">
                  {/* Form Title */}
                  <div>
                    <Input
                      variant="underline"
                      value={formTitle}
                      onChange={(e) => handleTitleChange(e.target.value)}
                      onBlur={() => validateTitle(formTitle)}
                      placeholder="Untitled Form"
                      className={cn(
                        "h-8 text-xs font-semibold w-full max-w-5xl",
                        titleError && "text-red-600 dark:text-red-400"
                      )}
                      required
                      aria-invalid={!!titleError}
                      aria-describedby={titleError ? "title-error" : undefined}
                    />
                    {titleError && (
                      <p
                        id="title-error"
                        className="text-xs text-red-600 dark:text-red-400 mt-1"
                      >
                        {titleError}
                      </p>
                    )}
                  </div>

                  {/* Form Description */}
                  <div>
                    <Input
                      variant="underline"
                      value={formDescription}
                      onChange={(e) => setFormDescription(e.target.value)}
                      placeholder="Add a description..."
                      className="h-8 text-xs text-gray-600 dark:text-gray-400 w-full max-w-4xl"
                    />
                  </div>

                  {formError && (
                    <p className="text-xs text-red-600 dark:text-red-400">
                      {formError}
                    </p>
                  )}
                </div>
              </div>

              {/* Right Section - Stats & Actions */}
              <div className="flex items-center gap-4 flex-shrink-0">
                {/* Stats */}
                <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full bg-green-500"></div>
                    <span>{getTotalFieldCount(formFields)} fields</span>
                  </div>
                  <Badge variant="secondary" className="text-xs px-2 py-0.5">
                    Draft
                  </Badge>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={!canSaveForm()}
                    onClick={() => {
                      const titleValid = validateTitle(formTitle);
                      const fieldsValid = validateFormFields();
                      if (!titleValid || !fieldsValid) {
                        return;
                      }
                      setPreviewMode(true);
                    }}
                    className={cn(
                      "h-8 px-3 text-xs font-medium",
                      !canSaveForm() && "opacity-50 cursor-not-allowed"
                    )}
                    title={
                      !canSaveForm() ? getValidationMessage() : "Preview form"
                    }
                  >
                    <Eye className="w-3 h-3 mr-1.5" />
                    Preview
                  </Button>
                  <Button
                    size="sm"
                    onClick={handleSaveForm}
                    disabled={!canSaveForm() || saving}
                    className={cn(
                      "h-8 px-3 text-xs font-medium",
                      (!canSaveForm() || saving) &&
                        "opacity-50 cursor-not-allowed"
                    )}
                    title={
                      !canSaveForm()
                        ? getValidationMessage()
                        : saving
                        ? "Saving..."
                        : "Save form"
                    }
                  >
                    <Save className="w-3 h-3 mr-1.5" />
                    {saving ? "Saving..." : "Save"}
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Form Canvas */}
          <div className="flex-1 p-8 overflow-auto bg-[#F9FAFB] dark:bg-gray-500/10">
            <div className="max-w-4xl mx-auto">
              <Card className="py-2">
                <CardHeader className="border-b-6 border-b-blue-500 rounded-b-lg p-6">
                  <CardTitle
                    className={cn(
                      "text-2xl font-bold mb-1",
                      !formTitle.trim() &&
                        "text-gray-400 dark:text-gray-500 italic"
                    )}
                  >
                    {formTitle.trim() || "Untitled Form"}
                  </CardTitle>
                  {formDescription && (
                    <p className="text-gray-600 dark:text-gray-300 text-base leading-relaxed">
                      {formDescription}
                    </p>
                  )}
                </CardHeader>
                <CardContent className="space-y-6">
                  {formFields.length === 0 ? (
                    <div className="text-center py-12">
                      <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p className="text-lg mb-2">Start building your form</p>
                      <p className="text-sm">
                        Drag elements from the sidebar or click to add them
                      </p>
                    </div>
                  ) : (
                    renderFormFields(formFields)
                  )}

                  {formFields.length > 0 && (
                    <div className="pb-4">
                      <Button className="w-full">Submit Form</Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>

        {/* Drag Overlay */}
        <DragOverlay>
          {activeId && draggedField ? (
            <div
              className={cn(
                "p-4 border-2 border-dashed rounded-lg shadow-lg opacity-90",
                draggedField.type === "section"
                  ? "border-[#FF9C3F]"
                  : "border-blue-500"
              )}
            >
              <div className="flex items-center gap-2">
                <GripVertical className="w-4 h-4" />
                {draggedField.type === "section" ? (
                  <FolderOpen className="w-4 h-4" />
                ) : null}
                <Label className="text-sm font-medium">
                  {draggedField.label}
                </Label>
              </div>
            </div>
          ) : null}
        </DragOverlay>
      </div>
    </DndContext>
  );
}
