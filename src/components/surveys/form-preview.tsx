"use client";

import { useState } from "react";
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
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import {
  Type,
  Mail,
  Hash,
  Calendar,
  CheckSquare,
  List,
  FileText,
  Phone,
  Plus,
  Trash2,
  Eye,
  Settings,
  Copy,
  GripVertical,
  MousePointer2,
  ArrowUp,
  ArrowDown,
} from "lucide-react";

interface FormField {
  id: string;
  type:
    | "text"
    | "email"
    | "number"
    | "date"
    | "checkbox"
    | "select"
    | "textarea"
    | "phone";
  label: string;
  placeholder?: string;
  required: boolean;
  options?: string[];
}

interface DragState {
  isDragging: boolean;
  dragType: "new-field" | "existing-field" | null;
  dragData: any;
  dropIndex: number | null;
}

const fieldTypes = [
  {
    type: "text",
    label: "Text Input",
    icon: Type,
    color: "bg-blue-500",
    bgColor: "bg-blue-50",
  },
  {
    type: "email",
    label: "Email",
    icon: Mail,
    color: "bg-green-500",
    bgColor: "bg-green-50",
  },
  {
    type: "number",
    label: "Number",
    icon: Hash,
    color: "bg-purple-500",
    bgColor: "bg-purple-50",
  },
  {
    type: "date",
    label: "Date",
    icon: Calendar,
    color: "bg-orange-500",
    bgColor: "bg-orange-50",
  },
  {
    type: "phone",
    label: "Phone",
    icon: Phone,
    color: "bg-teal-500",
    bgColor: "bg-teal-50",
  },
  {
    type: "textarea",
    label: "Text Area",
    icon: FileText,
    color: "bg-indigo-500",
    bgColor: "bg-indigo-50",
  },
  {
    type: "checkbox",
    label: "Checkbox",
    icon: CheckSquare,
    color: "bg-pink-500",
    bgColor: "bg-pink-50",
  },
  {
    type: "select",
    label: "Select",
    icon: List,
    color: "bg-yellow-500",
    bgColor: "bg-yellow-50",
  },
] as const;

export default function FormBuilder() {
  const [fields, setFields] = useState<FormField[]>([]);
  const [selectedField, setSelectedField] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState(false);
  const [formTitle, setFormTitle] = useState("Untitled Form");
  const [dragState, setDragState] = useState<DragState>({
    isDragging: false,
    dragType: null,
    dragData: null,
    dropIndex: null,
  });

  const addField = (type: FormField["type"], index?: number) => {
    const fieldTypeInfo = fieldTypes.find((f) => f.type === type);
    const newField: FormField = {
      id: `field-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type,
      label: `${fieldTypeInfo?.label} Field`,
      placeholder: "",
      required: false,
      options: type === "select" ? ["Option 1", "Option 2"] : undefined,
    };

    if (index !== undefined) {
      const newFields = [...fields];
      newFields.splice(index, 0, newField);
      setFields(newFields);
    } else {
      setFields([...fields, newField]);
    }
    setSelectedField(newField.id);
  };

  const updateField = (id: string, updates: Partial<FormField>) => {
    setFields(
      fields.map((field) =>
        field.id === id ? { ...field, ...updates } : field
      )
    );
  };

  const removeField = (id: string) => {
    setFields(fields.filter((field) => field.id !== id));
    if (selectedField === id) {
      setSelectedField(null);
    }
  };

  const duplicateField = (id: string) => {
    const fieldToDuplicate = fields.find((field) => field.id === id);
    if (fieldToDuplicate) {
      const newField = {
        ...fieldToDuplicate,
        id: `field-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        label: `${fieldToDuplicate.label} (Copy)`,
      };
      setFields([...fields, newField]);
    }
  };

  const moveFieldUp = (id: string) => {
    const index = fields.findIndex((field) => field.id === id);
    if (index > 0) {
      const newFields = [...fields];
      const [field] = newFields.splice(index, 1);
      newFields.splice(index - 1, 0, field);
      setFields(newFields);
    }
  };

  const moveFieldDown = (id: string) => {
    const index = fields.findIndex((field) => field.id === id);
    if (index < fields.length - 1) {
      const newFields = [...fields];
      const [field] = newFields.splice(index, 1);
      newFields.splice(index + 1, 0, field);
      setFields(newFields);
    }
  };

  const moveField = (fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex) return;
    const newFields = [...fields];
    const [movedField] = newFields.splice(fromIndex, 1);
    newFields.splice(toIndex, 0, movedField);
    setFields(newFields);
  };

  // Improved drag and drop handlers
  const handleDragStart = (
    e: React.DragEvent,
    type: "new-field" | "existing-field",
    data: any
  ) => {
    e.dataTransfer.effectAllowed = type === "new-field" ? "copy" : "move";
    setDragState({
      isDragging: true,
      dragType: type,
      dragData: data,
      dropIndex: null,
    });
  };

  const handleDragEnd = () => {
    setDragState({
      isDragging: false,
      dragType: null,
      dragData: null,
      dropIndex: null,
    });
  };

  const handleDragOver = (e: React.DragEvent, index?: number) => {
    e.preventDefault();
    e.stopPropagation();

    if (dragState.isDragging) {
      e.dataTransfer.dropEffect =
        dragState.dragType === "new-field" ? "copy" : "move";

      if (index !== undefined) {
        setDragState((prev) => ({ ...prev, dropIndex: index }));
      }
    }
  };

  const handleDrop = (e: React.DragEvent, dropIndex?: number) => {
    e.preventDefault();
    e.stopPropagation();

    if (!dragState.isDragging || !dragState.dragData) return;

    const targetIndex = dropIndex !== undefined ? dropIndex : fields.length;

    if (dragState.dragType === "new-field") {
      // Adding new field
      addField(dragState.dragData as FormField["type"], targetIndex);
    } else if (dragState.dragType === "existing-field") {
      // Moving existing field
      const sourceIndex = fields.findIndex(
        (f) => f.id === dragState.dragData.id
      );
      if (sourceIndex !== -1) {
        moveField(
          sourceIndex,
          targetIndex > sourceIndex ? targetIndex - 1 : targetIndex
        );
      }
    }

    setDragState({
      isDragging: false,
      dragType: null,
      dragData: null,
      dropIndex: null,
    });
  };

  const selectedFieldData = fields.find((field) => field.id === selectedField);

  const renderFormField = (field: FormField, isPreview = false) => {
    const baseProps = {
      id: field.id,
      placeholder: field.placeholder,
      required: field.required,
      className: isPreview ? "" : "cursor-pointer",
    };

    switch (field.type) {
      case "text":
      case "email":
      case "phone":
        return <Input {...baseProps} type={field.type} />;
      case "number":
        return <Input {...baseProps} type="number" />;
      case "date":
        return <Input {...baseProps} type="date" />;
      case "textarea":
        return <Textarea {...baseProps} />;
      case "checkbox":
        return (
          <div className="flex items-center space-x-2">
            <input type="checkbox" id={field.id} className="rounded" />
            <Label htmlFor={field.id}>{field.label}</Label>
          </div>
        );
      case "select":
        return (
          <Select>
            <SelectTrigger>
              <SelectValue
                placeholder={field.placeholder || "Select an option"}
              />
            </SelectTrigger>
            <SelectContent>
              {field.options?.map((option, index) => (
                <SelectItem
                  key={index}
                  value={option.toLowerCase().replace(/\s+/g, "-")}
                >
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );
      default:
        return <Input {...baseProps} />;
    }
  };

  if (previewMode) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold text-gray-800">Form Preview</h1>
            <Button
              onClick={() => setPreviewMode(false)}
              variant="outline"
              className="shadow-sm"
            >
              <Settings className="w-4 h-4 mr-2" />
              Edit Form
            </Button>
          </div>

          <Card className="shadow-lg">
            <CardHeader className="bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-t-lg">
              <CardTitle className="text-xl">{formTitle}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 p-6">
              {fields.map((field) => (
                <div key={field.id} className="space-y-2">
                  {field.type !== "checkbox" && (
                    <Label
                      htmlFor={field.id}
                      className="text-gray-700 font-medium"
                    >
                      {field.label}
                      {field.required && (
                        <span className="text-red-500 ml-1">*</span>
                      )}
                    </Label>
                  )}
                  {renderFormField(field, true)}
                </div>
              ))}
              {fields.length > 0 && (
                <Button className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700">
                  Submit Form
                </Button>
              )}
              {fields.length === 0 && (
                <div className="text-center py-12">
                  <MousePointer2 className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                  <h3 className="text-lg font-medium text-gray-600 mb-2">
                    No fields yet
                  </h3>
                  <p className="text-gray-500">
                    Go back to edit mode to add fields.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <div className="flex h-screen">
        {/* Sidebar - Field Types */}
        <div className="w-80 bg-white border-r border-gray-200 shadow-lg overflow-y-auto">
          <div className="p-4 space-y-4">
            <div>
              <h2 className="text-xl font-bold mb-3 text-gray-800">
                🎨 Form Builder
              </h2>
              <div className="space-y-3">
                <Input
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="Form title"
                  className="font-medium border-2 focus:border-blue-400"
                />
                <Button
                  onClick={() => setPreviewMode(true)}
                  variant="outline"
                  className="w-full border-2 border-blue-200 hover:border-blue-400 hover:bg-blue-50"
                  disabled={fields.length === 0}
                >
                  <Eye className="w-4 h-4 mr-2" />
                  Preview Form
                </Button>
              </div>
            </div>

            <Separator />

            <div>
              <h3 className="text-sm font-semibold mb-4 text-gray-700 flex items-center">
                ✨ Drag & Drop Fields
              </h3>
              <div className="space-y-3">
                {fieldTypes.map((fieldType) => {
                  const Icon = fieldType.icon;
                  return (
                    <div
                      key={fieldType.type}
                      draggable
                      onDragStart={(e) =>
                        handleDragStart(e, "new-field", fieldType.type)
                      }
                      onDragEnd={handleDragEnd}
                      className={`${fieldType.bgColor} border-2 border-dashed border-gray-300 rounded-lg p-3 cursor-grab active:cursor-grabbing hover:border-gray-400 hover:shadow-md transition-all duration-200 group select-none`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`${fieldType.color} p-2 rounded-lg shadow-sm group-hover:shadow-md transition-shadow`}
                        >
                          <Icon className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <div className="font-medium text-gray-800">
                            {fieldType.label}
                          </div>
                          <div className="text-xs text-gray-500">
                            Drag to add
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {selectedFieldData && (
              <>
                <Separator />
                <div>
                  <h3 className="text-sm font-semibold mb-4 text-gray-700 flex items-center">
                    ⚙️ Field Settings
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <Label
                        htmlFor="field-label"
                        className="text-gray-700 font-medium"
                      >
                        Label
                      </Label>
                      <Input
                        id="field-label"
                        value={selectedFieldData.label}
                        onChange={(e) =>
                          updateField(selectedField!, { label: e.target.value })
                        }
                        className="mt-1 border-2 focus:border-blue-400"
                      />
                    </div>

                    {selectedFieldData.type !== "checkbox" && (
                      <div>
                        <Label
                          htmlFor="field-placeholder"
                          className="text-gray-700 font-medium"
                        >
                          Placeholder
                        </Label>
                        <Input
                          id="field-placeholder"
                          value={selectedFieldData.placeholder || ""}
                          onChange={(e) =>
                            updateField(selectedField!, {
                              placeholder: e.target.value,
                            })
                          }
                          className="mt-1 border-2 focus:border-blue-400"
                        />
                      </div>
                    )}

                    <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                      <Switch
                        id="field-required"
                        checked={selectedFieldData.required}
                        onCheckedChange={(checked) =>
                          updateField(selectedField!, { required: checked })
                        }
                      />
                      <Label
                        htmlFor="field-required"
                        className="text-gray-700 font-medium"
                      >
                        Required field
                      </Label>
                    </div>

                    {selectedFieldData.type === "select" && (
                      <div>
                        <Label className="text-gray-700 font-medium">
                          Options
                        </Label>
                        <div className="space-y-2 mt-2">
                          {selectedFieldData.options?.map((option, index) => (
                            <div key={index} className="flex gap-2">
                              <Input
                                value={option}
                                onChange={(e) => {
                                  const newOptions = [
                                    ...(selectedFieldData.options || []),
                                  ];
                                  newOptions[index] = e.target.value;
                                  updateField(selectedField!, {
                                    options: newOptions,
                                  });
                                }}
                                placeholder={`Option ${index + 1}`}
                                className="border-2 focus:border-blue-400"
                              />
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  const newOptions =
                                    selectedFieldData.options?.filter(
                                      (_, i) => i !== index
                                    );
                                  updateField(selectedField!, {
                                    options: newOptions,
                                  });
                                }}
                                className="border-2 border-red-200 hover:border-red-400 hover:bg-red-50"
                              >
                                <Trash2 className="w-4 h-4 text-red-500" />
                              </Button>
                            </div>
                          ))}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              const newOptions = [
                                ...(selectedFieldData.options || []),
                                `Option ${
                                  (selectedFieldData.options?.length || 0) + 1
                                }`,
                              ];
                              updateField(selectedField!, {
                                options: newOptions,
                              });
                            }}
                            className="w-full border-2 border-green-200 hover:border-green-400 hover:bg-green-50"
                          >
                            <Plus className="w-4 h-4 mr-2 text-green-500" />
                            Add Option
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Main Content - Form Builder Canvas */}
        <div className="flex-1 p-6 overflow-y-auto">
          <div className="max-w-2xl mx-auto">
            <Card className="shadow-lg border-2 border-gray-200">
              <CardHeader className="bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-t-lg">
                <CardTitle className="flex items-center justify-between text-xl">
                  {formTitle}
                  <Badge
                    variant="secondary"
                    className="bg-white text-blue-600 font-semibold"
                  >
                    {fields.length} fields
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="min-h-96 p-6">
                {fields.length === 0 ? (
                  <div
                    className={`text-center py-16 border-2 border-dashed rounded-lg transition-all duration-200 ${
                      dragState.isDragging && dragState.dragType === "new-field"
                        ? "border-blue-400 bg-blue-50"
                        : "border-gray-300 bg-gray-50"
                    }`}
                    onDragOver={(e) => handleDragOver(e)}
                    onDrop={(e) => handleDrop(e)}
                  >
                    <MousePointer2 className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                    <h3 className="text-xl font-medium mb-2 text-gray-600">
                      Drop fields here! 🎯
                    </h3>
                    <p className="text-gray-500">
                      Drag field types from the sidebar to start building your
                      form.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {/* Drop zone at the beginning */}
                    <div
                      className={`h-3 rounded-full transition-all duration-200 ${
                        dragState.dropIndex === 0 && dragState.isDragging
                          ? "bg-blue-400 shadow-lg"
                          : dragState.isDragging
                          ? "bg-blue-200 opacity-50"
                          : "bg-transparent"
                      }`}
                      onDragOver={(e) => handleDragOver(e, 0)}
                      onDrop={(e) => handleDrop(e, 0)}
                    />

                    {fields.map((field, index) => (
                      <div key={field.id}>
                        <div
                          draggable
                          onDragStart={(e) =>
                            handleDragStart(e, "existing-field", field)
                          }
                          onDragEnd={handleDragEnd}
                          className={`p-4 border-2 rounded-lg transition-all duration-200 group select-none ${
                            selectedField === field.id
                              ? "border-blue-400 bg-blue-50 shadow-md"
                              : "border-gray-200 hover:border-gray-300 hover:shadow-sm cursor-move"
                          }`}
                          onClick={() => setSelectedField(field.id)}
                        >
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-3">
                              <GripVertical className="w-4 h-4 text-gray-400 group-hover:text-gray-600 cursor-grab" />
                              <Label className="font-semibold text-gray-800">
                                {field.label}
                                {field.required && (
                                  <span className="text-red-500 ml-1">*</span>
                                )}
                              </Label>
                              <Badge
                                variant="outline"
                                className="text-xs bg-white"
                              >
                                {
                                  fieldTypes.find((f) => f.type === field.type)
                                    ?.label
                                }
                              </Badge>
                            </div>
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  moveFieldUp(field.id);
                                }}
                                disabled={index === 0}
                                className="hover:bg-blue-100"
                              >
                                <ArrowUp className="w-3 h-3 text-blue-500" />
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  moveFieldDown(field.id);
                                }}
                                disabled={index === fields.length - 1}
                                className="hover:bg-blue-100"
                              >
                                <ArrowDown className="w-3 h-3 text-blue-500" />
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  duplicateField(field.id);
                                }}
                                className="hover:bg-green-100"
                              >
                                <Copy className="w-3 h-3 text-green-500" />
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  removeField(field.id);
                                }}
                                className="hover:bg-red-100"
                              >
                                <Trash2 className="w-3 h-3 text-red-500" />
                              </Button>
                            </div>
                          </div>
                          <div className="pointer-events-none">
                            {renderFormField(field)}
                          </div>
                        </div>

                        {/* Drop zone after each field */}
                        <div
                          className={`h-3 rounded-full transition-all duration-200 ${
                            dragState.dropIndex === index + 1 &&
                            dragState.isDragging
                              ? "bg-blue-400 shadow-lg"
                              : dragState.isDragging
                              ? "bg-blue-200 opacity-50"
                              : "bg-transparent"
                          }`}
                          onDragOver={(e) => handleDragOver(e, index + 1)}
                          onDrop={(e) => handleDrop(e, index + 1)}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
