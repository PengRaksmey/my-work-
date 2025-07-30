import React from 'react';
import { Card, Typography, Space, Tooltip, Badge } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { useDraggable } from '@dnd-kit/core';

const { Text, Title } = Typography;

interface FieldType {
  id: string;
  type: string;
  label: string;
  icon: string;
  description: string;
  category: string;
  popular?: boolean;
}

interface DraggableFieldProps {
  field: FieldType;
}

const DraggableField: React.FC<DraggableFieldProps> = ({ field }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `field-${field.type}`,
    data: field,
  });

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
    opacity: isDragging ? 0.5 : 1,
  } : undefined;

  return (
    <div ref={setNodeRef} style={style} {...listeners} {...attributes}>
      <Tooltip title={field.description} placement="right">
        <Card
          hoverable
          className={`cursor-move transition-all duration-200 hover:shadow-md hover:border-blue-400 ${
            isDragging ? 'shadow-lg scale-105' : ''
          }`}
          size="small"
          bodyStyle={{ padding: '12px' }}
        >
          <div className="flex items-center gap-3">
            <div className="text-lg flex-shrink-0">
              {field.icon}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <Text strong className="text-sm truncate">
                  {field.label}
                </Text>
                {field.popular && (
                  <Badge
                    count="★"
                    style={{ backgroundColor: '#faad14', color: '#fff' }}
                    size="small"
                  />
                )}
              </div>
              <Text type="secondary" className="text-xs block truncate">
                {field.description}
              </Text>
            </div>
            <PlusOutlined className="text-gray-400 text-xs" />
          </div>
        </Card>
      </Tooltip>
    </div>
  );
};

const FieldPalette: React.FC = () => {
  const fieldTypes: FieldType[] = [
    {
      id: 'text',
      type: 'text',
      label: 'Short Answer',
      icon: '📝',
      description: 'Single line text input',
      category: 'Basic',
      popular: true,
    },
    {
      id: 'textarea',
      type: 'textarea',
      label: 'Paragraph',
      icon: '📄',
      description: 'Multi-line text input',
      category: 'Basic',
      popular: true,
    },
    {
      id: 'number',
      type: 'number',
      label: 'Number',
      icon: '🔢',
      description: 'Numeric input',
      category: 'Basic',
    },
    {
      id: 'radio',
      type: 'radio',
      label: 'Multiple Choice',
      icon: '🔘',
      description: 'Single selection',
      category: 'Choice',
      popular: true,
    },
    {
      id: 'select_multiple',
      type: 'select_multiple',
      label: 'Checkboxes',
      icon: '☑️',
      description: 'Multiple selections',
      category: 'Choice',
    },
    {
      id: 'select_one',
      type: 'select_one',
      label: 'Dropdown',
      icon: '📋',
      description: 'Dropdown selection',
      category: 'Choice',
    },
  ];

  const categories = ['Basic', 'Choice'];
  const popularFields = fieldTypes.filter(field => field.popular);

  return (
    <div className="space-y-6">
      {/* Popular Fields */}
      {popularFields.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <span className="text-lg">⭐</span>
            <Title level={5} className="m-0 text-gray-700 dark:text-gray-300">
              Popular
            </Title>
          </div>
          <Space direction="vertical" className="w-full" size="small">
            {popularFields.map((field) => (
              <DraggableField key={field.id} field={field} />
            ))}
          </Space>
        </div>
      )}

      {/* All Categories */}
      {categories.map((category) => {
        const categoryFields = fieldTypes.filter(field => field.category === category);
        
        return (
          <div key={category}>
            <Title level={5} className="mb-3 text-gray-700 dark:text-gray-300">
              {category}
            </Title>
            <Space direction="vertical" className="w-full" size="small">
              {categoryFields.map((field) => (
                <DraggableField key={field.id} field={field} />
              ))}
            </Space>
          </div>
        );
      })}

      {/* Drag Instructions */}
      <div className="mt-8 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-700">
        <Text type="secondary" className="text-xs block text-center">
          💡 Drag and drop field types into your form sections to add questions
        </Text>
      </div>
    </div>
  );
};

export default FieldPalette;