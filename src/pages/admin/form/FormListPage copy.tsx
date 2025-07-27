import React, { useState, useEffect } from "react";
import {
  Table,
  Button,
  Input,
  Select,
  Space,
  Tag,
  Popconfirm,
  message,
  Card,
  Tooltip,
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  SearchOutlined,
  FormOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { formServices } from "../../../api/formServices";
import type { FormData } from "../../../api/formServices";
import type { ColumnsType } from "antd/es/table";

const { Search } = Input;
const { Option } = Select;

const FormListPage: React.FC = () => {
  const navigate = useNavigate();
  const [forms, setForms] = useState<FormData[]>([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");

  useEffect(() => {
    loadForms();
  }, [currentPage, pageSize, searchText, statusFilter]);

  const loadForms = async () => {
    setLoading(true);
    try {
      const params: any = {
        page: currentPage,
        per_page: pageSize,
      };

      if (searchText) {
        params.search = searchText;
      }

      if (statusFilter) {
        params.status = statusFilter;
      }

      const response = await formServices.getForms(params);
      setForms(response.data.list);
      setTotal(response.total);
    } catch (error) {
      message.error("Failed to load forms");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await formServices.deleteForm(id);
      message.success("Form deleted successfully");
      loadForms();
    } catch (error) {
      message.error("Failed to delete form");
    }
  };

  const handleSearch = (value: string) => {
    setSearchText(value);
    setCurrentPage(1);
  };

  const handleStatusFilter = (value: string) => {
    setStatusFilter(value);
    setCurrentPage(1);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "published":
        return "green";
      case "draft":
        return "orange";
      default:
        return "default";
    }
  };

  const columns: ColumnsType<FormData> = [
    {
      title: "Form Title",
      dataIndex: "title",
      key: "title",
      render: (title: string, record: FormData) => (
        <div>
          <div className="font-medium text-gray-900">{title}</div>
          {record.description && (
            <div className="text-sm text-gray-500 mt-1">
              {record.description}
            </div>
          )}
        </div>
      ),
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      width: 120,
      render: (status: string) => (
        <Tag color={getStatusColor(status)}>{status.toUpperCase()}</Tag>
      ),
    },
    {
      title: "Questions",
      key: "questions",
      width: 100,
      render: (record: FormData) => {
        const questionCount =
          record.question_groups?.reduce(
            (total, group) => total + (group.questions?.length || 0),
            0
          ) || 0;
        return <span className="text-gray-600">{questionCount} questions</span>;
      },
    },
    {
      title: "Created",
      dataIndex: "created_at",
      key: "created_at",
      width: 120,
      render: (date: string) => (
        <span className="text-gray-600">
          {new Date(date).toLocaleDateString()}
        </span>
      ),
    },
    {
      title: "Actions",
      key: "actions",
      width: 200,
      render: (record: FormData) => (
        <Space>
          <Tooltip title="Edit Form">
            <Button
              type="text"
              icon={<EditOutlined />}
              onClick={() => navigate(`/admin/forms/edit/${record.id}`)}
            />
          </Tooltip>

          <Tooltip title="Preview">
            <Button
              type="text"
              icon={<EyeOutlined />}
              onClick={() => navigate(`/admin/forms/preview/${record.id}`)}
            />
          </Tooltip>

          <Popconfirm
            title="Delete form?"
            description="This action cannot be undone."
            onConfirm={() => handleDelete(record.id!)}
            okText="Delete"
            cancelText="Cancel"
            okButtonProps={{ danger: true }}
          >
            <Tooltip title="Delete Form">
              <Button type="text" icon={<DeleteOutlined />} danger />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="p-6">
      <Card>
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 flex items-center gap-2">
              <FormOutlined />
              Forms
            </h1>
            <p className="text-gray-600 mt-1">
              Create and manage dynamic forms for data collection
            </p>
          </div>

          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => navigate("/admin/forms/create")}
            size="large"
          >
            Create Form
          </Button>
        </div>

        {/* Filters */}
        <div className="flex gap-4 mb-6">
          <Search
            placeholder="Search forms..."
            onSearch={handleSearch}
            style={{ width: 300 }}
            allowClear
          />

          <Select
            placeholder="Filter by status"
            style={{ width: 150 }}
            allowClear
            onChange={handleStatusFilter}
          >
            <Option value="draft">Draft</Option>
            <Option value="published">Published</Option>
          </Select>
        </div>

        {/* Table */}
        <Table
          columns={columns}
          dataSource={forms}
          rowKey="id"
          loading={loading}
          pagination={{
            current: currentPage,
            pageSize,
            total,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) =>
              `${range[0]}-${range[1]} of ${total} forms`,
            onChange: (page, size) => {
              setCurrentPage(page);
              setPageSize(size || 10);
            },
          }}
          locale={{
            emptyText: (
              <div className="text-center py-8">
                <FormOutlined className="text-4xl text-gray-300 mb-2" />
                <div className="text-gray-500 mb-4">No forms found</div>
                <Button
                  type="primary"
                  icon={<PlusOutlined />}
                  onClick={() => navigate("/admin/forms/create")}
                >
                  Create Your First Form
                </Button>
              </div>
            ),
          }}
        />
      </Card>
    </div>
  );
};

export default FormListPage;
