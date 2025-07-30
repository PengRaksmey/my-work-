import React, { useState, useEffect } from 'react';
import {
  Layout,
  Button,
  Input,
  Card,
  Typography,
  Space,
  Divider,
  message,
  Tabs,
  Tooltip,
  Badge,
  FloatButton,
} from 'antd';
import {
  PlusOutlined,
  SaveOutlined,
  EyeOutlined,
  SettingOutlined,
  DragOutlined,
  DeleteOutlined,
  CopyOutlined,
  UndoOutlined,
  RedoOutlined,
} from '@ant-design/icons';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';

import { useAuth } from '../../contexts/AuthContext';
import { useAppSettings } from '../../contexts/useAppSettings';
import { 
  formServices, 
  questionGroupServices,
  questionServices,
  type FormData, 
  type QuestionGroup,
  type Question,
} from '../../api/formServices';

import QuestionGroupCard from './QuestionGroupCard';
import QuestionCard from './QuestionCard';
import FieldPalette from './FieldPalette';
import FormPreviewPane from './FormPreviewPane';

const { Header, Content, Sider } = Layout;
const { Title, Text } = Typography;
const { TextArea } = Input;

interface NewFormBuilderProps {
  formId?: number;
  onSave?: (form: FormData) => void;
  onClose?: () => void;
}

const NewFormBuilder: React.FC<NewFormBuilderProps> = ({ 
  formId, 
  onSave, 
  onClose 
}) => {
  const { auth } = useAuth();
  const { resolvedTheme } = useAppSettings();
  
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
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [selectedElement, setSelectedElement] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  
  // History for undo/redo
  const [history, setHistory] = useState<FormData[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  
  // Sensors for drag and drop
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Load form data
  useEffect(() => {
    if (formId) {
      loadForm();
    } else {
      // Initialize with empty form
      saveToHistory(form);
    }
  }, [formId]);

  const loadForm = async () => {
    if (!formId) return;
    
    setLoading(true);
    try {
      const response = await formServices.getFormStructure(formId);
      setForm(response.data.form);
      saveToHistory(response.data.form);
    } catch (error) {
      console.error('Failed to load form:', error);
      message.error('Failed to load form');
    } finally {
      setLoading(false);
    }
  };

  const saveToHistory = (formData: FormData) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(JSON.parse(JSON.stringify(formData)));
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  };

  const undo = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      setForm(JSON.parse(JSON.stringify(history[historyIndex - 1])));
    }
  };

  const redo = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
      setForm(JSON.parse(JSON.stringify(history[historyIndex + 1])));
    }
  };

  const updateForm = (updates: Partial<FormData>) => {
    const updatedForm = { ...form, ...updates };
    setForm(updatedForm);
    saveToHistory(updatedForm);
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
      message.success('Form saved successfully');
      onSave?.(savedForm.data.form);
    } catch (error) {
      console.error('Failed to save form:', error);
      message.error('Failed to save form');
    } finally {
      setSaving(false);
    }
  };

  const addQuestionGroup = () => {
    const newGroup: QuestionGroup = {
      title: `Section ${(form.question_groups?.length || 0) + 1}`,
      description: '',
      sort_order: (form.question_groups?.length || 0) + 1,
      questions: [],
      children: [],
    };
    
    updateForm({
      question_groups: [...(form.question_groups || []), newGroup],
    });
    
    setSelectedElement(`group-${form.question_groups?.length || 0}`);
  };

  const updateQuestionGroup = (index: number, updates: Partial<QuestionGroup>) => {
    const updatedGroups = form.question_groups?.map((group, i) =>
      i === index ? { ...group, ...updates } : group
    ) || [];
    
    updateForm({ question_groups: updatedGroups });
  };

  const deleteQuestionGroup = (index: number) => {
    const updatedGroups = form.question_groups?.filter((_, i) => i !== index) || [];
    updateForm({ question_groups: updatedGroups });
    
    if (selectedElement === `group-${index}`) {
      setSelectedElement(null);
    }
  };

  const duplicateQuestionGroup = (index: number) => {
    const groupToDuplicate = form.question_groups?.[index];
    if (!groupToDuplicate) return;
    
    const duplicatedGroup: QuestionGroup = {
      ...JSON.parse(JSON.stringify(groupToDuplicate)),
      title: `${groupToDuplicate.title} (Copy)`,
      sort_order: (form.question_groups?.length || 0) + 1,
    };
    
    updateForm({
      question_groups: [...(form.question_groups || []), duplicatedGroup],
    });
  };

  const handleDragStart = () => {
    setIsDragging(true);
  };

  const handleDragEnd = (event: any) => {
    const { active, over } = event;
    setIsDragging(false);

    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    if (activeId !== overId) {
      const activeIndex = form.question_groups?.findIndex((_, i) => `group-${i}` === activeId);
      const overIndex = form.question_groups?.findIndex((_, i) => `group-${i}` === overId);

      if (activeIndex !== undefined && overIndex !== undefined && activeIndex !== -1 && overIndex !== -1) {
        const reorderedGroups = arrayMove(form.question_groups || [], activeIndex, overIndex);
        updateForm({ question_groups: reorderedGroups });
      }
    }
  };

  const renderBuilderContent = () => (
    <div className="h-full flex">
      {/* Field Palette Sidebar */}
      <Sider
        width={280}
        collapsed={sidebarCollapsed}
        collapsedWidth={60}
        className="bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700"
        style={{ height: '100vh', position: 'sticky', top: 0 }}
      >
        <div className="p-4">
          <div className="flex items-center justify-between mb-4">
            {!sidebarCollapsed && (
              <Title level={5} className="m-0">Field Types</Title>
            )}
            <Button
              type="text"
              size="small"
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              icon={<DragOutlined />}
            />
          </div>
          
          {!sidebarCollapsed && <FieldPalette />}
        </div>
      </Sider>

      {/* Main Builder Area */}
      <div className="flex-1 flex flex-col min-h-0">
        {/* Form Header */}
        <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-6">
          <div className="max-w-4xl mx-auto">
            <Input
              value={form.title}
              onChange={(e) => updateForm({ title: e.target.value })}
              placeholder="Form Title"
              variant="borderless"
              className="text-3xl font-bold mb-2 p-0"
              style={{ fontSize: '2rem', fontWeight: 'bold' }}
            />
            <TextArea
              value={form.description}
              onChange={(e) => updateForm({ description: e.target.value })}
              placeholder="Form description"
              variant="borderless"
              autoSize={{ minRows: 1, maxRows: 3 }}
              className="text-gray-600 dark:text-gray-400"
            />
          </div>
        </div>

        {/* Question Groups */}
        <div className="flex-1 overflow-auto bg-gray-50 dark:bg-gray-900">
          <div className="max-w-4xl mx-auto p-6">
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={form.question_groups?.map((_, index) => `group-${index}`) || []}
                strategy={verticalListSortingStrategy}
              >
                <div className="space-y-6">
                  {form.question_groups?.map((group, index) => (
                    <QuestionGroupCard
                      key={`group-${index}`}
                      id={`group-${index}`}
                      group={group}
                      index={index}
                      isSelected={selectedElement === `group-${index}`}
                      onSelect={() => setSelectedElement(`group-${index}`)}
                      onChange={(updates) => updateQuestionGroup(index, updates)}
                      onDelete={() => deleteQuestionGroup(index)}
                      onDuplicate={() => duplicateQuestionGroup(index)}
                    />
                  ))}
                </div>
              </SortableContext>

              <DragOverlay>
                {isDragging && (
                  <Card className="opacity-50 shadow-lg">
                    <div className="flex items-center gap-3">
                      <DragOutlined />
                      <Text>Moving section...</Text>
                    </div>
                  </Card>
                )}
              </DragOverlay>
            </DndContext>

            {/* Empty State */}
            {(!form.question_groups || form.question_groups.length === 0) && (
              <Card className="text-center py-12 border-dashed">
                <div className="text-gray-400 mb-6">
                  <div className="text-6xl mb-4">📝</div>
                  <Title level={4} type="secondary">
                    Start Building Your Form
                  </Title>
                  <Text type="secondary">
                    Add sections to organize your questions and collect responses.
                  </Text>
                </div>
                <Button
                  type="primary"
                  size="large"
                  icon={<PlusOutlined />}
                  onClick={addQuestionGroup}
                >
                  Add First Section
                </Button>
              </Card>
            )}

            {/* Add Section Button */}
            {form.question_groups && form.question_groups.length > 0 && (
              <div className="text-center mt-8">
                <Button
                  type="dashed"
                  size="large"
                  icon={<PlusOutlined />}
                  onClick={addQuestionGroup}
                  className="h-12"
                >
                  Add Section
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <Layout className="h-screen">
      {/* Top Header */}
      <Header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Title level={4} className="m-0 text-gray-800 dark:text-white">
            Form Builder
          </Title>
          <Badge 
            count={form.question_groups?.length || 0} 
            showZero 
            color="#1890ff"
          >
            <Text type="secondary">Sections</Text>
          </Badge>
        </div>

        <div className="flex items-center gap-2">
          {/* Undo/Redo */}
          <Button.Group>
            <Tooltip title="Undo">
              <Button
                icon={<UndoOutlined />}
                disabled={historyIndex <= 0}
                onClick={undo}
              />
            </Tooltip>
            <Tooltip title="Redo">
              <Button
                icon={<RedoOutlined />}
                disabled={historyIndex >= history.length - 1}
                onClick={redo}
              />
            </Tooltip>
          </Button.Group>

          <Divider type="vertical" />

          {/* Actions */}
          <Button
            icon={<EyeOutlined />}
            onClick={() => setActiveTab('preview')}
            type={activeTab === 'preview' ? 'primary' : 'default'}
          >
            Preview
          </Button>
          
          <Button
            type="primary"
            icon={<SaveOutlined />}
            loading={saving}
            onClick={saveForm}
          >
            Save Form
          </Button>

          {onClose && (
            <Button onClick={onClose}>
              Close
            </Button>
          )}
        </div>
      </Header>

      {/* Main Content */}
      <Content className="flex-1 min-h-0">
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          className="h-full"
          items={[
            {
              key: 'builder',
              label: 'Builder',
              children: renderBuilderContent(),
            },
            {
              key: 'preview',
              label: 'Preview',
              children: (
                <div className="h-full overflow-auto bg-gray-50 dark:bg-gray-900">
                  <FormPreviewPane form={form} />
                </div>
              ),
            },
          ]}
        />
      </Content>

      {/* Floating Actions */}
      <FloatButton.Group
        trigger="hover"
        type="primary"
        style={{ right: 24 }}
        icon={<PlusOutlined />}
      >
        <FloatButton
          icon={<PlusOutlined />}
          tooltip="Add Section"
          onClick={addQuestionGroup}
        />
        <FloatButton
          icon={<SettingOutlined />}
          tooltip="Form Settings"
        />
      </FloatButton.Group>
    </Layout>
  );
};

export default NewFormBuilder;