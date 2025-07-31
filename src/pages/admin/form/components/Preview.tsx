import { Card, Typography, Divider } from "antd";

const { Title, Text } = Typography;

interface PreviewProps {
  mainFormValues: {
    title?: string;
    description?: string;
  };
  designFormValues: {
    q?: string;
  };
}

const Preview: React.FC<PreviewProps> = ({
  mainFormValues,
  designFormValues,
}) => {
  return (
    <div className="space-y-4">
      <Card title="Form Preview" className="w-full">
        <div className="space-y-4">
          {/* Preview Main Form Data */}
          <div>
            <Title level={4}>{mainFormValues.title || "Untitled Form"}</Title>
            {mainFormValues.description && (
              <Text type="secondary">{mainFormValues.description}</Text>
            )}
          </div>

          <Divider />

          {/* Preview Design Form Data */}
          <div>
            <Title level={5}>Questions:</Title>
            {designFormValues.q ? (
              <div className="p-3 rounded border">
                <Text strong>Q1: </Text>
                <Text>{designFormValues.q}</Text>
              </div>
            ) : (
              <Text type="secondary" italic>
                No questions added yet
              </Text>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
};

export default Preview;
