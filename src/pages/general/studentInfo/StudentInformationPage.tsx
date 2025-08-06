import React, { useState } from "react";
import {
  Table,
  Button,
  Typography,
  Modal,
  Form,
  InputNumber,
  message,
} from "antd";
import { GraduationCap } from "lucide-react";

const { Title } = Typography;

const gradeLabels: Record<number, string> = {
  1: "មត្តេយ្យកម្រិតទាប",
  2: "មត្តេយ្យកម្រិតមធ្យម",
  3: "មត្តេយ្យកម្រិតខ្ពស់",
  4: "ថ្នាក់ទី 1",
  5: "ថ្នាក់ទី 2",
  6: "ថ្នាក់ទី 3",
  7: "ថ្នាក់ទី 4",
  8: "ថ្នាក់ទី 5",
  9: "ថ្នាក់ទី 6",
};

interface StudentData {
  id: number;
  school_id: number;
  grade_id: number;
  total_classes: number;
  total_students: number;
  total_girls: number;
  created_at: string;
  updated_at: string;
  grade_label?: string;
}

const formatDate = (dateStr: string) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-GB");
};

const StudentInformationPage: React.FC = () => {
  const [data, setData] = useState<StudentData[]>([]);
  const [loading, setLoading] = useState(false);
  const [editingStudent, setEditingStudent] = useState<StudentData | null>(
    null
  );
  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm();

  const exportToCSV = () => {
    const csvHeader = [
      "លេខរៀង",
      "ឈ្មោះកម្រិតថ្នាក់",
      "ចំនួនថ្នាក់សរុប",
      "ចំនួនសិស្សសរុប",
      "ចំនួនសិស្សស្រីសរុប",
      "បង្កើតនៅ",
      "បានកែប្រែចុងក្រោយ",
    ];

    const csvRows = data.map((item, index) => [
      index + 1,
      item.grade_label,
      item.total_classes,
      item.total_students,
      item.total_girls,
      formatDate(item.created_at),
      formatDate(item.updated_at),
    ]);

    const csvContent =
      "\uFEFF" +
      [csvHeader, ...csvRows]
        .map((row) => row.map((field) => `"${field}"`).join(","))
        .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "student_info.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const onFinish = async (values: any) => {
    if (!editingStudent) return;
    message.success("បានកែប្រែដោយជោគជ័យ");
    setModalVisible(false);
    setEditingStudent(null);
    form.resetFields();
  };

  const columns = [
    {
      title: "លេខរៀង",
      key: "index",
      render: (_: any, __: any, index: number) => index + 1,
    },
    {
      title: "ឈ្មោះកម្រិតថ្នាក់",
      dataIndex: "grade_label",
      key: "grade_label",
    },
    {
      title: "ចំនួនថ្នាក់សរុប",
      dataIndex: "total_classes",
      key: "total_classes",
    },
    {
      title: "ចំនួនសិស្សសរុប",
      dataIndex: "total_students",
      key: "total_students",
    },
    {
      title: "ចំនួនសិស្សស្រីសរុប",
      dataIndex: "total_girls",
      key: "total_girls",
    },
    {
      title: "បង្កើតនៅ",
      dataIndex: "created_at",
      key: "created_at",
      render: (text: string) => formatDate(text),
    },
    {
      title: "បានកែប្រែចុងក្រោយ",
      dataIndex: "updated_at",
      key: "updated_at",
      render: (text: string) => formatDate(text),
    },
    {
      title: "សកម្មភាព",
      key: "action",
      render: (_: any, record: StudentData) => (
        <Button type="primary" onClick={() => onEdit(record)}>
          កែប្រែ
        </Button>
      ),
    },
  ];

  const onEdit = (record: StudentData) => {
    setEditingStudent(record);
    form.setFieldsValue({
      total_classes: record.total_classes,
      total_students: record.total_students,
      total_girls: record.total_girls,
    });
    setModalVisible(true);
  };

  return (
    <div style={{ padding: 24 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "16px 24px",
          marginBottom: 32,
          borderRadius: 10,
          border: "1px solid #010102ff",
          boxShadow: "0 2px 8px rgba(0, 0, 0, 0.06)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <GraduationCap size={30} strokeWidth={1.6} />
          <Title level={3} style={{ margin: 0 }}>
            ព័ត៌មានសិស្ស
          </Title>
        </div>

        <Button type="primary" onClick={exportToCSV} size="middle">
          ទាញុយក CSV
        </Button>
      </div>

      <Table
        dataSource={data}
        columns={columns}
        loading={loading}
        rowKey="id"
        bordered
        pagination={false}
        scroll={{ x: "max-content" }}
        style={{
          background: "#fff",
          borderRadius: 8,
          boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
          border: "1px solid #010102ff",
        }}
      />

      <Modal
        title="កែប្រែព័ត៌មានសិស្ស"
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          setEditingStudent(null);
          form.resetFields();
        }}
        onOk={() => form.submit()}
        okText="រក្សាទុក"
        cancelText="បោះបង់"
        confirmLoading={loading}
      >
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item
            name="total_classes"
            label="ចំនួនថ្នាក់សរុប"
            rules={[{ required: true, message: "សូមបំពេញចំនួនថ្នាក់" }]}
          >
            <InputNumber min={0} style={{ width: "100%" }} />
          </Form.Item>

          <Form.Item
            name="total_students"
            label="ចំនួនសិស្សសរុប"
            rules={[{ required: true, message: "សូមបំពេញចំនួនសិស្ស" }]}
          >
            <InputNumber min={0} style={{ width: "100%" }} />
          </Form.Item>

          <Form.Item
            name="total_girls"
            label="ចំនួនសិស្សស្រីសរុប"
            rules={[
              { required: true, message: "សូមបំពេញចំនួនសិស្សស្រី" },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  const totalStudents = getFieldValue("total_students");
                  if (value <= totalStudents) {
                    return Promise.resolve();
                  }
                  return Promise.reject(
                    new Error(
                      "ចំនួនសិស្សស្រីមិនអាចធំជាងចំនួនសិស្សសរុបបានទេ"
                    )
                  );
                },
              }),
            ]}
          >
            <InputNumber min={0} style={{ width: "100%" }} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default StudentInformationPage;
