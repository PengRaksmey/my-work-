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
import { BookPlus } from "lucide-react";
import { storeStudent } from "../../../../api/studentService";
import {useTranslation} from "react-i18next";

const { Title } = Typography;

const grades = [
  { grade_id: 1, },
  { grade_id: 2,  },
  { grade_id: 3, },
  { grade_id: 4, },
  { grade_id: 5,  },
  { grade_id: 6,  },
  { grade_id: 7,  },
  { grade_id: 8,  },
  { grade_id: 9, },
];

const InsertStudentPage: React.FC = () => {
  const [form] = Form.useForm();
  const [hasPreschool, setHasPreschool] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { t } = useTranslation();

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
        new Error(t("student.errors.girls_exceed"))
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
      message.error(t("message.at_least_one"));
      return;
    }

    setIsSubmitting(true);
    try {
      await storeStudent(payload);
      message.success(t("message.create_success"));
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
          <BookPlus size={28} strokeWidth={1.8} />
          <Title level={3} style={{ margin: 0}}>
            {t("insert_title")}
          </Title>
        </div>

        <Button onClick={togglePreschool} style={{ alignSelf: "flex-start",color: "#fff", backgroundColor: "#007bff", marginTop: 8 }}>
          {hasPreschool ? t("hide_preschool") : t("show_preschool")}
        </Button>
      </div>

      <Form form={form} layout="vertical" onFinish={onFinish}>
        <Row gutter={[16, 16]}>
          {grades
            .filter((g) => hasPreschool || g.grade_id > 3)
            .map(({ grade_id,  }) => (
              <Col key={grade_id} xs={24} sm={24} md={12} lg={8}>
                <Card
                  title={t(`student.grades.${grade_id}`)}
                  style={{
                    borderRadius: 8,
                    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                    border: "2px solid #007bff",
                    height: "100%",
                    flex: 1,
                  }}
                >
                  <Form.Item
                     label={t("student.labels.total_classes")}
                    name={`total_classes_${grade_id}`}
                    rules={[
                      { required: true, message: t("student.errors.required_classes") },
                    ]}
                  >
                    <InputNumber min={0} style={{ width: "100%" }} />
                  </Form.Item>
                  <Form.Item
                    label={t("student.labels.total_students")}
                    name={`total_students_${grade_id}`}
                    rules={[
                      { required: true, message: t("student.errors.required_students") },
                    ]}
                  >
                    <InputNumber min={0} style={{ width: "100%" }} />
                  </Form.Item>
                  <Form.Item
                      label={t("student.labels.total_girls")}
                    name={`total_girls_${grade_id}`}
                    rules={[
                      {
                        required: true,
                        message: t("student.errors.required_girls"),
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
           {t("btn_submit")}
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
};

export default InsertStudentPage;
