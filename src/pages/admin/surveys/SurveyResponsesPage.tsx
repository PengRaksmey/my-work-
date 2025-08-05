import React, { useState, useEffect } from "react";
import {
  Card,
  Table,
  Button,
  Space,
  Tag,
  Input,
  Select,
  DatePicker,
  Typography,
  Row,
  Col,
  Descriptions,
  Drawer,
  Progress,
  Statistic,
  Badge,
  message,
} from "antd";
import {
  EyeOutlined,
  DownloadOutlined,
  UserOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  StarOutlined,
} from "@ant-design/icons";
import { useParams } from "react-router-dom";
import { School } from "lucide-react";
import type { ColumnsType } from "antd/es/table";
import type {
  SurveyResponse,
  Survey,
} from "../../../api/surveyServices";
import { surveyResponseServices, surveyServices } from "../../../api/surveyServices";

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;
const { Search } = Input;

interface SurveyResponsesPageProps {
  // Props interface for SurveyResponsesPage component
}

interface ResponseWithScore extends SurveyResponse {
  score_data?: {
    total_score: number;
    max_possible_score: number;
    percentage: number;
    score_details: Array<{
      field: string;
      field_key: string;
      selected_option: string;
      score: number;
      max_possible: number;
    }>;
  };
  respondent?: {
    name: string;
    email: string;
  };
  school?: {
    id: number;
    name: string;
  };
  response_data?: any[];
  completed_at?: string;
  created_at?: string;
}

const SurveyResponsesPage: React.FC<SurveyResponsesPageProps> = () => {
  const { id } = useParams<{ id: string }>();
  const [survey, setSurvey] = useState<Survey | null>(null);
  const [responses, setResponses] = useState<ResponseWithScore[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedResponse, setSelectedResponse] =
    useState<ResponseWithScore | null>(null);
  const [responseDetailVisible, setResponseDetailVisible] = useState(false);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [filters, setFilters] = useState<{
    status?: string;
    school_id?: number;
    date_from?: string;
    date_to?: string;
  }>({
    status: undefined,
    school_id: undefined,
    date_from: undefined,
    date_to: undefined,
  });


  useEffect(() => {
    fetchResponses();
  }, [id, pagination.current, pagination.pageSize, filters]);

  const fetchResponses = async () => {
    setLoading(true);
    try {
      if (!id) {
        message.error("Survey ID is required");
        return;
      }

      const surveyResult = await surveyServices.getSurvey(Number(id));
      const responsesResult = await surveyResponseServices.getResponses(Number(id), {
        ...filters,
        page: pagination.current,
        per_page: pagination.pageSize,
      });

      const surveyData = surveyResult.data.survey;
      const responsesData = responsesResult.data;

      setSurvey(surveyData);
      setResponses(responsesData.responses as ResponseWithScore[]);
      setPagination((prev) => ({
        ...prev,
        total: responsesData.pagination.total,
        current: responsesData.pagination.current_page,
        pageSize: responsesData.pagination.per_page,
      }));
    } catch (error) {
      console.error("Failed to fetch responses:", error);
      message.error("Failed to load survey responses");
    } finally {
      setLoading(false);
    }
  };

  const handleViewResponse = (response: ResponseWithScore) => {
    setSelectedResponse(response);
    setResponseDetailVisible(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "success";
      case "in_progress":
        return "processing";
      default:
        return "default";
    }
  };

  const getScoreColor = (percentage: number) => {
    if (percentage >= 90) return "#52c41a";
    if (percentage >= 80) return "#1890ff";
    if (percentage >= 70) return "#faad14";
    if (percentage >= 60) return "#fa8c16";
    return "#ff4d4f";
  };

  const columns: ColumnsType<ResponseWithScore> = [
    {
      title: "Respondent",
      key: "respondent",
      render: (_, record) => (
        <div className="flex items-center space-x-2">
          <UserOutlined className="text-blue-500" />
          <div>
            <div className="font-medium">
              {record.respondent?.name || "Anonymous"}
            </div>
            <div className="text-sm text-gray-500">
              {record.respondent_email || "No email"}
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "School",
      key: "school",
      render: (_, record) => (
        <div className="flex items-center space-x-2">
          <School className="text-green-500" />
          <div>
            <div className="font-medium">
              {record.school?.name || "Unknown School"}
            </div>
            <div className="text-sm text-gray-500">ID: {record.school_id}</div>
          </div>
        </div>
      ),
      filters: [
        { text: "ABC Primary School", value: 1 },
        { text: "XYZ Secondary School", value: 2 },
        { text: "PQR High School", value: 3 },
      ],
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status) => (
        <Badge
          status={getStatusColor(status)}
          text={status === "completed" ? "Completed" : "In Progress"}
        />
      ),
      filters: [
        { text: "Completed", value: "completed" },
        { text: "In Progress", value: "in_progress" },
      ],
    },
    {
      title: "Score",
      key: "score",
      render: (_, record) => {
        if (record.score_data) {
          return (
            <div className="text-center">
              <Progress
                type="circle"
                size={40}
                percent={record.score_data.percentage}
                format={(percent) => `${percent}%`}
                strokeColor={getScoreColor(record.score_data.percentage)}
              />
              <div className="text-xs text-gray-500 mt-1">
                {record.score_data.total_score}/
                {record.score_data.max_possible_score}
              </div>
            </div>
          );
        }
        return <Text disabled>No score</Text>;
      },
    },
    {
      title: "Progress",
      key: "progress",
      render: (_, record) => {
        const responseKeys = Object.keys(record.response_data || {});
        const totalFields = 5; // Mock total fields
        const progress = Math.round((responseKeys.length / totalFields) * 100);

        return (
          <Progress
            percent={progress}
            size="small"
            format={() => `${responseKeys.length}/${totalFields}`}
            strokeColor={record.status === "completed" ? "#52c41a" : "#1890ff"}
          />
        );
      },
    },
    {
      title: "Submitted",
      key: "submitted",
      render: (_, record) => (
        <div className="flex items-center space-x-2">
          <CalendarOutlined className="text-gray-400" />
          <div>
            <div className="text-sm">
              {record.completed_at
                ? new Date(record.completed_at).toLocaleDateString()
                : "-"}
            </div>
            <div className="text-xs text-gray-500">
              {record.completed_at
                ? new Date(record.completed_at).toLocaleTimeString()
                : "Not completed"}
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => (
        <Button
          type="link"
          icon={<EyeOutlined />}
          onClick={() => handleViewResponse(record)}
        >
          View Details
        </Button>
      ),
    },
  ];

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <Title level={2} className="!mb-2">
          {survey?.title} - Responses
        </Title>
        <Text className="text-gray-600">View and manage survey responses</Text>
      </div>

      {/* Summary Cards */}
      <Row gutter={16} className="mb-6">
        <Col span={6}>
          <Card>
            <Statistic
              title="Total Responses"
              value={responses.length}
              prefix={<UserOutlined />}
              valueStyle={{ color: "#1890ff" }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Completed"
              value={responses.filter((r) => r.status === "completed").length}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: "#52c41a" }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="In Progress"
              value={responses.filter((r) => r.status === "in_progress").length}
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: "#faad14" }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Avg. Score"
              value={
                responses.filter((r) => r.score_data).length > 0
                  ? Math.round(
                      responses
                        .filter((r) => r.score_data)
                        .reduce(
                          (sum, r) => sum + (r.score_data?.percentage || 0),
                          0
                        ) / responses.filter((r) => r.score_data).length
                    )
                  : 0
              }
              suffix="%"
              prefix={<StarOutlined />}
              valueStyle={{ color: "#722ed1" }}
            />
          </Card>
        </Col>
      </Row>

      {/* Filters */}
      <Card className="mb-4">
        <Row gutter={16} align="middle">
          <Col flex="auto">
            <Space>
              <Search
                placeholder="Search responses..."
                allowClear
                style={{ width: 250 }}
                // onSearch={handleSearch}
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
                  { value: "completed", label: "Completed" },
                  { value: "in_progress", label: "In Progress" },
                ]}
              />

              <Select
                placeholder="Filter by school"
                allowClear
                style={{ width: 200 }}
                value={filters.school_id}
                onChange={(value) =>
                  setFilters((prev) => ({ ...prev, school_id: value }))
                }
                options={[
                  { value: 1, label: "ABC Primary School" },
                  { value: 2, label: "XYZ Secondary School" },
                  { value: 3, label: "PQR High School" },
                ]}
              />

              <RangePicker
                placeholder={["Start Date", "End Date"]}
                onChange={(dates) => {
                  setFilters((prev) => ({
                    ...prev,
                    date_from: dates?.[0]?.format("YYYY-MM-DD"),
                    date_to: dates?.[1]?.format("YYYY-MM-DD"),
                  }));
                }}
              />
            </Space>
          </Col>

          <Col>
            <Button icon={<DownloadOutlined />}>Export Responses</Button>
          </Col>
        </Row>
      </Card>

      {/* Responses Table */}
      <Card>
        <Table
          columns={columns}
          dataSource={responses}
          rowKey="id"
          loading={loading}
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total: pagination.total,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) =>
              `${range[0]}-${range[1]} of ${total} responses`,
            onChange: (page, pageSize) => {
              setPagination((prev) => ({ ...prev, current: page, pageSize }));
            },
          }}
          scroll={{ x: 1000 }}
        />
      </Card>

      {/* Response Detail Drawer */}
      <Drawer
        title="Response Details"
        width={720}
        open={responseDetailVisible}
        onClose={() => setResponseDetailVisible(false)}
        extra={
          <Space>
            <Button icon={<DownloadOutlined />}>Export</Button>
          </Space>
        }
      >
        {selectedResponse && (
          <div className="space-y-6">
            {/* Basic Information */}
            <Card title="Basic Information" size="small">
              <Descriptions column={2} size="small">
                <Descriptions.Item label="Response ID">
                  {selectedResponse.id}
                </Descriptions.Item>
                <Descriptions.Item label="Status">
                  <Badge
                    status={getStatusColor(selectedResponse.status)}
                    text={
                      selectedResponse.status === "completed"
                        ? "Completed"
                        : "In Progress"
                    }
                  />
                </Descriptions.Item>
                <Descriptions.Item label="Respondent">
                  {selectedResponse.respondent?.name || "Anonymous"}
                </Descriptions.Item>
                <Descriptions.Item label="School">
                  {selectedResponse.school?.name || "Unknown School"}
                </Descriptions.Item>
                <Descriptions.Item label="Started">
                  {new Date(selectedResponse.created_at).toLocaleString()}
                </Descriptions.Item>
                <Descriptions.Item label="Completed">
                  {selectedResponse.completed_at
                    ? new Date(selectedResponse.completed_at).toLocaleString()
                    : "Not completed"}
                </Descriptions.Item>
              </Descriptions>
            </Card>

            {/* Score Information */}
            {selectedResponse.score_data && (
              <Card title="Score Breakdown" size="small">
                <Row gutter={16} className="mb-4">
                  <Col span={8}>
                    <Statistic
                      title="Total Score"
                      value={selectedResponse.score_data.total_score}
                      suffix={`/ ${selectedResponse.score_data.max_possible_score}`}
                    />
                  </Col>
                  <Col span={8}>
                    <Statistic
                      title="Percentage"
                      value={selectedResponse.score_data.percentage}
                      suffix="%"
                      valueStyle={{
                        color: getScoreColor(
                          selectedResponse.score_data.percentage
                        ),
                      }}
                    />
                  </Col>
                  <Col span={8}>
                    <Progress
                      type="circle"
                      percent={selectedResponse.score_data.percentage}
                      strokeColor={getScoreColor(
                        selectedResponse.score_data.percentage
                      )}
                    />
                  </Col>
                </Row>

                <div className="space-y-3">
                  {selectedResponse.score_data.score_details.map(
                    (detail, index) => (
                      <Card key={index} size="small" className="bg-gray-50">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="font-medium">{detail.field}</div>
                            <div className="text-sm text-gray-600">
                              Selected: {detail.selected_option}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-medium">
                              {detail.score} / {detail.max_possible}
                            </div>
                            <Progress
                              percent={Math.round(
                                (detail.score / detail.max_possible) * 100
                              )}
                              size="small"
                              className="w-24"
                            />
                          </div>
                        </div>
                      </Card>
                    )
                  )}
                </div>
              </Card>
            )}

            {/* Response Data */}
            <Card title="Response Data" size="small">
              <div className="space-y-3">
                {Object.entries(selectedResponse.response_data || {}).map(
                  ([key, value]) => (
                    <div
                      key={key}
                      className="flex items-start justify-between py-2 border-b border-gray-100"
                    >
                      <div className="font-medium capitalize">
                        {key.replace(/_/g, " ")}
                      </div>
                      <div className="text-right max-w-sm">
                        {Array.isArray(value) ? (
                          <div className="space-x-1">
                            {value.map((item, index) => (
                              <Tag key={index}>{item}</Tag>
                            ))}
                          </div>
                        ) : (
                          <span>{String(value)}</span>
                        )}
                      </div>
                    </div>
                  )
                )}
              </div>
            </Card>
          </div>
        )}
      </Drawer>
    </div>
  );
};

export default SurveyResponsesPage;
