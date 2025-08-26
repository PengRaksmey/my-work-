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
import {useTranslation} from "react-i18next";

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
  const { t } = useTranslation();

 const getGradeLabel = (grade_id: number) => t(`student_information.grades.${grade_id}`);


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
        grade_label: getGradeLabel(student.grade_id),
      }));

      setData(studentsWithLabels);
      setPagination(response.data.pagination);
    } catch (error) {
      message.error(t("messages.fetch_error"));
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
      t("table.index"),
      t("table.school_name"),
      t("table.grade"),
      t("table.total_classes"),
      t("table.total_students"),
      t("table.total_girls"),
      t("table.created_at"),
      t("table.updated_at"),
      
    ];

    const csvRows = data.map((item, index) => [
      index + 1,
      item.school?.name || "N/A",
       getGradeLabel(item.grade_id),
      item.total_classes,
      item.total_students,
      item.total_girls,
      formatDate(item.created_at),
      formatDate(item.updated_at),
      "",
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
      message.success(t("messages.update_success"));

      setData((prev) =>
        prev.map((student) =>
          student.id === editingStudent.id ? { ...student, ...values } : student
        )
      );

      setModalVisible(false);
      setEditingStudent(null);
      form.resetFields();
    } catch (error) {
      message.error(t("messages.update_error"));
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      title: t("table.index"),
      key: "index",
      render: (_: any, __: any, index: number) => index + 1,
    },
    {
      title: t("table.school_name"),
      dataIndex: ["school", "name"],
      key: "school_name",
      render: (text: string, record: StudentData) =>
        record.school?.name || "N/A",
    },
    {
      title: t("table.grade"),
     
      key: "grade_label",
      render: (_: any, record: StudentData) => getGradeLabel(record.grade_id),
    },
    {
      title: t("table.total_classes"),
      dataIndex: "total_classes",
      key: "total_classes",
    },
    {
      title: t("table.total_students"),
      dataIndex: "total_students",
      key: "total_students",
    },
    {
      title: t("table.total_girls"),
      dataIndex: "total_girls",
      key: "total_girls",
    },
    {
      title: t("table.created_at"),
      dataIndex: "created_at",
      key: "created_at",
      render: (text: string) => formatDate(text),
    },
    {
      title: t("table.updated_at"),
      dataIndex: "updated_at",
      key: "updated_at",
      render: (text: string) => formatDate(text),
    },
    {
      title: t("table.actions"),
      dataIndex: "actions",
      key: "action",
      render: (_: any, record: StudentData) => (
        <Button type="primary" onClick={() => onEdit(record)}>
          {t("btn.edit")}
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
            <span className="text-blue-500">{t("student_information.title")}</span>
          </Title>
        </div>
      </div>

      <div className="flex items-center justify-between mb-4 pb-2 border-b border-gray-300">
        <Search
          placeholder={t("search.placeholder")}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onSearch={handleSearch}
          enterButton
          style={{ width: 300, marginBottom: 16 }}
          loading={loading}
        />
        <div style={{ width: 100 }}></div>
        <Button type="primary" onClick={exportToCSV} size="middle">
           {t("btn.export_csv")}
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
        title={t("btn.edit")}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          setEditingStudent(null);
          form.resetFields();
        }}
        onOk={() => form.submit()}
        okText={t("btn.save")}
        cancelText={t("btn.cancel")}
        confirmLoading={loading}
      >
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item
            name="total_classes"
            label={t("student_information.total_classes")}
            rules={[{ required: true, message: t("student.errors.required_class") }]}
          >
            <InputNumber min={0} style={{ width: "100%" }} />
          </Form.Item>

          <Form.Item
            name="total_students"
            label={t("student_information.total_students")}
            rules={[{ required: true, message:  t("student.errors.required_students") }]}
          >
            <InputNumber min={0} style={{ width: "100%" }} />
          </Form.Item>

          <Form.Item
            name="total_girls"
            label={t("student_information.total_girls")}
            rules={[
              { required: true, message: t("student.errors.required_girls") },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  const totalStudents = getFieldValue("total_students");
                  if (value <= totalStudents) {
                    return Promise.resolve();
                  }
                  return Promise.reject(
                    new Error(t("student.errors.girls_exceed"))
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
