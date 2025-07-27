import React, { useState, useEffect } from "react";
import { Button, message, Spin, Tabs, Card, Input } from "antd";
import { PlusOutlined, SaveOutlined, EyeOutlined } from "@ant-design/icons";
import {
  DndContext,
  type DragEndEvent,
  DragOverlay,
  type DragStartEvent,
  closestCenter,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import { formServices } from "../../api/formServices";
import type { FormData, QuestionGroup } from "../../api/formServices";
import QuestionGroupBuilder from "./QuestionGroupBuilder";
import FormPreview from "./FormPreview";
import FieldPalette from "./FieldPalette";
import { motion } from "framer-motion";
import { useAuth } from "../../contexts/AuthContext";

const { TabPane } = Tabs;
const { TextArea } = Input;

interface FormBuilderProps {
  formId?: number;
  onSave?: (form: FormData) => void;
  onPreview?: (form: FormData) => void;
}

const FormBuilder: React.FC<FormBuilderProps> = ({
  formId,
  onSave,
  onPreview,
}) => {
  const { auth } = useAuth();
  const [form, setForm] = useState<FormData>({
    title: "Untitled Form",
    description: "",
    create_by: auth.id || 1, // Default to 1 if no user is authenticated
    question_groups: [],
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("builder");
  const [draggedItem, setDraggedItem] = useState<any>(null);
  const [editingTitle, setEditingTitle] = useState(false);
  const [editingDescription, setEditingDescription] = useState(false);

  useEffect(() => {
    if (formId) {
      loadForm();
    }
  }, [formId]);

  const loadForm = async () => {
    if (!formId) return;

    setLoading(true);
    try {
      const response = await formServices.getFormStructure(formId);
      setForm(response.data.form);
    } catch (error) {
      message.error("Failed to load form");
    } finally {
      setLoading(false);
    }
  };

  const saveForm = async () => {
    setSaving(true);
    try {
      let savedForm;
      if (formId) {
        savedForm = await formServices.updateForm(formId, form);
      } else {
        savedForm = await formServices.createForm(form);
      }

      setForm(savedForm.data.form);
      message.success("Form saved successfully");
      onSave?.(savedForm.data.form);
    } catch (error) {
      message.error("Failed to save form");
    } finally {
      setSaving(false);
    }
  };

  const updateForm = (field: keyof FormData, value: any) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleTitleClick = () => {
    setEditingTitle(true);
  };

  const handleTitleBlur = () => {
    setEditingTitle(false);
  };

  const handleTitleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      setEditingTitle(false);
    }
  };

  const handleDescriptionClick = () => {
    setEditingDescription(true);
  };

  const handleDescriptionBlur = () => {
    setEditingDescription(false);
  };

  const handleDescriptionKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      setEditingDescription(false);
    }
  };

  const addQuestionGroup = () => {
    const newGroup: QuestionGroup = {
      title: "New Section",
      description: "",
      sort_order: (form.question_groups?.length || 0) + 1,
      questions: [],
    };

    setForm((prev) => ({
      ...prev,
      question_groups: [...(prev.question_groups || []), newGroup],
    }));
  };

  const updateQuestionGroup = (index: number, updatedGroup: QuestionGroup) => {
    setForm((prev) => ({
      ...prev,
      question_groups:
        prev.question_groups?.map((group, i) =>
          i === index ? updatedGroup : group
        ) || [],
    }));
  };

  const deleteQuestionGroup = (index: number) => {
    setForm((prev) => ({
      ...prev,
      question_groups:
        prev.question_groups?.filter((_, i) => i !== index) || [],
    }));
  };

  const addNestedQuestionGroup = (parentGroup: QuestionGroup) => {
    const newNestedGroup: QuestionGroup = {
      parent_id: parentGroup.id,
      title: "New Subsection",
      description: "",
      sort_order: (parentGroup.children?.length || 0) + 1,
      questions: [],
      children: [],
    };

    setForm((prev) => ({
      ...prev,
      question_groups:
        prev.question_groups?.map((group) => {
          if (group.id === parentGroup.id || group === parentGroup) {
            return {
              ...group,
              children: [...(group.children || []), newNestedGroup],
            };
          }
          return group;
        }) || [],
    }));
  };

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    setDraggedItem(active);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over) {
      setDraggedItem(null);
      return;
    }

    if (active.id !== over.id) {
      // Handle section sorting only (questions are handled in QuestionGroupBuilder)
      const activeIndex =
        form.question_groups?.findIndex(
          (group, index) => (group.id || `group-${index}`) === active.id
        ) ?? -1;
      const overIndex =
        form.question_groups?.findIndex(
          (group, index) => (group.id || `group-${index}`) === over.id
        ) ?? -1;

      if (activeIndex !== -1 && overIndex !== -1) {
        setForm((prev) => ({
          ...prev,
          question_groups: arrayMove(
            prev.question_groups || [],
            activeIndex,
            overIndex
          ),
        }));
      }
    }

    setDraggedItem(null);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className="h-full bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-6">
        <div className="flex justify-between items-start gap-6">
          <div className="flex-1 max-w-2xl">
            <div className="space-y-4">
              {/* Form Title */}
              <div>
                {editingTitle ? (
                  <Input
                    value={form.title}
                    onChange={(e) => updateForm("title", e.target.value)}
                    onBlur={handleTitleBlur}
                    onKeyDown={handleTitleKeyDown}
                    placeholder="Untitled form"
                    className="text-2xl font-bold"
                    style={{
                      fontSize: "24px",
                      fontWeight: "bold",
                      background: "transparent",
                      border: "none",
                      boxShadow: "none",
                      padding: "0",
                      borderBottom: "2px solid #1890ff",
                    }}
                    autoFocus
                  />
                ) : (
                  <h1
                    className="text-2xl font-bold text-gray-900 cursor-pointer hover:bg-gray-50 p-1 rounded"
                    onClick={handleTitleClick}
                    style={{
                      minHeight: "32px",
                      display: "flex",
                      alignItems: "center",
                    }}
                  >
                    {form.title || "Untitled form"}
                  </h1>
                )}
              </div>

              {/* Form Description */}
              <div>
                {editingDescription ? (
                  <TextArea
                    value={form.description}
                    onChange={(e) => updateForm("description", e.target.value)}
                    onBlur={handleDescriptionBlur}
                    onKeyDown={handleDescriptionKeyDown}
                    placeholder="Form description"
                    className="text-gray-600"
                    style={{
                      background: "transparent",
                      border: "none",
                      boxShadow: "none",
                      padding: "0",
                      borderBottom: "1px solid #1890ff",
                      resize: "none",
                    }}
                    autoSize={{ minRows: 1, maxRows: 3 }}
                    autoFocus
                  />
                ) : (
                  <p
                    className="text-gray-600 cursor-pointer hover:bg-gray-50 p-1 rounded"
                    onClick={handleDescriptionClick}
                    style={{
                      minHeight: "24px",
                      display: "flex",
                      alignItems: "center",
                    }}
                  >
                    {form.description || "Form description"}
                  </p>
                )}
              </div>

            </div>
          </div>

          <div className="flex gap-3">
            <Button
              icon={<EyeOutlined />}
              onClick={() => {
                setActiveTab("preview");
                onPreview?.(form);
              }}
              className="flex items-center"
            >
              Preview
            </Button>
            <Button
              type="primary"
              icon={<SaveOutlined />}
              loading={saving}
              onClick={saveForm}
              className="flex items-center"
            >
              Save Form
            </Button>
          </div>
        </div>
      </div>

      {/* Main Navigation Tabs */}
      <div className="bg-white border-b-2 border-gray-200 shadow-sm">
        <div className="max-w-6xl mx-auto">
          <Tabs
            activeKey={activeTab}
            onChange={(key) => {
              setActiveTab(key);
              if (key === "preview") {
                onPreview?.(form);
              }
            }}
            className="px-8"
            size="large"
            tabBarStyle={{
              marginBottom: 0,
              fontSize: '16px',
              fontWeight: '500'
            }}
            tabBarExtraContent={
              activeTab === "builder" ? (
                <Button
                  type="primary"
                  icon={<PlusOutlined />}
                  onClick={addQuestionGroup}
                  className="h-9"
                >
                  Add Section
                </Button>
              ) : null
            }
          >
            <TabPane 
              tab={<span className="px-2 py-1">📝 Form Builder</span>} 
              key="builder" 
            />
            <TabPane 
              tab={<span className="px-2 py-1">👁️ Preview</span>} 
              key="preview" 
            />
          </Tabs>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        {activeTab === "builder" ? (
          <div className="flex h-full">
            {/* Sidebar */}
            <div className="w-80 bg-white border-r border-gray-200 overflow-y-auto">
              <div className="p-6">
                <FieldPalette />
              </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 overflow-y-auto bg-gray-50">
              <div className="p-8">
                <DndContext
                  collisionDetection={closestCenter}
                  onDragStart={handleDragStart}
                  onDragEnd={handleDragEnd}
                >
                  <div className="max-w-4xl mx-auto">
                    <SortableContext
                      items={
                        form.question_groups?.map(
                          (group, index) => group.id || `group-${index}`
                        ) || []
                      }
                      strategy={verticalListSortingStrategy}
                    >
                      <div className="space-y-6">
                        {form.question_groups?.map((group, index) => (
                          <motion.div
                            key={group.id || index}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.2 }}
                          >
                            <QuestionGroupBuilder
                              questionGroup={group}
                              index={index}
                              onChange={(updatedGroup) =>
                                updateQuestionGroup(index, updatedGroup)
                              }
                              onDelete={() => deleteQuestionGroup(index)}
                              onAddNestedGroup={addNestedQuestionGroup}
                            />
                          </motion.div>
                        ))}
                      </div>
                    </SortableContext>

                    {(!form.question_groups || form.question_groups.length === 0) && (
                      <div className="bg-white rounded-xl border-2 border-dashed border-gray-300 p-16 text-center shadow-sm">
                        <div className="max-w-sm mx-auto">
                          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <PlusOutlined className="text-2xl text-gray-400" />
                          </div>
                          <h3 className="text-lg font-semibold text-gray-900 mb-2">
                            Start building your form
                          </h3>
                          <p className="text-gray-600 mb-6">
                            Add sections to organize your questions and collect the information you need.
                          </p>
                          <Button
                            type="primary"
                            size="large"
                            icon={<PlusOutlined />}
                            onClick={addQuestionGroup}
                            className="h-12 px-8 rounded-lg"
                          >
                            Add Your First Section
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>

                  <DragOverlay>
                    {draggedItem ? (
                      <Card className="shadow-xl opacity-90 border-blue-300 rounded-lg">
                        <div className="text-blue-600 font-medium">
                          Moving section...
                        </div>
                      </Card>
                    ) : null}
                  </DragOverlay>
                </DndContext>

                {/* Floating Add Button */}
                {form.question_groups && form.question_groups.length > 0 && (
                  <div className="fixed bottom-8 right-8">
                    <Button
                      type="primary"
                      shape="circle"
                      size="large"
                      icon={<PlusOutlined />}
                      onClick={addQuestionGroup}
                      className="h-14 w-14 shadow-lg hover:shadow-xl transition-shadow duration-200"
                      style={{ 
                        fontSize: '18px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="h-full overflow-y-auto bg-white">
            <div className="p-8">
              <div className="max-w-4xl mx-auto px-8">
                <FormPreview form={form} />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FormBuilder;
