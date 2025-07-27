import React, { useState, useEffect } from "react";
import { Table, Button, Input, Select, Alert, Tag, Modal, message } from "antd";
import { EditOutlined, DeleteOutlined, EyeOutlined } from "@ant-design/icons";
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

  const [messageApi, messageContextHolder] = message.useMessage();
  const [modalApi, modalContextHolder] = Modal.useModal();

  const handleDelete = async (id: number) => {
    try {
      await formServices.deleteForm(id);
      messageApi.success("Form deleted successfully");
      loadForms();
    } catch (error) {
      messageApi.error("Failed to delete form");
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
      title: "№",
      dataIndex: "no",
      key: "no",
      render: (_: FormData, __: FormData, index: number) =>
        (currentPage - 1) * pageSize + index + 1,
    },
    {
      title: "Form Title",
      dataIndex: "title",
      key: "title",
      sorter: (a, b) => a.title.localeCompare(b.title),
      render: (title: string, record: FormData) => (
        <div>
          <div className="font-medium">{title}</div>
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
      render: (status: string) => (
        <Tag color={getStatusColor(status)}>{status.toUpperCase()}</Tag>
      ),
    },
    {
      title: "Questions",
      key: "questions",
      render: (record: FormData) => {
        const questionCount =
          record.question_groups?.reduce(
            (total, group) => total + (group.questions?.length || 0),
            0
          ) || 0;
        return `${questionCount} questions`;
      },
    },
    {
      title: "Created",
      dataIndex: "created_at",
      key: "created_at",
      render: (date: string) => new Date(date).toLocaleDateString(),
    },
    {
      title: "Action",
      key: "action",
      render: (record: FormData) => (
        <div className="flex gap-x-2">
          <Button
            type="primary"
            onClick={() => navigate(`/forms/edit/${record.id}`)}
          >
            <EditOutlined />
          </Button>

          <Button
            type="default"
            onClick={() => navigate(`/forms/preview/${record.id}`)}
          >
            <EyeOutlined />
          </Button>

          <Button
            type="primary"
            danger
            onClick={() => {
              modalApi.confirm({
                title: "Are you sure you want to delete this form?",
                content: record.title,
                okText: "Yes, Delete",
                okType: "danger",
                cancelText: "Cancel",
                onOk: () => handleDelete(record.id!),
              });
            }}
          >
            <DeleteOutlined />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      {messageContextHolder}
      {modalContextHolder}
      <div className="flex justify-between items-center mb-4">
        <div>
          <h1 className="font-bold">Forms: {total}</h1>
        </div>
        <div className="flex gap-5 items-center">
          <Input.Search
            name="search"
            placeholder="Search forms..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            onSearch={(value) => {
              handleSearch(value);
            }}
            style={{ width: 250 }}
            allowClear
            loading={loading}
          />

          <Select
            placeholder="Filter by status"
            style={{ width: 150 }}
            allowClear
            onChange={handleStatusFilter}
            value={statusFilter}
          >
            <Option value="draft">Draft</Option>
            <Option value="published">Published</Option>
          </Select>

          <Button type="primary" onClick={() => navigate("/forms/create")}>
            New Form
          </Button>
        </div>
      </div>

      <Table<FormData>
        loading={loading}
        dataSource={forms}
        columns={columns}
        rowKey="id"
        scroll={{ x: "max-content" }}
        pagination={{
          current: currentPage,
          pageSize,
          total,
          onChange: (page, size) => {
            setCurrentPage(page);
            setPageSize(size || 10);
          },
        }}
      />
    </>
  );
};

export default FormListPage;
