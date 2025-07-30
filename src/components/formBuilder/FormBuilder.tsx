import React, { useState, useEffect, useCallback } from 'react';
import { Button, message, Spin, Tabs, Input, Form, Divider } from 'antd';
import { SaveOutlined, EyeOutlined } from '@ant-design/icons';
import {
  DndContext,
  type DragEndEvent,
  type DragStartEvent,
  DragOverlay,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable';

import { formServices } from '../../api/formServices';
import type { FormData, QuestionGroup } from '../../api/formServices';
import { useAuth } from '../../contexts/AuthContext';

import QuestionGroupBuilder from './QuestionGroupBuilder';
import FormPreview from './FormPreview';

interface FormBuilderProps {
  formId?: number;
  onSave?: (form: FormData) => void;
}

const FormBuilder: React.FC<FormBuilderProps> = ({ formId, onSave }) => {
  const { auth } = useAuth();
  
  // Form state
  const [form, setForm] = useState<FormData>({
    title: 'Untitled Form',
    description: '',
    create_by: auth.id || 1,
    question_groups: [],
  });
  
  // UI state
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('builder');
  
  // Drag state
  const [draggedItem, setDraggedItem] = useState<{ id: string; data?: unknown } | null>(null);
  
  // Selection state
  const [selectedGroupIndex, setSelectedGroupIndex] = useState<number | null>(null);
  
  // Sensors for drag and drop
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  // Load existing form
  const loadForm = useCallback(async () => {
    if (!formId) return;
    
    setLoading(true);
    try {
      const response = await formServices.getFormStructure(formId);
      setForm(response.data.form);
    } catch (error) {
      console.error('Failed to load form:', error);
      message.error('Failed to load form');
    } finally {
      setLoading(false);
    }
  }, [formId]);

  useEffect(() => {
    if (formId) {
      loadForm();
    }
  }, [formId, loadForm]);

  // Save form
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
      message.success('Form saved successfully');
      onSave?.(savedForm.data.form);
    } catch (error) {
      console.error('Failed to save form:', error);
      message.error('Failed to save form');
    } finally {
      setSaving(false);
    }
  };

  // Form updates
  const updateForm = (updates: Partial<FormData>) => {
    setForm(prev => ({ ...prev, ...updates }));
  };

  // Group management
  const addGroup = () => {
    const newGroup: QuestionGroup = {
      title: 'New Section',
      description: '',
      sort_order: (form.question_groups?.length || 0) + 1,
      questions: [],
      children: [],
    };
    
    updateForm({
      question_groups: [...(form.question_groups || []), newGroup],
    });
    
    setSelectedGroupIndex((form.question_groups?.length || 0));
  };

  const updateGroup = (index: number, updates: Partial<QuestionGroup>) => {
    const updatedGroups = form.question_groups?.map((group, i) =>
      i === index ? { ...group, ...updates } : group
    ) || [];
    
    updateForm({ question_groups: updatedGroups });
  };

  const deleteGroup = (index: number) => {
    const updatedGroups = form.question_groups?.filter((_, i) => i !== index) || [];
    updateForm({ question_groups: updatedGroups });
    
    if (selectedGroupIndex === index) {
      setSelectedGroupIndex(null);
    }
  };

  // Drag and drop handlers
  const handleDragStart = (event: DragStartEvent) => {
    setDraggedItem({ id: event.active.id.toString(), data: event.active.data });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setDraggedItem(null);
    
    if (!over) return;

    const activeId = active.id.toString();
    const overId = over.id.toString();

    // Handle field drops from palette
    if (activeId.startsWith('field-')) {
      handleFieldDrop(activeId, overId);
      return;
    }

    // Handle group reordering
    if (activeId.startsWith('group-') && overId.startsWith('group-')) {
      const activeIndex = parseInt(activeId.replace('group-', ''));
      const overIndex = parseInt(overId.replace('group-', ''));
      
      if (!isNaN(activeIndex) && !isNaN(overIndex) && activeIndex !== overIndex) {
        const reorderedGroups = arrayMove(form.question_groups || [], activeIndex, overIndex);
        updateForm({ question_groups: reorderedGroups });
      }
      return;
    }

    // Handle question reordering
    if (activeId.startsWith('question-') && overId.startsWith('question-')) {
      handleQuestionMove(activeId, overId);
      return;
    }
  };

  const handleFieldDrop = (fieldId: string, targetId: string) => {
    const fieldType = fieldId.replace('field-', '');
    
    // Find target group
    let targetGroupIndex = -1;
    if (targetId.startsWith('group-')) {
      targetGroupIndex = parseInt(targetId.replace('group-', ''));
    }
    
    if (targetGroupIndex >= 0 && targetGroupIndex < (form.question_groups?.length || 0)) {
      const targetGroup = form.question_groups![targetGroupIndex];
      
      const newQuestion = {
        question_text: `New ${fieldType.charAt(0).toUpperCase() + fieldType.slice(1)} Question`,
        description: '',
        answer_type: fieldType as 'text' | 'textarea' | 'number' | 'select_one' | 'radio' | 'select_multiple',
        is_required: false,
        sort_order: (targetGroup.questions?.length || 0) + 1,
        options: ['select_one', 'radio', 'select_multiple'].includes(fieldType)
          ? [
              { option_text: 'Option 1', value: 'option1', sort_order: 1 },
              { option_text: 'Option 2', value: 'option2', sort_order: 2 },
            ]
          : [],
      };
      
      updateGroup(targetGroupIndex, {
        questions: [...(targetGroup.questions || []), newQuestion],
      });
    }
  };

  const handleQuestionMove = (activeId: string, overId: string) => {
    // Parse IDs: question-{groupIndex}-{questionIndex}
    const parseQuestionId = (id: string) => {
      const parts = id.split('-');
      if (parts.length >= 3) {
        return {
          groupIndex: parseInt(parts[1]),
          questionIndex: parseInt(parts[2]),
        };
      }
      return null;
    };

    const activeInfo = parseQuestionId(activeId);
    const overInfo = parseQuestionId(overId);
    
    if (!activeInfo || !overInfo) return;

    const sourceGroup = form.question_groups?.[activeInfo.groupIndex];
    const targetGroup = form.question_groups?.[overInfo.groupIndex];
    
    if (!sourceGroup?.questions || activeInfo.questionIndex >= sourceGroup.questions.length) return;

    const questionToMove = sourceGroup.questions[activeInfo.questionIndex];

    if (activeInfo.groupIndex === overInfo.groupIndex) {
      // Move within same group
      if (activeInfo.questionIndex !== overInfo.questionIndex) {
        const newQuestions = arrayMove(
          sourceGroup.questions,
          activeInfo.questionIndex,
          overInfo.questionIndex
        );
        updateGroup(activeInfo.groupIndex, { questions: newQuestions });
      }
    } else {
      // Move between groups
      if (targetGroup) {
        const newSourceQuestions = sourceGroup.questions.filter(
          (_, i) => i !== activeInfo.questionIndex
        );
        const newTargetQuestions = [...(targetGroup.questions || [])];
        newTargetQuestions.splice(overInfo.questionIndex, 0, questionToMove);

        // Update both groups
        const updatedGroups = form.question_groups?.map((group, index) => {
          if (index === activeInfo.groupIndex) {
            return { ...group, questions: newSourceQuestions };
          }
          if (index === overInfo.groupIndex) {
            return { ...group, questions: newTargetQuestions };
          }
          return group;
        }) || [];

        updateForm({ question_groups: updatedGroups });
      }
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
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-6">
        <div className="flex justify-between items-start gap-6">
          <div className="flex-1 max-w-2xl">
            <Form.Item className="mb-2">
              <Input
                value={form.title}
                onChange={(e) => updateForm({ title: e.target.value })}
                placeholder="Form Title"
                className="text-2xl font-bold border-0 px-0 shadow-none"
                style={{ fontSize: '28px', fontWeight: 'bold' }}
              />
            </Form.Item>
            <Form.Item className="mb-0">
              <Input.TextArea
                value={form.description}
                onChange={(e) => updateForm({ description: e.target.value })}
                placeholder="Form description"
                className="border-0 px-0 shadow-none resize-none"
                autoSize={{ minRows: 1, maxRows: 3 }}
              />
            </Form.Item>
          </div>
          
          <div className="flex gap-3">
            <Button
              icon={<EyeOutlined />}
              onClick={() => setActiveTab('preview')}
            >
              Preview
            </Button>
            <Button
              type="primary"
              icon={<SaveOutlined />}
              loading={saving}
              onClick={saveForm}
            >
              Save
            </Button>
          </div>
        </div>
      </div>

      <Divider className="m-0" />

      {/* Tabs */}
      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        className="flex-1"
        items={[
          {
            key: 'builder',
            label: 'Form Builder',
            children: (
              <div className="h-full flex">
                {/* Main Builder */}
                <div className="flex-1 overflow-auto">
                  <DndContext
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragStart={handleDragStart}
                    onDragEnd={handleDragEnd}
                  >
                    <div className="p-6 max-w-4xl mx-auto">
                      <SortableContext
                        items={form.question_groups?.map((_, index) => `group-${index}`) || []}
                        strategy={verticalListSortingStrategy}
                      >
                        <div className="space-y-6">
                          {form.question_groups?.map((group, index) => (
                            <QuestionGroupBuilder
                              key={`group-${index}`}
                              questionGroup={group}
                              index={index}
                              isSelected={selectedGroupIndex === index}
                              onChange={(updates: Partial<QuestionGroup>) => updateGroup(index, updates)}
                              onDelete={() => deleteGroup(index)}
                              onSelect={() => {
                                setSelectedGroupIndex(index);
                              }}
                            />
                          ))}
                        </div>
                      </SortableContext>
                      
                      {/* Empty state */}
                      {(!form.question_groups || form.question_groups.length === 0) && (
                        <div className="text-center py-16">
                          <div className="text-gray-400 mb-4">
                            <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center">
                              <span className="text-2xl">📝</span>
                            </div>
                            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                              Start building your form
                            </h3>
                            <p className="text-gray-500 mb-6">
                              Add sections to organize your questions and collect information.
                            </p>
                            <Button type="primary" size="large" onClick={addGroup}>
                              Add First Section
                            </Button>
                          </div>
                        </div>
                      )}
                      
                      {/* Add Section Button */}
                      {form.question_groups && form.question_groups.length > 0 && (
                        <div className="text-center mt-8">
                          <Button type="dashed" size="large" onClick={addGroup}>
                            Add Section
                          </Button>
                        </div>
                      )}
                    </div>
                    
                    {/* Drag Overlay */}
                    <DragOverlay>
                      {draggedItem && (
                        <div className="bg-white dark:bg-gray-800 shadow-lg border border-gray-200 dark:border-gray-700 rounded-lg p-4 opacity-90">
                          <div className="text-sm font-medium">Moving item...</div>
                        </div>
                      )}
                    </DragOverlay>
                  </DndContext>
                </div>
              </div>
            ),
          },
          {
            key: 'preview',
            label: 'Preview',
            children: (
              <div className="h-full overflow-auto bg-gray-50 dark:bg-gray-900">
                <div className="p-6 max-w-4xl mx-auto">
                  <FormPreview form={form} />
                </div>
              </div>
            ),
          },
        ]}
      />
    </div>
  );
};

export default FormBuilder;