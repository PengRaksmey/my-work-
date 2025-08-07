"use client";

import React, { useState } from "react";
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
  GripVertical,
  FolderOpen,
  ChevronDown,
  ChevronRight,
  Layers,
  X,
} from "lucide-react";

interface FormField {
  id: string;
  type: string;
  label: string;
  placeholder?: string;
  required?: boolean;
  options?: string[];
  children?: FormField[];
  description?: string;
  collapsed?: boolean;
  parentId?: string;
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
}: DraggableFieldProps) {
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
          <Input type={field.type} placeholder={field.placeholder} disabled />
        );
      case "textarea":
        return <Textarea placeholder={field.placeholder} disabled rows={3} />;
      case "select":
        return (
          <Select disabled>
            <SelectTrigger>
              <SelectValue placeholder="Select an option" />
            </SelectTrigger>
            <SelectContent>
              {field.options?.map((option, index) => (
                <SelectItem key={index} value={option.toLowerCase()}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );
      case "checkbox":
        return (
          <div className="space-y-2">
            {field.options?.map((option, index) => (
              <div key={index} className="flex items-center space-x-2">
                <Checkbox disabled />
                <Label>{option}</Label>
              </div>
            ))}
          </div>
        );
      case "radio":
        return (
          <RadioGroup disabled>
            {field.options?.map((option, index) => (
              <div key={index} className="flex items-center space-x-2">
                <RadioGroupItem value={option.toLowerCase()} />
                <Label>{option}</Label>
              </div>
            ))}
          </RadioGroup>
        );
      case "date":
        return <Input type="date" disabled />;
      case "switch":
        return (
          <div className="flex items-center space-x-2">
            <Switch disabled />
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
        className={`border-2 border-dashed rounded-lg transition-colors ${
          selectedField?.id === field.id
            ? "border-purple-500 bg-purple-50"
            : "border-gray-300 hover:border-gray-400"
        }`}
        data-field-id={field.id}
      >
        <Collapsible open={!field.collapsed}>
          <div
            className="flex items-center justify-between p-4 cursor-pointer group"
            onClick={() => onSelect(field)}
          >
            <div className="flex items-center gap-2">
              <div
                {...attributes}
                {...listeners}
                className="cursor-grab active:cursor-grabbing p-1 hover:bg-gray-100 rounded"
              >
                <GripVertical className="w-4 h-4 text-gray-400" />
              </div>
              <CollapsibleTrigger
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleSection(field.id);
                }}
              >
                {field.collapsed ? (
                  <ChevronRight className="w-4 h-4 text-gray-400" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-gray-400" />
                )}
              </CollapsibleTrigger>
              <FolderOpen className="w-4 h-4 text-purple-600" />
              <div>
                <h3 className="font-medium text-purple-900">{field.label}</h3>
                {field.description && (
                  <p className="text-sm text-gray-600">{field.description}</p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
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
          <CollapsibleContent>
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
      className={`group relative p-4 border-2 border-dashed rounded-lg transition-colors ${
        selectedField?.id === field.id
          ? "border-blue-500 bg-blue-50"
          : "border-gray-200 hover:border-gray-300"
      }`}
      onClick={() => onSelect(field)}
      data-field-id={field.id}
    >
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <div
            {...attributes}
            {...listeners}
            className="cursor-grab active:cursor-grabbing p-1 hover:bg-gray-100 rounded"
          >
            <GripVertical className="w-4 h-4 text-gray-400" />
          </div>
          <Label className="text-sm font-medium">
            {field.label}
            {field.required && <span className="text-red-500 ml-1">*</span>}
          </Label>
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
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
      {renderField()}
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
}: SectionDropZoneProps) {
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
            />
          ))
        ) : (
          <div className="text-center py-8 text-gray-400 border-2 border-dashed border-gray-200 rounded-lg hover:border-gray-300 transition-colors">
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
  const [formData, setFormData] = useState<Record<string, any>>({});

  const handleInputChange = (fieldId: string, value: any) => {
    setFormData((prev) => ({ ...prev, [fieldId]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Form submitted:", formData);
    alert("Form submitted! Check console for data.");
  };

  const renderPreviewField = (field: FormField): React.ReactNode => {
    const value = formData[field.id] || "";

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
            required={field.required}
          />
        );
      case "textarea":
        return (
          <Textarea
            placeholder={field.placeholder}
            value={value}
            onChange={(e) => handleInputChange(field.id, e.target.value)}
            required={field.required}
            rows={3}
          />
        );
      case "select":
        return (
          <Select
            value={value}
            onValueChange={(val) => handleInputChange(field.id, val)}
            required={field.required}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select an option" />
            </SelectTrigger>
            <SelectContent>
              {field.options?.map((option, index) => (
                <SelectItem key={index} value={option.toLowerCase()}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );
      case "checkbox":
        return (
          <div className="space-y-2">
            {field.options?.map((option, index) => {
              const isChecked = Array.isArray(value)
                ? value.includes(option.toLowerCase())
                : false;

              return (
                <div key={index} className="flex items-center space-x-2">
                  <Checkbox
                    checked={isChecked}
                    onCheckedChange={(checked) => {
                      const currentValues = Array.isArray(value) ? value : [];
                      const optionVal = option.toLowerCase();

                      if (checked) {
                        handleInputChange(field.id, [
                          ...currentValues,
                          optionVal,
                        ]);
                      } else {
                        handleInputChange(
                          field.id,
                          currentValues.filter((v) => v !== optionVal)
                        );
                      }
                    }}
                  />
                  <Label>{option}</Label>
                </div>
              );
            })}
          </div>
        );
      case "radio":
        return (
          <RadioGroup
            value={value}
            onValueChange={(val) => handleInputChange(field.id, val)}
            required={field.required}
          >
            {field.options?.map((option, index) => (
              <div key={index} className="flex items-center space-x-2">
                <RadioGroupItem value={option.toLowerCase()} />
                <Label>{option}</Label>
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
            required={field.required}
          />
        );
      case "switch":
        return (
          <div className="flex items-center space-x-2">
            <Switch
              checked={value}
              onCheckedChange={(checked) =>
                handleInputChange(field.id, checked)
              }
            />
            <Label>{field.label}</Label>
          </div>
        );
      default:
        return null;
    }
  };

  const renderPreviewFields = (fields: FormField[]): React.ReactNode => {
    return fields.map((field) => {
      if (field.type === "section") {
        return (
          <div
            key={field.id}
            className="space-y-4 p-4 border border-gray-200 rounded-lg bg-gray-50"
          >
            <div>
              <h3 className="text-lg font-semibold text-purple-900">
                {field.label}
              </h3>
              {field.description && (
                <p className="text-sm text-gray-600 mt-1">
                  {field.description}
                </p>
              )}
            </div>
            <div className="space-y-4">
              {field.children && renderPreviewFields(field.children)}
            </div>
          </div>
        );
      }

      return (
        <div key={field.id} className="space-y-2">
          <Label className="text-sm font-medium">
            {field.label}
            {field.required && <span className="text-red-500 ml-1">*</span>}
          </Label>
          {renderPreviewField(field)}
        </div>
      );
    });
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <Card>
        <CardHeader>
          <CardTitle>{formTitle}</CardTitle>
          {formDescription && (
            <p className="text-gray-600 mt-2">{formDescription}</p>
          )}
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {formFields.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No form fields to preview</p>
              </div>
            ) : (
              renderPreviewFields(formFields)
            )}

            {formFields.length > 0 && (
              <div className="pt-4">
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

export default function FormBuilder() {
  const [formFields, setFormFields] = useState<FormField[]>([]);
  const [selectedField, setSelectedField] = useState<FormField | null>(null);
  const [formTitle, setFormTitle] = useState("Untitled Form");
  const [formDescription, setFormDescription] = useState("");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [draggedField, setDraggedField] = useState<FormField | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const generateId = () =>
    `field_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  const addField = (type: string, parentId?: string) => {
    const newField: FormField = {
      id: generateId(),
      type,
      label:
        type === "section"
          ? "New Section"
          : `${type.charAt(0).toUpperCase() + type.slice(1)} Field`,
      placeholder: type !== "section" ? `Enter ${type}...` : undefined,
      required: false,
      options:
        type === "select" || type === "radio" || type === "checkbox"
          ? ["Option 1", "Option 2"]
          : undefined,
      children: type === "section" ? [] : undefined,
      description: type === "section" ? "Section description" : undefined,
      collapsed: false,
      parentId,
    };

    if (parentId) {
      setFormFields((fields) => addFieldToParent(fields, parentId, newField));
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
            />
          ))}
        </div>
      </SortableContext>
    );
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="flex h-[720px] bg-gray-50">
        {/* Left Sidebar - Components */}
        <div className="w-64 bg-white border-r border-gray-200 p-4">
          <div className="mb-6">
            <h2 className="text-lg font-semibold mb-4">Form Elements</h2>
            <div className="grid gap-2">
              {fieldTypes.map((element) => {
                const Icon = element.icon;
                return (
                  <Button
                    key={element.type}
                    variant="ghost"
                    className={`justify-start h-auto p-3 text-left ${
                      element.type === "section"
                        ? "bg-purple-50 border border-purple-200"
                        : ""
                    }`}
                    onClick={() => addField(element.type)}
                  >
                    <Icon
                      className={`w-4 h-4 mr-2 ${
                        element.type === "section" ? "text-purple-600" : ""
                      }`}
                    />
                    <span className="text-sm">{element.label}</span>
                  </Button>
                );
              })}
            </div>
          </div>

          {selectedField?.type === "section" && (
            <div className="mt-6 p-3 bg-purple-50 border border-purple-200 rounded-lg">
              <h3 className="text-sm font-medium text-purple-900 mb-2">
                Add to Section
              </h3>
              <div className="grid gap-1">
                {fieldTypes.slice(1).map((element) => {
                  const Icon = element.icon;
                  return (
                    <Button
                      key={element.type}
                      variant="ghost"
                      size="sm"
                      className="justify-start text-xs"
                      onClick={() => addField(element.type, selectedField.id)}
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

        {/* Main Content - Form Builder */}
        <div className="flex-1 flex flex-col">
          {/* Top Toolbar */}
          <div className="bg-white border-b border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex flex-col gap-2">
                  <Input
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    className="text-lg font-semibold border-none p-0 h-auto focus-visible:ring-0"
                    placeholder="Form Title"
                  />
                  <Input
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    className="text-sm text-gray-600 border-none p-0 h-auto focus-visible:ring-0"
                    placeholder="Form description (optional)"
                  />
                </div>
                <Badge variant="secondary">Draft</Badge>
              </div>
              <div className="flex items-center gap-2">
                <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
                  <DialogTrigger asChild>
                    <Button variant="ghost" size="sm">
                      <Eye className="w-4 h-4 mr-2" />
                      Preview
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle className="flex items-center justify-between">
                        Form Preview
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setIsPreviewOpen(false)}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </DialogTitle>
                    </DialogHeader>
                    <PreviewForm
                      formTitle={formTitle}
                      formDescription={formDescription}
                      formFields={formFields}
                    />
                  </DialogContent>
                </Dialog>
                <Button variant="ghost" size="sm">
                  <Save className="w-4 h-4 mr-2" />
                  Save
                </Button>
              </div>
            </div>
          </div>

          {/* Form Canvas */}
          <div className="flex-1 p-8 overflow-auto">
            <div className="max-w-4xl mx-auto">
              <Card>
                <CardHeader>
                  <CardTitle>{formTitle}</CardTitle>
                  {formDescription && (
                    <p className="text-gray-600 mt-2">{formDescription}</p>
                  )}
                </CardHeader>
                <CardContent className="space-y-6">
                  {formFields.length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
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
                    <div className="pt-4">
                      <Button className="w-full">Submit Form</Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>

        {/* Right Sidebar - Properties */}
        <div className="w-80 bg-white border-l border-gray-200 p-4">
          <div className="flex items-center gap-2 mb-4">
            <Settings className="w-4 h-4" />
            <h2 className="text-lg font-semibold">Properties</h2>
          </div>

          {selectedField ? (
            <div className="space-y-4">
              <div>
                <Label htmlFor="field-label" className="text-sm font-medium">
                  {selectedField.type === "section" ? "Section Title" : "Label"}
                </Label>
                <Input
                  id="field-label"
                  value={selectedField.label}
                  onChange={(e) =>
                    updateField(selectedField.id, { label: e.target.value })
                  }
                  className="mt-1"
                />
              </div>

              {selectedField.type === "section" && (
                <div>
                  <Label
                    htmlFor="field-description"
                    className="text-sm font-medium"
                  >
                    Description
                  </Label>
                  <Textarea
                    id="field-description"
                    value={selectedField.description || ""}
                    onChange={(e) =>
                      updateField(selectedField.id, {
                        description: e.target.value,
                      })
                    }
                    className="mt-1"
                    rows={2}
                  />
                </div>
              )}

              {selectedField.type !== "checkbox" &&
                selectedField.type !== "switch" &&
                selectedField.type !== "section" && (
                  <div>
                    <Label
                      htmlFor="field-placeholder"
                      className="text-sm font-medium"
                    >
                      Placeholder
                    </Label>
                    <Input
                      id="field-placeholder"
                      value={selectedField.placeholder || ""}
                      onChange={(e) =>
                        updateField(selectedField.id, {
                          placeholder: e.target.value,
                        })
                      }
                      className="mt-1"
                    />
                  </div>
                )}

              {selectedField.type !== "section" && (
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="field-required"
                    checked={selectedField.required}
                    onCheckedChange={(checked) =>
                      updateField(selectedField.id, {
                        required: checked as boolean,
                      })
                    }
                  />
                  <Label htmlFor="field-required" className="text-sm">
                    Required field
                  </Label>
                </div>
              )}

              {(selectedField.type === "select" ||
                selectedField.type === "radio" ||
                selectedField.type === "checkbox") && (
                <div>
                  <Label className="text-sm font-medium">Options</Label>
                  <div className="mt-2 space-y-2">
                    {selectedField.options?.map((option, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <Input
                          value={option}
                          onChange={(e) => {
                            const newOptions = [
                              ...(selectedField.options || []),
                            ];
                            newOptions[index] = e.target.value;
                            updateField(selectedField.id, {
                              options: newOptions,
                            });
                          }}
                          className="flex-1"
                        />
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            const newOptions = selectedField.options?.filter(
                              (_, i) => i !== index
                            );
                            updateField(selectedField.id, {
                              options: newOptions,
                            });
                          }}
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    ))}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        const newOptions = [
                          ...(selectedField.options || []),
                          `Option ${(selectedField.options?.length || 0) + 1}`,
                        ];
                        updateField(selectedField.id, { options: newOptions });
                      }}
                      className="w-full"
                    >
                      <Plus className="w-3 h-3 mr-1" />
                      Add Option
                    </Button>
                  </div>
                </div>
              )}

              <Separator />

              <div className="space-y-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => duplicateField(selectedField)}
                  className="w-full"
                >
                  <Copy className="w-3 h-3 mr-2" />
                  Duplicate{" "}
                  {selectedField.type === "section" ? "Section" : "Field"}
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => deleteField(selectedField.id)}
                  className="w-full"
                >
                  <Trash2 className="w-3 h-3 mr-2" />
                  Delete{" "}
                  {selectedField.type === "section" ? "Section" : "Field"}
                </Button>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <Settings className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">
                Select a form element to edit its properties
              </p>
            </div>
          )}
        </div>

        {/* Drag Overlay */}
        <DragOverlay>
          {activeId && draggedField ? (
            <div className="p-4 bg-white border-2 border-blue-500 rounded-lg shadow-lg opacity-90">
              <div className="flex items-center gap-2">
                <GripVertical className="w-4 h-4 text-gray-400" />
                {draggedField.type === "section" ? (
                  <FolderOpen className="w-4 h-4 text-purple-600" />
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
