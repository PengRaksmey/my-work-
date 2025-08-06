import React, { useState, useEffect, useCallback } from "react";
import {
  Card,
  Table,
  Button,
  Space,
  Tag,
  message,
  Input,
  Select,
  Tooltip,
  Popconfirm,
  Typography,
  Row,
  Col,
  Statistic,
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  PlayCircleOutlined,
  PauseCircleOutlined,
  StopOutlined,
  BarChartOutlined,
  EyeOutlined,
  CopyOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import type { ColumnsType } from "antd/es/table";
import type { Survey } from "../../../api/surveyServices";
import { surveyServices } from "../../../api/surveyServices";

const { Title } = Typography;
const { Search } = Input;

interface SurveysPageProps {
  // Props interface for SurveysPage component
}

const SurveysPage: React.FC<SurveysPageProps> = () => {
  const navigate = useNavigate();
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [filters, setFilters] = useState<{
    status?: string;
    search?: string;
  }>({
    status: undefined,
    search: undefined,
  });


  const fetchSurveys = useCallback(async () => {
    setLoading(true);
    try {
      const response = await surveyServices.getSurveys({
        ...filters,
        page: pagination.current,
        per_page: pagination.pageSize,
      });

      setSurveys(response.data?.list || []);
      setPagination((prev) => ({
        ...prev,
        total: response.data?.pagination?.total || 0,
        current: response.data?.pagination?.current_page || 1,
        pageSize: response.data?.pagination?.per_page || 10,
      }));
    } catch (error) {
      console.error("API Error:", error);
      message.error("Failed to load surveys");
      setSurveys([]); // Ensure surveys is always an array
    } finally {
      setLoading(false);
    }
  }, [filters, pagination.current, pagination.pageSize]);

  useEffect(() => {
    fetchSurveys();
  }, [fetchSurveys]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "green";
      case "draft":
        return "orange";
      case "closed":
        return "red";
      default:
        return "default";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "active":
        return "Active";
      case "draft":
        return "Draft";
      case "closed":
        return "Closed";
      default:
        return status;
    }
  };

  const handleStatusChange = async (
    surveyId: number,
    action: "publish" | "pause" | "close"
  ) => {
    try {
      switch (action) {
        case "publish":
          await formServices.survey.publishSurvey(surveyId);
          break;
        case "pause":
          await formServices.survey.pauseSurvey(surveyId);
          break;
        case "close":
          await formServices.survey.closeSurvey(surveyId);
          break;
      }

      message.success(`Survey ${action}ed successfully`);
      fetchSurveys();
    } catch (error) {
      console.error(`${action} error:`, error);
      message.error(`Failed to ${action} survey`);
    }
  };

  const handleDelete = async (surveyId: number) => {
    try {
      await formServices.survey.deleteSurvey(surveyId);
      message.success("Survey deleted successfully");
      fetchSurveys();
    } catch (error) {
      console.error("Delete error:", error);
      message.error("Failed to delete survey");
    }
  };

  const handleDuplicate = async (surveyId: number) => {
    try {
      await formServices.survey.duplicateSurvey(surveyId);
      message.success("Survey duplicated successfully");
      fetchSurveys();
    } catch (error) {
      console.error("Duplicate error:", error);
      message.error("Failed to duplicate survey");
    }
  };

  const columns: ColumnsType<Survey> = [
    {
      title: "Title",
      dataIndex: "title",
      key: "title",
      ellipsis: true,
      render: (text, record) => (
        <div>
          <div className="font-medium">{text}</div>
          {record.description && (
            <div className="text-gray-500 text-sm mt-1">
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
      width: 100,
      render: (status) => (
        <Tag color={getStatusColor(status)}>{getStatusText(status)}</Tag>
      ),
      filters: [
        { text: "Active", value: "active" },
        { text: "Draft", value: "draft" },
        { text: "Closed", value: "closed" },
      ],
    },
    {
      title: "Responses",
      key: "responses",
      width: 120,
      render: (_, record) => (
        <div className="text-center">
          <div className="font-medium">
            {record.completed_responses_count || 0}
          </div>
          <div className="text-gray-500 text-xs">
            of {record.responses_count || 0} total
          </div>
        </div>
      ),
    },
    {
      title: "Completion Rate",
      dataIndex: "completion_rate",
      key: "completion_rate",
      width: 120,
      render: (rate) => (
        <div className="text-center">
          <div className="font-medium">{rate ? `${rate}%` : "0%"}</div>
        </div>
      ),
    },
    {
      title: "Visibility",
      dataIndex: "is_public",
      key: "is_public",
      width: 100,
      render: (isPublic) => (
        <Tag color={isPublic ? "blue" : "default"}>
          {isPublic ? "Public" : "Private"}
        </Tag>
      ),
    },
    {
      title: "Created",
      dataIndex: "created_at",
      key: "created_at",
      width: 100,
      render: (date) => new Date(date).toLocaleDateString(),
    },
    {
      title: "Actions",
      key: "actions",
      width: 200,
      render: (_, record) => (
        <Space size="small">
          <Tooltip title="View">
            <Button
              type="text"
              icon={<EyeOutlined />}
              size="small"
              onClick={() => navigate(`/admin/surveys/${record.id}`)}
            />
          </Tooltip>

          <Tooltip title="Edit">
            <Button
              type="text"
              icon={<EditOutlined />}
              size="small"
              onClick={() => navigate(`/admin/surveys/${record.id}/edit`)}
            />
          </Tooltip>

          <Tooltip title="Analytics">
            <Button
              type="text"
              icon={<BarChartOutlined />}
              size="small"
              onClick={() => navigate(`/admin/surveys/${record.id}/analytics`)}
            />
          </Tooltip>

          {record.status === "draft" && (
            <Tooltip title="Publish">
              <Button
                type="text"
                icon={<PlayCircleOutlined />}
                size="small"
                onClick={() => handleStatusChange(record.id, "publish")}
              />
            </Tooltip>
          )}

          {record.status === "active" && (
            <>
              <Tooltip title="Pause">
                <Button
                  type="text"
                  icon={<PauseCircleOutlined />}
                  size="small"
                  onClick={() => handleStatusChange(record.id, "pause")}
                />
              </Tooltip>
              <Tooltip title="Close">
                <Button
                  type="text"
                  icon={<StopOutlined />}
                  size="small"
                  onClick={() => handleStatusChange(record.id, "close")}
                />
              </Tooltip>
            </>
          )}

          <Tooltip title="Duplicate">
            <Button
              type="text"
              icon={<CopyOutlined />}
              size="small"
              onClick={() => handleDuplicate(record.id)}
            />
          </Tooltip>

          <Popconfirm
            title="Delete Survey"
            description="Are you sure you want to delete this survey? This action cannot be undone."
            onConfirm={() => handleDelete(record.id)}
            okText="Yes, Delete"
            okType="danger"
            cancelText="Cancel"
          >
            <Tooltip title="Delete">
              <Button
                type="text"
                icon={<DeleteOutlined />}
                size="small"
                danger
              />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const rowSelection = {
    selectedRowKeys,
    onChange: setSelectedRowKeys,
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <Title level={2} className="!mb-2">
          Surveys
        </Title>
        <p className="text-gray-600">Manage and monitor your surveys</p>
      </div>

      {/* Summary Cards */}
      <Row gutter={16} className="mb-6">
        <Col span={6}>
          <Card>
            <Statistic
              title="Total Surveys"
              value={surveys?.length || 0}
              prefix={<BarChartOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Active Surveys"
              value={surveys.filter((s) => s.status === "active").length}
              prefix={<PlayCircleOutlined />}
              valueStyle={{ color: "#52c41a" }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Total Responses"
              value={surveys?.reduce(
                (sum, s) => sum + (0), // responses_count not available yet
                0
              ) || 0}
              prefix={<EyeOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Avg. Completion Rate"
              value={
                (surveys?.length || 0) > 0
                  ? Math.round(
                      surveys?.reduce(
                        (sum, s) => sum + (0), // completion_rate not available yet
                        0
                      ) / (surveys?.length || 1)
                    )
                  : 0
              }
              suffix="%"
              prefix={<BarChartOutlined />}
            />
          </Card>
        </Col>
      </Row>

      {/* Filters and Actions */}
      <Card className="mb-4">
        <Row gutter={16} align="middle">
          <Col flex="auto">
            <Space>
              <Search
                placeholder="Search surveys..."
                allowClear
                style={{ width: 300 }}
                value={filters.search}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, search: e.target.value }))
                }
                onSearch={() => fetchSurveys()}
                prefix={<SearchOutlined />}
              />

              <Select
                placeholder="Filter by status"
                allowClear
                style={{ width: 150 }}
                value={filters.status}
                onChange={(value) =>
                  setFilters((prev) => ({ ...prev, status: value }))
                }
                options={[
                  { value: "active", label: "Active" },
                  { value: "draft", label: "Draft" },
                  { value: "closed", label: "Closed" },
                ]}
              />
            </Space>
          </Col>

          <Col>
            <Space>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => navigate("/admin/surveys/create")}
              >
                Create Survey
              </Button>
            </Space>
          </Col>
        </Row>
      </Card>

      {/* Table */}
      <Card>
        <Table
          columns={columns}
          dataSource={surveys || []}
          rowKey="id"
          loading={loading}
          rowSelection={rowSelection}
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total: pagination.total,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) =>
              `${range[0]}-${range[1]} of ${total} surveys`,
            onChange: (page, pageSize) => {
              setPagination((prev) => ({ ...prev, current: page, pageSize }));
            },
          }}
          scroll={{ x: 800 }}
        />
      </Card>
    </div>
  );
};

export default SurveysPage;
