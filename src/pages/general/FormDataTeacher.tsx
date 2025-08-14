import { useEffect, useState, useMemo } from "react";
import axios from "axios";
import { Modal, Form, InputNumber, Button, message, Table, Space, Typography, Input } from "antd";
import { EditOutlined } from "@ant-design/icons";

const { Title } = Typography;

interface TeacherType {
  id: number;
  name: string;
}

interface SchoolInfo {
  id: number;
  name: string;
  commune_id: number;
  school_id?: string;
}

interface TeacherData {
  id: number;
  type_id: number;
  total_teacher: number;
  female_teacher: number;
  school?: SchoolInfo;
}

export default function FormDataTeacher() {
  const [teacherTypes, setTeacherTypes] = useState<TeacherType[]>([]);
  const [teachers, setTeachers] = useState<TeacherData[]>([]);
  const [loading, setLoading] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<TeacherData | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [searchTerm, setSearchTerm] = useState("");

  const apiBaseUrl = "http://localhost:8000/api";
  const token = localStorage.getItem("token");

  const fetchData = async () => {
    setLoading(true);
    try {
      if (!token) throw new Error("Please login first.");
      const [typeRes, teacherRes] = await Promise.all([
        axios.get(`${apiBaseUrl}/teachertype`, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(`${apiBaseUrl}/teacher?per_page=100`, { headers: { Authorization: `Bearer ${token}` } })
      ]);
      setTeacherTypes(typeRes.data.data);
      setTeachers(teacherRes.data.data.list);
    } catch (err: any) {
      message.error(err.response?.data?.message || err.message || "Failed to fetch data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openEditModal = (teacher: TeacherData) => {
    setEditingTeacher(teacher);
    form.setFieldsValue({
      total_teacher: teacher.total_teacher,
      female_teacher: teacher.female_teacher,
    });
    setModalVisible(true);
  };

  const handleEditSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (!token) throw new Error("Please login first.");
      if (!editingTeacher) throw new Error("No teacher selected");

      await axios.patch(
        `${apiBaseUrl}/teacher/${editingTeacher.id}`,
        { total_teacher: values.total_teacher, female_teacher: values.female_teacher },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      message.success("Updated successfully");
      setModalVisible(false);
      setEditingTeacher(null);
      await fetchData();
    } catch (err: any) {
      if (!err.errorFields) message.error(err.response?.data?.message || err.message || "Update failed");
    }
  };

  const dataSource = useMemo(() => {
    return teachers
      .map((teacher) => {
        const type = teacherTypes.find((t) => t.id === teacher.type_id);
        const schoolName = teacher.school?.name || "Unknown";
        return { key: teacher.id, ...teacher, typeName: type?.name || "Unknown", schoolName };
      })
      .filter((teacher) => {
        const search = searchTerm.toLowerCase();
        return (
          teacher.schoolName.toLowerCase().includes(search) ||
          teacher.id.toString().includes(search)
        );
      });
  }, [teachers, teacherTypes, searchTerm]);

  const columns = [
    { title: "ឈ្មោះសាលា", dataIndex: "schoolName", key: "schoolName", width: "20%" },
    { title: "ប្រភេទគ្រូ", dataIndex: "typeName", key: "typeName", width: "20%" },
    { title: "ចំនួនគ្រូសរុប", dataIndex: "total_teacher", key: "total_teacher", width: "20%", align: "center" as const },
    { title: "ចំនួនគ្រូស្រីសរុប", dataIndex: "female_teacher", key: "female_teacher", width: "20%", align: "center" as const },
    {
      title: "Actions",
      key: "actions",
      width: "20%",
      align: "center" as const,
      render: (_: any, record: any) => {
        const originalTeacher = teachers.find(t => t.id === record.id);
        return (
          <Space size="middle">
            <Button
              icon={<EditOutlined />}
              type="primary"
              size="small"
              onClick={() => originalTeacher && openEditModal(originalTeacher)}
            >
              Edit
            </Button>
          </Space>
        );
      },
    },
  ];

  const exportCsv = () => {
    const BOM = "\uFEFF";
    const header = ["School Name", "Teacher Type", "Total Teachers", "Female Teachers"];
    const rows = dataSource.map(({ schoolName, typeName, total_teacher, female_teacher }) => [
      schoolName,
      typeName,
      total_teacher.toString(),
      female_teacher.toString(),
    ]);
    const csvContent =
      BOM +
      [header, ...rows]
        .map((e) =>
          e
            .map((cell) => `"${cell.replace(/"/g, '""')}"`)
            .join(",")
        )
        .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "teacher-data.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <Title level={3} style={{ textAlign: "center", marginBottom: 24 }}>
        ​​ទិន្នន័យគ្របគ្រងគ្រូ​បង្រៀន
      </Title>

      <Space style={{ marginBottom: 16 }}>
        <Input
          placeholder="Search by School Name or Teacher ID"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ width: 300 }}
        />
        <Button type="primary" onClick={exportCsv}>Export CSV</Button>
      </Space>

      <Table
        dataSource={dataSource}
        columns={columns}
        loading={loading}
        pagination={{ pageSize: 14 }}
        bordered={false}
        size="middle"
        rowClassName={() => "hover-row"}
      />

      <Modal
        title={`Edit Teacher Data - ${editingTeacher?.school?.name || "Unknown"}`}
        open={modalVisible}
        onOk={handleEditSubmit}
        onCancel={() => setModalVisible(false)}
        okText="Save"
        cancelText="Cancel"
        centered
        destroyOnClose
      >
        <p><b>Teacher Type:</b> {teacherTypes.find(t => t.id === editingTeacher?.type_id)?.name || "Unknown"}</p>
        <Form form={form} layout="vertical" name="editTeacherForm">
          <Form.Item
            label="Total Teachers"
            name="total_teacher"
            rules={[
              { required: true, message: "Please input total teachers" },
              { type: "number", min: 0, message: "Total teachers cannot be negative" },
            ]}
          >
            <InputNumber
              min={0}
              style={{ width: "100%" }}
              onChange={() => form.validateFields(["female_teacher"])}
            />
          </Form.Item>

          <Form.Item
            label="Female Teachers"
            name="female_teacher"
            dependencies={["total_teacher"]}
            rules={[
              { required: true, message: "Please input female teachers" },
              { type: "number", min: 0, message: "Female teachers cannot be negative" },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  const total = getFieldValue("total_teacher");
                  if (value > total) {
                    return Promise.reject(new Error("Female teachers cannot exceed total teachers"));
                  }
                  return Promise.resolve();
                },
              }),
            ]}
          >
            <InputNumber min={0} style={{ width: "100%" }} />
          </Form.Item>
        </Form>
      </Modal>

      <style>{`
        .hover-row:hover {
          background-color: #fafafa;
        }
        .ant-table-thead > tr > th {
          background: #fafafa;
          font-weight: 600;
          color: #333;
        }
      `}</style>
    </>
  );
}