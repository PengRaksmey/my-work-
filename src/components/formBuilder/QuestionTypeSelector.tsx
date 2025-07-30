import React from 'react';
import { Modal, Card, Typography, Row, Col, Button } from 'antd';

const { Title, Text } = Typography;

interface QuestionTypeOption {
  value: string;
  label: string;
  icon: string;
  description: string;
  category: string;
}

interface QuestionTypeSelectorProps {
  visible: boolean;
  onSelect: (type: string) => void;
  onCancel: () => void;
}

const QuestionTypeSelector: React.FC<QuestionTypeSelectorProps> = ({
  visible,
  onSelect,
  onCancel,
}) => {
  const questionTypes: QuestionTypeOption[] = [
    {
      value: 'text',
      label: 'Short Answer',
      icon: '📝',
      description: 'Single line text input for brief responses',
      category: 'Text',
    },
    {
      value: 'textarea',
      label: 'Paragraph',
      icon: '📄',
      description: 'Multi-line text input for detailed responses',
      category: 'Text',
    },
    {
      value: 'number',
      label: 'Number',
      icon: '🔢',
      description: 'Numeric input with validation',
      category: 'Text',
    },
    {
      value: 'radio',
      label: 'Multiple Choice',
      icon: '🔘',
      description: 'Single selection from predefined options',
      category: 'Choice',
    },
    {
      value: 'select_multiple',
      label: 'Checkboxes',
      icon: '☑️',
      description: 'Multiple selections from predefined options',
      category: 'Choice',
    },
    {
      value: 'select_one',
      label: 'Dropdown',
      icon: '📋',
      description: 'Single selection from dropdown menu',
      category: 'Choice',
    },
  ];

  const categories = ['Text', 'Choice'];

  return (
    <Modal
      title={
        <div className="flex items-center gap-2">
          <span className="text-xl">➕</span>
          <Title level={4} className="m-0">
            Add Question
          </Title>
        </div>
      }
      open={visible}
      onCancel={onCancel}
      footer={null}
      width={700}
      centered
      bodyStyle={{ padding: '24px' }}
    >
      <Text type="secondary" className="block mb-6">
        Choose the type of question you want to add to your form.
      </Text>

      {categories.map((category) => (
        <div key={category} className="mb-8">
          <Title level={5} className="mb-4 text-gray-700 dark:text-gray-300">
            {category} Questions
          </Title>
          
          <Row gutter={[16, 16]}>
            {questionTypes
              .filter((type) => type.category === category)
              .map((type) => (
                <Col span={12} key={type.value}>
                  <Card
                    hoverable
                    className="h-full transition-all duration-200 hover:shadow-lg hover:border-blue-400 cursor-pointer"
                    onClick={() => onSelect(type.value)}
                    bodyStyle={{ padding: '20px' }}
                  >
                    <div className="flex items-start gap-3">
                      <div className="text-2xl flex-shrink-0">
                        {type.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <Title level={5} className="m-0 mb-1">
                          {type.label}
                        </Title>
                        <Text type="secondary" className="text-sm">
                          {type.description}
                        </Text>
                      </div>
                    </div>
                  </Card>
                </Col>
              ))}
          </Row>
        </div>
      ))}

      <div className="flex justify-end pt-4 border-t border-gray-200 dark:border-gray-700">
        <Button onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </Modal>
  );
};

export default QuestionTypeSelector;