import React, { useState, useEffect } from "react";
import { Button, message, Spin, Tabs, Card, Input, Form } from "antd";
import { PlusOutlined, SaveOutlined } from "@ant-design/icons";
import {
  DndContext,
  type DragEndEvent,
  DragOverlay,
  type DragStartEvent,
  closestCenter,
  pointerWithin,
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
import SidebarToolbar from "./SidebarToolbar";
import { useAuth } from "../../contexts/AuthContext";
import { useAppSettings } from "../../contexts/useAppSettings";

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
  const { resolvedTheme, themeConfig } = useAppSettings();

  // Get font sizes from themeConfig following app pattern
  const baseFontSize = themeConfig?.token?.fontSize || 16;
  const largeFontSize = (themeConfig?.token?.fontSizeLG || 18) + 2;
  const xlFontSize = (themeConfig?.token?.fontSizeXL || 20) + 2;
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
  const [selectedSectionIndex, setSelectedSectionIndex] = useState<
    number | null
  >(null);
  const [selectedSubsectionIndex, setSelectedSubsectionIndex] = useState<
    number | null
  >(null);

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

    const activeId = String(active.id);
    const overId = String(over.id);

    // Handle field drops from FieldPalette
    if (activeId.startsWith("field-")) {
      handleFieldDrop(activeId, overId);
      setDraggedItem(null);
      return;
    }

    // Handle section reordering
    if (activeId.startsWith("group-") && overId.startsWith("group-")) {
      const activeIndex =
        form.question_groups?.findIndex(
          (group, index) => (group.id || `group-${index}`) === activeId
        ) ?? -1;
      const overIndex =
        form.question_groups?.findIndex(
          (group, index) => (group.id || `group-${index}`) === overId
        ) ?? -1;

      if (activeIndex !== -1 && overIndex !== -1 && activeIndex !== overIndex) {
        const reorderedGroups = arrayMove(
          form.question_groups || [],
          activeIndex,
          overIndex
        );
        setForm((prev) => ({
          ...prev,
          question_groups: reorderedGroups.map((group, idx) => ({
            ...group,
            sort_order: idx + 1,
          })),
        }));
      }
      setDraggedItem(null);
      return;
    }

    // Handle question reordering within or between sections
    if (activeId.startsWith("question-")) {
      handleQuestionMove(activeId, overId);
      setDraggedItem(null);
      return;
    }

    // Handle subsection reordering
    if (
      activeId.startsWith("subsection-") &&
      overId.startsWith("subsection-")
    ) {
      handleSubsectionMove(activeId, overId);
      setDraggedItem(null);
      return;
    }

    setDraggedItem(null);
  };

  const handleFieldDrop = (fieldId: string, targetId: string) => {
    try {
      const fieldType = fieldId.replace("field-", "");

      const newQuestion = {
        question_text: `New ${
          fieldType.charAt(0).toUpperCase() + fieldType.slice(1)
        } Question`,
        description: "",
        answer_type: fieldType as
          | "text"
          | "textarea"
          | "number"
          | "select_one"
          | "radio"
          | "select_multiple",
        is_required: false,
        sort_order: 1,
        options: ["select_one", "radio", "select_multiple"].includes(fieldType)
          ? [
              { option_text: "Option 1", value: "option1", sort_order: 1 },
              { option_text: "Option 2", value: "option2", sort_order: 2 },
            ]
          : [],
      };

      // Find target section
      const targetGroupIndex =
        form.question_groups?.findIndex(
          (group, index) => (group.id || `group-${index}`) === targetId
        ) ?? -1;

      if (targetGroupIndex !== -1) {
        const targetGroup = form.question_groups![targetGroupIndex];
        newQuestion.sort_order = (targetGroup.questions?.length || 0) + 1;

        updateQuestionGroup(targetGroupIndex, {
          ...targetGroup,
          questions: [...(targetGroup.questions || []), newQuestion],
        });
      }
    } catch (error) {
      console.error("Error handling field drop:", error);
    }
  };

  const handleQuestionMove = (activeId: string, overId: string) => {
    // Parse question IDs: format is "question-{groupId}-{questionId}"
    const parseQuestionId = (id: string) => {
      const parts = id.split("-");
      if (parts.length >= 3) {
        const groupId = parts[1];
        const questionId = parts[2];
        return { groupId, questionId };
      }
      return null;
    };

    const activeInfo = parseQuestionId(activeId);
    const overInfo = parseQuestionId(overId);

    if (!activeInfo || !overInfo) return;

    // Find source and target groups
    const sourceGroupIndex =
      form.question_groups?.findIndex(
        (group, index) => (group.id || `group-${index}`) === activeInfo.groupId
      ) ?? -1;
    const targetGroupIndex =
      form.question_groups?.findIndex(
        (group, index) => (group.id || `group-${index}`) === overInfo.groupId
      ) ?? -1;

    if (sourceGroupIndex === -1 || targetGroupIndex === -1) return;

    const sourceGroup = form.question_groups![sourceGroupIndex];
    const targetGroup = form.question_groups![targetGroupIndex];

    // Find question indices
    const sourceQuestionIndex =
      sourceGroup.questions?.findIndex(
        (q, i) => (q.id || i) === parseInt(activeInfo.questionId)
      ) ?? -1;
    const targetQuestionIndex =
      targetGroup.questions?.findIndex(
        (q, i) => (q.id || i) === parseInt(overInfo.questionId)
      ) ?? -1;

    if (sourceQuestionIndex === -1) return;

    const questionToMove = sourceGroup.questions![sourceQuestionIndex];

    if (sourceGroupIndex === targetGroupIndex) {
      // Moving within same group
      if (targetQuestionIndex !== -1) {
        const newQuestions = [...sourceGroup.questions!];
        newQuestions.splice(sourceQuestionIndex, 1);
        newQuestions.splice(targetQuestionIndex, 0, questionToMove);

        updateQuestionGroup(sourceGroupIndex, {
          ...sourceGroup,
          questions: newQuestions,
        });
      }
    } else {
      // Moving between groups
      const newSourceQuestions = sourceGroup.questions!.filter(
        (_, i) => i !== sourceQuestionIndex
      );
      const newTargetQuestions = [...(targetGroup.questions || [])];

      if (targetQuestionIndex !== -1) {
        newTargetQuestions.splice(targetQuestionIndex, 0, questionToMove);
      } else {
        newTargetQuestions.push(questionToMove);
      }

      setForm((prev) => ({
        ...prev,
        question_groups:
          prev.question_groups?.map((group, index) => {
            if (index === sourceGroupIndex) {
              return { ...group, questions: newSourceQuestions };
            }
            if (index === targetGroupIndex) {
              return { ...group, questions: newTargetQuestions };
            }
            return group;
          }) || [],
      }));
    }
  };

  const handleSubsectionMove = (activeId: string, overId: string) => {
    // Parse subsection IDs: format is "subsection-{parentIndex}-{childIndex}"
    const parseSubsectionId = (id: string) => {
      const parts = id.split("-");
      if (parts.length >= 3) {
        return {
          parentIndex: parseInt(parts[1]),
          childIndex: parseInt(parts[2]),
        };
      }
      return null;
    };

    const activeInfo = parseSubsectionId(activeId);
    const overInfo = parseSubsectionId(overId);

    if (
      !activeInfo ||
      !overInfo ||
      activeInfo.parentIndex !== overInfo.parentIndex
    ) {
      return; // Only allow reordering within same parent
    }

    const parentGroup = form.question_groups?.[activeInfo.parentIndex];
    if (!parentGroup?.children) return;

    const newChildren = arrayMove(
      parentGroup.children,
      activeInfo.childIndex,
      overInfo.childIndex
    );

    updateQuestionGroup(activeInfo.parentIndex, {
      ...parentGroup,
      children: newChildren.map((child, idx) => ({
        ...child,
        sort_order: idx + 1,
      })),
    });
  };

  // Add question to the selected section/subsection or last section if none selected
  const addQuestionToSelectedSection = () => {
    if (!form.question_groups || form.question_groups.length === 0) {
      // Create a new section first
      addQuestionGroup();
      setSelectedSectionIndex(0);
      setSelectedSubsectionIndex(null);
      // Add question after a short delay to ensure section is created
      setTimeout(() => {
        const newQuestion = {
          question_text: "New Question",
          description: "",
          answer_type: "text" as const,
          is_required: false,
          sort_order: 1,
          options: [],
        };

        setForm((prev) => ({
          ...prev,
          question_groups:
            prev.question_groups?.map((group, index) =>
              index === 0
                ? {
                    ...group,
                    questions: [...(group.questions || []), newQuestion],
                  }
                : group
            ) || [],
        }));
      }, 100);
    } else {
      // Use selected section or default to last section
      const targetSectionIndex =
        selectedSectionIndex !== null
          ? selectedSectionIndex
          : form.question_groups.length - 1;
      const newQuestion = {
        question_text: "New Question",
        description: "",
        answer_type: "text" as const,
        is_required: false,
        sort_order: 1,
        options: [],
      };

      // Check if a subsection is selected
      if (
        selectedSubsectionIndex !== null &&
        form.question_groups[targetSectionIndex]?.children?.[
          selectedSubsectionIndex
        ]
      ) {
        // Add to selected subsection
        const targetSubsection =
          form.question_groups[targetSectionIndex].children![
            selectedSubsectionIndex
          ];
        newQuestion.sort_order = (targetSubsection.questions?.length || 0) + 1;

        setForm((prev) => ({
          ...prev,
          question_groups:
            prev.question_groups?.map((group, index) =>
              index === targetSectionIndex
                ? {
                    ...group,
                    children: group.children?.map((child, childIndex) =>
                      childIndex === selectedSubsectionIndex
                        ? {
                            ...child,
                            questions: [
                              ...(child.questions || []),
                              newQuestion,
                            ],
                          }
                        : child
                    ),
                  }
                : group
            ) || [],
        }));
      } else {
        // Add to main section
        newQuestion.sort_order =
          (form.question_groups[targetSectionIndex]?.questions?.length || 0) +
          1;

        setForm((prev) => ({
          ...prev,
          question_groups:
            prev.question_groups?.map((group, index) =>
              index === targetSectionIndex
                ? {
                    ...group,
                    questions: [...(group.questions || []), newQuestion],
                  }
                : group
            ) || [],
        }));
      }
    }
  };

  // Add subsection to the selected section or last section if none selected
  const addSubsectionToSelectedSection = () => {
    if (!form.question_groups || form.question_groups.length === 0) {
      // Create a parent section first
      addQuestionGroup();
      setSelectedSectionIndex(0);
      setTimeout(() => {
        addSubsectionToSelectedSection(); // Retry after section is created
      }, 100);
    } else {
      // Use selected section or default to last section
      const targetSectionIndex =
        selectedSectionIndex !== null
          ? selectedSectionIndex
          : form.question_groups.length - 1;

      const newNestedGroup: QuestionGroup = {
        parent_id: form.question_groups[targetSectionIndex]?.id,
        title: "New Subsection",
        description: "",
        sort_order:
          (form.question_groups[targetSectionIndex]?.children?.length || 0) + 1,
        questions: [],
        children: [],
      };

      setForm((prev) => ({
        ...prev,
        question_groups:
          prev.question_groups?.map((group, index) => {
            if (index === targetSectionIndex) {
              return {
                ...group,
                children: [...(group.children || []), newNestedGroup],
              };
            }
            return group;
          }) || [],
      }));
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div
      className={`h-full ${
        resolvedTheme === "dark"
          ? "bg-gradient-to-br from-slate-900 via-gray-900 to-slate-800"
          : "bg-gradient-to-br from-slate-50 via-white to-blue-50"
      }`}
    >
      {/* Header */}
      <div
        className={`border-b px-6 py-6 backdrop-blur-sm ${
          resolvedTheme === "dark"
            ? "border-slate-700/50 bg-slate-800/80"
            : "border-slate-200/50 bg-white/80"
        }`}
      >
        <div className="flex justify-between items-start gap-6">
          <div className="flex-1 max-w-2xl">
            <div className="space-y-1">
              <div>
                <Form.Item name="title">
                  <Input
                    variant="filled"
                    value={form.title}
                    onChange={(e) => updateForm("title", e.target.value)}
                    //onBlur={handleTitleBlur}
                    onKeyDown={handleTitleKeyDown}
                    placeholder="Untitled form"
                    className="font-bold"
                    style={{
                      fontSize: `${xlFontSize + 4}px`,
                    }}
                    autoFocus
                  />
                </Form.Item>
              </div>
              <div>
                <Form.Item name="description">
                  <Input.TextArea
                    variant="filled"
                    value={form.description}
                    onChange={(e) => updateForm("description", e.target.value)}
                    //onBlur={handleDescriptionBlur}
                    onKeyDown={handleDescriptionKeyDown}
                    placeholder="Form description"
                    className="text-gray-600"
                    style={{
                      fontSize: `${largeFontSize}px`,
                    }}
                    autoSize={{ minRows: 1, maxRows: 3 }}
                    autoFocus
                  />
                </Form.Item>
              </div>
              {/* Form Title */}
              {/* <div>
                {editingTitle ? (
                  <Input
                    variant="underlined"
                    value={form.title}
                    onChange={(e) => updateForm("title", e.target.value)}
                    onBlur={handleTitleBlur}
                    onKeyDown={handleTitleKeyDown}
                    placeholder="Untitled form"
                    className="font-bold"
                    style={{
                      fontSize: `${xlFontSize + 4}px`,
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
                    className="font-bold cursor-pointer p-1 rounded"
                    onClick={handleTitleClick}
                    style={{
                      fontSize: `${xlFontSize + 4}px`,
                      minHeight: "32px",
                      display: "flex",
                      alignItems: "center",
                    }}
                  >
                    {form.title || "Untitled form"}
                  </h1>
                )}
              </div> */}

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
                      fontSize: `${largeFontSize}px`,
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
                    className="cursor-pointer p-1 rounded"
                    onClick={handleDescriptionClick}
                    style={{
                      fontSize: `${largeFontSize}px`,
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
      <div
        className={`shadow-lg backdrop-blur-sm mx-auto ${
          resolvedTheme === "dark"
            ? "bg-slate-800/70 border-b border-slate-700/30"
            : "bg-white/70 border-b border-slate-200/30"
        }`}
      >
        <Tabs
          centered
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
            fontSize: `${largeFontSize}px`,
            fontWeight: "500",
          }}
        >
          <TabPane
            tab={
              <span
                className="px-2 py-1"
                style={{ fontSize: `${largeFontSize}px` }}
              >
                Form Builder
              </span>
            }
            key="builder"
          />
          <TabPane
            tab={
              <span
                className="px-2 py-1"
                style={{ fontSize: `${largeFontSize}px` }}
              >
                Preview
              </span>
            }
            key="preview"
          />
        </Tabs>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        {activeTab === "builder" ? (
          <div className="flex h-full">
            {/* Main Content */}
            <div className="flex-1 overflow-y-auto">
              <div className="p-8">
                <DndContext
                  collisionDetection={(args) => {
                    const pointerCollisions = pointerWithin(args);
                    if (pointerCollisions.length > 0) {
                      return pointerCollisions;
                    }
                    return closestCenter(args);
                  }}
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
                          <QuestionGroupBuilder
                            key={group.id || index}
                            questionGroup={group}
                            index={index}
                            onChange={(updatedGroup) =>
                              updateQuestionGroup(index, updatedGroup)
                            }
                            onDelete={() => deleteQuestionGroup(index)}
                            onAddNestedGroup={undefined} // Sections handle their own nested groups internally
                            onSelect={(_, parentIndex, childIndex) => {
                              if (
                                childIndex !== undefined &&
                                parentIndex !== undefined
                              ) {
                                // Subsection selected
                                setSelectedSectionIndex(
                                  Math.floor(parentIndex)
                                );
                                setSelectedSubsectionIndex(
                                  Math.floor(childIndex)
                                );
                              } else {
                                // Main section selected
                                setSelectedSectionIndex(Math.floor(index));
                                setSelectedSubsectionIndex(null);
                              }
                            }}
                            isSelected={selectedSectionIndex === index}
                            selectedSubsectionIndex={selectedSubsectionIndex}
                          />
                        ))}
                      </div>
                    </SortableContext>

                    {(!form.question_groups ||
                      form.question_groups.length === 0) && (
                      <div className=" rounded-xl border-2 border-dashed border-gray-300 p-16 text-center shadow-sm">
                        <div className="max-w-sm mx-auto">
                          <div className="w-16 h-16  rounded-full flex items-center justify-center mx-auto mb-4">
                            <PlusOutlined className="text-2xl " />
                          </div>
                          <h3 className="text-lg font-semibold  mb-2">
                            Start building your form
                          </h3>
                          <p className="mb-6">
                            Add sections to organize your questions and collect
                            the information you need.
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
                        <div className="font-medium">Moving section...</div>
                      </Card>
                    ) : null}
                  </DragOverlay>
                </DndContext>

                {/* Floating Add Button */}
                {/* {form.question_groups && form.question_groups.length > 0 && (
                  <div className="fixed bottom-8 right-8">
                    <Tooltip title="Add Section">
                      <Button
                        type="primary"
                        shape="circle"
                        size="large"
                        icon={<PlusOutlined />}
                        onClick={addQuestionGroup}
                        className="h-14 w-14 shadow-lg hover:shadow-xl transition-shadow duration-200"
                        style={{
                          fontSize: `${largeFontSize}px`,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      />
                    </Tooltip>
                  </div>
                )} */}
              </div>
            </div>
          </div>
        ) : (
          <div className="h-full overflow-y-auto">
            <div className="p-8">
              <div className="max-w-4xl mx-auto px-8">
                <FormPreview form={form} />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Sidebar Toolbar - Always Visible */}
      {activeTab === "builder" && (
        <SidebarToolbar
          onAddQuestion={addQuestionToSelectedSection}
          onAddSubsection={addSubsectionToSelectedSection}
          onAddSection={addQuestionGroup}
          selectedSectionIndex={selectedSectionIndex}
          selectedSubsectionIndex={selectedSubsectionIndex}
        />
      )}
    </div>
  );
};

export default FormBuilder;
