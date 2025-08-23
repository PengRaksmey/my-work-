import { useParams, useNavigate } from "react-router-dom";
import { Button, Typography } from "antd";
import { ArrowLeftOutlined } from "@ant-design/icons";
import FormBuilder from "@/components/surveys/FormBuilder";

const { Title } = Typography;

const SurveyCreatePage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  return (
    <div>
      {/* Page Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          marginBottom: 24,
          padding: "0 24px",
          background: "#fff",
          borderRadius: "8px",
          boxShadow: "0 1px 2px rgba(0,0,0,0.03)",
        }}
      >
        <Button
          type="text"
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate("/admin/surveys")}
          style={{ marginRight: 16 }}
        >
          Back to Surveys
        </Button>
        <Title level={3} style={{ margin: 0, flex: 1 }}>
          {isEditing ? `Edit Survey #${id}` : "Create New Survey"}
        </Title>
      </div>

      {/* FormBuilder Component */}
      <FormBuilder surveyId={isEditing ? parseInt(id!) : undefined} />
    </div>
  );
};

export default SurveyCreatePage;
