import React, { useState, useEffect } from "react";
import {
  Table,
  Button,
  Typography,
  Modal,
  Form,
  InputNumber,
  message,
  Input,
} from "antd";
import { GraduationCap } from "lucide-react";
import { getStudent, updateStudent } from "../../../api/studentService";

interface Pagination {
  total: number;
  per_page: number;
  current_page: number;
  last_page: number;
}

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
  school?: {
    id: number;
    name: string;
  };
}

const { Title } = Typography;
const { Search } = Input;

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

const formatDate = (dateStr: string) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-GB");
};

const StudentInformationPage: React.FC = () => {
  const [data, setData] = useState<StudentData[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    total: 0,
    per_page: 9,
    current_page: 1,
    last_page: 1,
  });
  const [loading, setLoading] = useState(false);
  const [editingStudent, setEditingStudent] = useState<StudentData | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [searchTerm, setSearchTerm] = useState("");

  // Fetch data with pagination support
  const fetchStudents = async (
    page = 1,
    search: string = "",
    perPage = pagination.per_page
  ) => {
    setLoading(true);
    try {
      const response = await getStudent(page, perPage, search);
      const studentsWithLabels = response.data.list.map((student: StudentData) => ({
        ...student,
        grade_label: gradeLabels[student.grade_id] || "Unknown",
      }));

      setData(studentsWithLabels);
      setPagination(response.data.pagination);
    } catch (error) {
      message.error("មិនអាចទាញយកទិន្នន័យសិស្សបាន");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents(pagination.current_page, searchTerm, pagination.per_page);
  }, []);

  // Table pagination change handler
  const onTableChange = (page: number, pageSize?: number) => {
    setPagination((prev) => ({
      ...prev,
      current_page: page,
      per_page: pageSize || prev.per_page,
    }));
    fetchStudents(page, searchTerm, pageSize || pagination.per_page);
  };

  // Handle search input submit
  const handleSearch = (value: string) => {
    setSearchTerm(value);
    setPagination((prev) => ({ ...prev, current_page: 1 }));
    fetchStudents(1, value, pagination.per_page);
  };

  const exportToCSV = () => {
    const csvHeader = [
      "លេខរៀង",
      "ឈ្មោះសាលា",
      "ឈ្មោះកម្រិតថ្នាក់",
      "ចំនួនថ្នាក់សរុប",
      "ចំនួនសិស្សសរុប",
      "ចំនួនសិស្សស្រីសរុប",
      "បង្កើតនៅ",
      "បានកែប្រែចុងក្រោយ",
    ];

    const csvRows = data.map((item, index) => [
      index + 1,
      item.school?.name || "N/A",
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
    setLoading(true);
    try {
      await updateStudent(editingStudent.id, values);
      message.success("បានកែប្រែដោយជោគជ័យ");

      setData((prev) =>
        prev.map((student) =>
          student.id === editingStudent.id ? { ...student, ...values } : student
        )
      );

      setModalVisible(false);
      setEditingStudent(null);
      form.resetFields();
    } catch (error) {
      message.error("មានបញ្ហាក្នុងការកែប្រែ");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      title: "លេខរៀង",
      key: "index",
      render: (_: any, __: any, index: number) => index + 1,
    },
    {
      title: "ឈ្មោះសាលា",
      dataIndex: ["school", "name"],
      key: "school_name",
      render: (text: string, record: StudentData) =>
        record.school?.name || "N/A",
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
      grade_id: record.grade_id,
      total_classes: record.total_classes,
      total_students: record.total_students,
      total_girls: record.total_girls,
    });
    setModalVisible(true);
  };

  return (
    <div>
      <div className="flex justify-center mb-4">
        <div className="flex items-center gap-2">
          <GraduationCap size={30} strokeWidth={1.6} color="#007bff" />
          <Title level={3} style={{ margin: 0 }}>
            <span className="text-blue-500">ព័ត៌មានសិស្ស</span>
          </Title>
        </div>
      </div>

      <div className="flex items-center justify-between mb-4 pb-2 border-b border-gray-300">
        <Search
          placeholder="ស្វែងរកសាលា..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onSearch={handleSearch}
          enterButton
          style={{ width: 300, marginBottom: 16 }}
          loading={loading}
        />
        <div style={{ width: 100 }}></div>
        <Button type="primary" onClick={exportToCSV} size="middle">
          ទាញយក CSV
        </Button>
      </div>

      <Table
        dataSource={data}
        columns={columns}
        loading={loading}
        rowKey="id"
        pagination={{
          current: pagination.current_page,
          pageSize: pagination.per_page,
          total: pagination.total,
          onChange: onTableChange,
          showSizeChanger: true,
          pageSizeOptions: ["9", "18", "27", "36", "45"],
        }}
        scroll={{ x: "max-content" }}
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
                    new Error("ចំនួនសិស្សស្រីមិនអាចធំជាងចំនួនសិស្សសរុបបានទេ")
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
