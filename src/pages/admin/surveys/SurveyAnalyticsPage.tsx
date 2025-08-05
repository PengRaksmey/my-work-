import React, { useState, useEffect } from "react";
import {
  Card,
  Row,
  Col,
  Statistic,
  Table,
  Progress,
  Tag,
  Select,
  DatePicker,
  Button,
  Space,
  Typography,
  Tabs,
  message,
} from "antd";
import {
  BarChartOutlined,
  UserOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  EyeOutlined,
} from "@ant-design/icons";
import { useParams } from "react-router-dom";
import type { ColumnsType } from "antd/es/table";
import type { Survey } from "../../../api/surveyServices";
import { surveyServices, surveyAnalyticsServices } from "../../../api/surveyServices";
import { School } from "lucide-react";

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;
const { TabPane } = Tabs;

interface SurveyAnalyticsPageProps {}

interface SchoolStats {
  school: {
    id: number;
    name: string;
  };
  total_responses: number;
  completed_responses: number;
  completion_rate: number;
}

interface FieldAnalytics {
  field: string;
  type: string;
  total_responses: number;
  options?: Array<{
    option: string;
    count: number;
    percentage: number;
    score?: number;
  }>;
}

interface DailyStats {
  date: string;
  total: number;
  completed: number;
}

const SurveyAnalyticsPage: React.FC<SurveyAnalyticsPageProps> = () => {
  const { id } = useParams<{ id: string }>();
  const [survey, setSurvey] = useState<Survey | null>(null);
  const [analytics, setAnalytics] = useState<SurveyAnalytics | null>(null);
  const [schoolStats, setSchoolStats] = useState<SchoolStats[]>([]);
  const [fieldAnalytics, setFieldAnalytics] = useState<FieldAnalytics[]>([]);
  const [dailyStats, setDailyStats] = useState<DailyStats[]>([]);
  const [loading, setLoading] = useState(false);
  const [dateRange, setDateRange] = useState<[any, any] | null>(null);


  useEffect(() => {
    fetchAnalytics();
  }, [id, dateRange]);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      if (!id) {
        message.error("Survey ID is required");
        return;
      }

      const surveyData = await formServices.survey.getSurvey(Number(id));
      const analyticsData = await formServices.analytics.getOverviewAnalytics(Number(id));
      const schoolData = await formServices.analytics.getSchoolAnalytics(Number(id));
      const fieldData = await formServices.analytics.getFieldAnalytics(Number(id));
      const dailyData = await formServices.analytics.getResponseAnalytics(Number(id), 30);

      setSurvey(surveyData);
      setAnalytics(analyticsData);
      setSchoolStats(analyticsData.school_stats);
      setFieldAnalytics(fieldData);
      setDailyStats(dailyData);
    } catch (error) {
      console.error("Failed to fetch analytics:", error);
      message.error("Failed to load analytics data");
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async (format: string) => {
    try {
      if (!id) {
        message.error("Survey ID is required");
        return;
      }
      
      await formServices.analytics.exportSurveyData(Number(id), format);
      message.success(`Export ${format.toUpperCase()} initiated`);
    } catch (error) {
      console.error("Failed to export data:", error);
      message.error("Failed to export data");
    }
  };

  const schoolColumns: ColumnsType<SchoolStats> = [
    {
      title: "School",
      dataIndex: ["school", "name"],
      key: "school_name",
      render: (name) => (
        <div className="flex items-center">
          <School className="mr-2 text-blue-500" />
          {name}
        </div>
      ),
    },
    {
      title: "Total Responses",
      dataIndex: "total_responses",
      key: "total_responses",
      align: "center",
      render: (count) => <Tag color="blue">{count}</Tag>,
    },
    {
      title: "Completed",
      dataIndex: "completed_responses",
      key: "completed_responses",
      align: "center",
      render: (count) => <Tag color="green">{count}</Tag>,
    },
    {
      title: "Completion Rate",
      dataIndex: "completion_rate",
      key: "completion_rate",
      align: "center",
      render: (rate) => (
        <Progress
          percent={rate}
          size="small"
          format={(percent) => `${percent}%`}
          strokeColor={
            rate >= 80 ? "#52c41a" : rate >= 60 ? "#faad14" : "#ff4d4f"
          }
        />
      ),
    },
    {
      title: "Actions",
      key: "actions",
      align: "center",
      render: (_, record) => (
        <Button
          type="link"
          icon={<EyeOutlined />}
          size="small"
          onClick={() => console.log("View school details", record.school.id)}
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
        <div className="flex items-center justify-between">
          <div>
            <Title level={2} className="!mb-2">
              {survey?.title} - Analytics
            </Title>
            <Text className="text-gray-600">
              Survey performance and response analytics
            </Text>
          </div>
          <Space>
            <RangePicker
              value={dateRange}
              onChange={setDateRange}
              placeholder={["Start Date", "End Date"]}
            />
            <Select
              defaultValue="csv"
              style={{ width: 120 }}
              onChange={(value) => handleExport(value)}
            >
              <Select.Option value="csv">Export CSV</Select.Option>
              <Select.Option value="excel">Export Excel</Select.Option>
              <Select.Option value="pdf">Export PDF</Select.Option>
            </Select>
          </Space>
        </div>
      </div>

      {/* Overview Statistics */}
      <Row gutter={16} className="mb-6">
        <Col span={6}>
          <Card>
            <Statistic
              title="Total Responses"
              value={analytics?.total_responses || 0}
              prefix={<UserOutlined />}
              valueStyle={{ color: "#1890ff" }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Completed"
              value={analytics?.completed_responses || 0}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: "#52c41a" }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Completion Rate"
              value={analytics?.completion_rate || 0}
              suffix="%"
              prefix={<BarChartOutlined />}
              valueStyle={{
                color:
                  (analytics?.completion_rate || 0) >= 80
                    ? "#52c41a"
                    : (analytics?.completion_rate || 0) >= 60
                    ? "#faad14"
                    : "#ff4d4f",
              }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="This Week"
              value={analytics?.week_responses || 0}
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: "#722ed1" }}
            />
          </Card>
        </Col>
      </Row>

      {/* Detailed Analytics */}
      <Tabs defaultActiveKey="schools" type="card">
        <TabPane tab="School Performance" key="schools">
          <Card title="Response by Schools" loading={loading}>
            <Table
              columns={schoolColumns}
              dataSource={schoolStats}
              rowKey={(record) => record.school.id}
              pagination={false}
              size="small"
            />
          </Card>
        </TabPane>

        <TabPane tab="Field Analytics" key="fields">
          <div className="space-y-6">
            {fieldAnalytics.map((field, index) => (
              <Card key={index} title={field.field} size="small">
                <div className="mb-4">
                  <Text strong>Field Type: </Text>
                  <Tag>{field.type}</Tag>
                  <Text strong className="ml-4">
                    Total Responses:{" "}
                  </Text>
                  <Tag color="blue">{field.total_responses}</Tag>
                </div>

                {field.options && (
                  <div className="space-y-3">
                    {field.options.map((option, optIndex) => (
                      <div
                        key={optIndex}
                        className="flex items-center justify-between"
                      >
                        <div className="flex items-center space-x-3">
                          <span className="w-32 font-medium">
                            {option.option}
                          </span>
                          {option.score && (
                            <Tag color="purple">Score: {option.score}</Tag>
                          )}
                        </div>
                        <div className="flex items-center space-x-4">
                          <Progress
                            percent={option.percentage}
                            format={(percent) =>
                              `${option.count} (${percent}%)`
                            }
                            className="w-64"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            ))}
          </div>
        </TabPane>

        <TabPane tab="Daily Trends" key="trends">
          <Card title="Response Trends" loading={loading}>
            <div className="space-y-4">
              {dailyStats.map((day, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded"
                >
                  <div className="font-medium">{day.date}</div>
                  <div className="flex items-center space-x-4">
                    <div>
                      <Text strong>Total: </Text>
                      <Tag color="blue">{day.total}</Tag>
                    </div>
                    <div>
                      <Text strong>Completed: </Text>
                      <Tag color="green">{day.completed}</Tag>
                    </div>
                    <Progress
                      percent={
                        day.total > 0
                          ? Math.round((day.completed / day.total) * 100)
                          : 0
                      }
                      size="small"
                      className="w-32"
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </TabPane>

        <TabPane tab="Response Summary" key="summary">
          <Row gutter={16}>
            <Col span={12}>
              <Card title="Survey Information" size="small">
                <div className="space-y-3">
                  <div>
                    <Text strong>Status: </Text>
                    <Tag
                      color={survey?.status === "active" ? "green" : "orange"}
                    >
                      {survey?.status}
                    </Tag>
                  </div>
                  <div>
                    <Text strong>Visibility: </Text>
                    <Tag color={survey?.is_public ? "blue" : "default"}>
                      {survey?.is_public ? "Public" : "Private"}
                    </Tag>
                  </div>
                  <div>
                    <Text strong>Total Schools: </Text>
                    <span>{schoolStats.length || 0}</span>
                  </div>
                  <div>
                    <Text strong>Created: </Text>
                    <span>
                      {survey?.created_at
                        ? new Date(survey.created_at).toLocaleDateString()
                        : "-"}
                    </span>
                  </div>
                </div>
              </Card>
            </Col>

            <Col span={12}>
              <Card title="Performance Metrics" size="small">
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <Text>Average Completion Rate:</Text>
                    <Text strong>{analytics?.completion_rate}%</Text>
                  </div>
                  <div className="flex justify-between">
                    <Text>Best Performing School:</Text>
                    <Text strong>
                      {schoolStats.length > 0
                        ? [...schoolStats].sort(
                            (a, b) => b.completion_rate - a.completion_rate
                          )[0].school.name
                        : "-"}
                    </Text>
                  </div>
                  <div className="flex justify-between">
                    <Text>Total Data Points:</Text>
                    <Text strong>
                      {fieldAnalytics.reduce(
                        (sum, f) => sum + f.total_responses,
                        0
                      )}
                    </Text>
                  </div>
                  <div className="flex justify-between">
                    <Text>Response Quality:</Text>
                    <Tag color="green">High</Tag>
                  </div>
                </div>
              </Card>
            </Col>
          </Row>
        </TabPane>
      </Tabs>
    </div>
  );
};

export default SurveyAnalyticsPage;
