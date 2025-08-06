import React, { useEffect, useState } from "react";
import {
  Form,
  InputNumber,
  Button,
  Card,
  Row,
  Col,
  message,
  Typography,
} from "antd";
import { GraduationCap } from "lucide-react";
import { storeStudent } from "../../../../api/studentService";

const { Title } = Typography;

const grades = [
  { grade_id: 1, label: "មត្តេយ្យកម្រិតទាប" },
  { grade_id: 2, label: "មត្តេយ្យកម្រិតមធ្យម" },
  { grade_id: 3, label: "មត្តេយ្យកម្រិតខ្ពស់" },
  { grade_id: 4, label: "ថ្នាក់ទី 1" },
  { grade_id: 5, label: "ថ្នាក់ទី 2" },
  { grade_id: 6, label: "ថ្នាក់ទី 3" },
  { grade_id: 7, label: "ថ្នាក់ទី 4" },
  { grade_id: 8, label: "ថ្នាក់ទី 5" },
  { grade_id: 9, label: "ថ្នាក់ទី 6" },
];

const InsertStudentPage: React.FC = () => {
  const [form] = Form.useForm();
  const [hasPreschool, setHasPreschool] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const initialValues: any = {};
    grades.forEach(({ grade_id }) => {
      initialValues[`total_classes_${grade_id}`] = 0;
      initialValues[`total_students_${grade_id}`] = 0;
      initialValues[`total_girls_${grade_id}`] = 0;
    });
    form.setFieldsValue(initialValues);
  }, [form]);

  const validateGirls = (_: any, value: number, gradeId: number) => {
    const totalStudents = form.getFieldValue(`total_students_${gradeId}`) || 0;
    if (value > totalStudents) {
      return Promise.reject(
        new Error("ចំនួនសិស្សស្រីមិនអាចលើសចំនួនសិស្សសរុបបានទេ")
      );
    }
    return Promise.resolve();
  };

 const onFinish = async (values: any) => {
    const payload = grades
      .map((grade) => ({
        grade_id: grade.grade_id,
        total_classes: values[`total_classes_${grade.grade_id}`] ?? 0,
        total_students: values[`total_students_${grade.grade_id}`] ?? 0,
        total_girls: values[`total_girls_${grade.grade_id}`] ?? 0,
      }))
      .filter(
        (g) =>
          g.grade_id <= 3 ||
          g.total_classes > 0 ||
          g.total_students > 0 ||
          g.total_girls > 0
      );

    if (payload.length === 0) {
      message.error("សូមបញ្ចូលទិន្នន័យយ៉ាងហោចណាស់មួយ");
      return;
    }

    setIsSubmitting(true);
    try {
      await storeStudent(payload);
      message.success("បញ្ចូលទិន្នន័យបានជោគជ័យ");
      form.resetFields();
    } catch (error: any) {
      console.error(error);
      message.error(error?.message || "Unknown error");
      console.log(payload)
    } finally {
      setIsSubmitting(false);
    }
  };

  const togglePreschool = () => {
    setHasPreschool((prev) => !prev);
  };

  return (
    <div style={{ padding: "0 12px" }}>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          marginBottom: 24,
          padding: "12px 20px",
          borderRadius: 8,
          boxShadow: "0 2px 6px rgba(0, 0, 0, 0.05)",
          border: "2px solid #007bff",
        }}
      >
        <div className="flex items-center gap-2">
          <GraduationCap size={28} strokeWidth={1.8} />
          <Title level={3} style={{ margin: 0}}>
            បញ្ចូលព័ត៌មានសិស្ស
          </Title>
        </div>

        <Button onClick={togglePreschool} style={{ alignSelf: "flex-start",color: "#fff", backgroundColor: "#007bff", marginTop: 8 }}>
          {hasPreschool ? "លាក់ថ្នាក់មត្តេយ្យ" : "បង្ហាញថ្នាក់មត្តេយ្យ"}
        </Button>
      </div>

      <Form form={form} layout="vertical" onFinish={onFinish}>
        <Row gutter={[16, 16]}>
          {grades
            .filter((g) => hasPreschool || g.grade_id > 3)
            .map(({ grade_id, label }) => (
              <Col key={grade_id} xs={24} sm={24} md={12} lg={8}>
                <Card
                  title={label}
                  style={{
                    borderRadius: 8,
                    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                    border: "2px solid #007bff",
                    height: "100%",
                    flex: 1,
                  }}
                >
                  <Form.Item
                    label="ចំនួនថ្នាក់សរុប"
                    name={`total_classes_${grade_id}`}
                    rules={[
                      { required: true, message: "សូមបញ្ចូលចំនួនថ្នាក់សរុប" },
                    ]}
                  >
                    <InputNumber min={0} style={{ width: "100%" }} />
                  </Form.Item>
                  <Form.Item
                    label="ចំនួនសិស្សសរុប"
                    name={`total_students_${grade_id}`}
                    rules={[
                      { required: true, message: "សូមបញ្ចូលចំនួនសិស្សសរុប" },
                    ]}
                  >
                    <InputNumber min={0} style={{ width: "100%" }} />
                  </Form.Item>
                  <Form.Item
                    label="ចំនួនសិស្សស្រីសរុប"
                    name={`total_girls_${grade_id}`}
                    rules={[
                      {
                        required: true,
                        message: "សូមបញ្ចូលចំនួនសិស្សស្រីសរុប",
                      },
                      {
                        validator: (_, value) =>
                          validateGirls(_, value, grade_id),
                      },
                    ]}
                  >
                    <InputNumber min={0} style={{ width: "100%" }} />
                  </Form.Item>
                </Card>
              </Col>
            ))}
        </Row>
        <Form.Item style={{ marginTop: 24 }}>
          <Button
            type="primary"
            htmlType="submit"
            loading={isSubmitting}
            disabled={isSubmitting}
          >
            បញ្ចូលទិន្នន័យ
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
};

export default InsertStudentPage;
