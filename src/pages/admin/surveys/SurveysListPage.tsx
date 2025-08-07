import React, { useState, useEffect } from 'react';
import {
  Table,
  Button,
  Input,
  Select,
  Typography,
  Tag,
  Dropdown,
  message,
  Modal,
  Card,
  Row,
  Col,
  Statistic
} from 'antd';
import {
  PlusOutlined,
  SearchOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  MoreOutlined,
  PlayCircleOutlined,
  PauseCircleOutlined,
  StopOutlined,
  InboxOutlined,
  CopyOutlined,
  BarChartOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import type { ColumnsType, TablePaginationConfig } from 'antd/es/table';
import type { MenuProps } from 'antd';
import { 
  getSurveys, 
  deleteSurvey, 
  publishSurvey, 
  pauseSurvey, 
  closeSurvey, 
  archiveSurvey, 
  duplicateSurvey,
  type Survey
} from '../../../api/surveyServices';

const { Title } = Typography;
const { Option } = Select;

interface SurveyStats {
  total: number;
  draft: number;
  active: number;
  closed: number;
  archived: number;
}

const SurveysListPage: React.FC = () => {
  const navigate = useNavigate();
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [stats, setStats] = useState<SurveyStats>({
    total: 0,
    draft: 0,
    active: 0,
    closed: 0,
    archived: 0
  });

  const fetchSurveys = async (params?: {
    page?: number;
    per_page?: number;
    status?: string;
    search?: string;
  }) => {
    try {
      setLoading(true);
      const response = await getSurveys(params);
      
      // Handle the response structure from the Laravel backend
      const surveysData = response.data?.surveys || response.data || [];
      const paginationData = response.data?.pagination || response.pagination || {
        total: surveysData.length,
        per_page: params?.per_page || 10,
        current_page: params?.page || 1,
        last_page: 1
      };

      setSurveys(surveysData);
      setPagination({
        current: paginationData.current_page,
        pageSize: paginationData.per_page,
        total: paginationData.total,
      });

      // Calculate stats
      const newStats = surveysData.reduce(
        (acc: SurveyStats, survey: Survey) => {
          acc.total++;
          acc[survey.status as keyof SurveyStats]++;
          return acc;
        },
        { total: 0, draft: 0, active: 0, closed: 0, archived: 0 }
      );
      setStats(newStats);
    } catch (error) {
      message.error('Failed to fetch surveys');
      console.error('Error fetching surveys:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSurveys({
      page: pagination.current,
      per_page: pagination.pageSize,
      status: statusFilter || undefined,
      search: searchText || undefined,
    });
  }, [pagination.current, pagination.pageSize, statusFilter, searchText]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleTableChange = (newPagination: TablePaginationConfig) => {
    setPagination({
      current: newPagination.current || 1,
      pageSize: newPagination.pageSize || 10,
      total: pagination.total,
    });
  };

  const handleSearch = (value: string) => {
    setSearchText(value);
    setPagination({ ...pagination, current: 1 });
  };

  const handleStatusFilter = (value: string) => {
    setStatusFilter(value);
    setPagination({ ...pagination, current: 1 });
  };

  const handleDelete = async (surveyId: number) => {
    Modal.confirm({
      title: 'Delete Survey',
      content: 'Are you sure you want to delete this survey? This action cannot be undone.',
      okText: 'Delete',
      okType: 'danger',
      cancelText: 'Cancel',
      onOk: async () => {
        try {
          await deleteSurvey(surveyId);
          message.success('Survey deleted successfully');
          fetchSurveys({
            page: pagination.current,
            per_page: pagination.pageSize,
            status: statusFilter || undefined,
            search: searchText || undefined,
          });
        } catch (error) {
          message.error('Failed to delete survey');
          console.error('Error deleting survey:', error);
        }
      },
    });
  };

  const handleStatusChange = async (surveyId: number, action: string) => {
    try {
      switch (action) {
        case 'publish':
          await publishSurvey(surveyId);
          message.success('Survey published successfully');
          break;
        case 'pause':
          await pauseSurvey(surveyId);
          message.success('Survey paused successfully');
          break;
        case 'close':
          await closeSurvey(surveyId);
          message.success('Survey closed successfully');
          break;
        case 'archive':
          await archiveSurvey(surveyId);
          message.success('Survey archived successfully');
          break;
        default:
          return;
      }
      fetchSurveys({
        page: pagination.current,
        per_page: pagination.pageSize,
        status: statusFilter || undefined,
        search: searchText || undefined,
      });
    } catch (error) {
      message.error(`Failed to ${action} survey`);
      console.error(`Error ${action} survey:`, error);
    }
  };

  const handleDuplicate = async (surveyId: number) => {
    try {
      await duplicateSurvey(surveyId);
      message.success('Survey duplicated successfully');
      fetchSurveys({
        page: pagination.current,
        per_page: pagination.pageSize,
        status: statusFilter || undefined,
        search: searchText || undefined,
      });
    } catch (error) {
      message.error('Failed to duplicate survey');
      console.error('Error duplicating survey:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return 'default';
      case 'active': return 'success';
      case 'closed': return 'warning';
      case 'archived': return 'error';
      default: return 'default';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'draft': return 'Draft';
      case 'active': return 'Active';
      case 'closed': return 'Closed';
      case 'archived': return 'Archived';
      default: return status;
    }
  };

  const getActionMenuItems = (survey: Survey): MenuProps['items'] => [
    {
      key: 'view',
      icon: <EyeOutlined />,
      label: 'View Details',
      onClick: () => navigate(`/admin/surveys/${survey.id}`),
    },
    {
      key: 'edit',
      icon: <EditOutlined />,
      label: 'Edit',
      onClick: () => navigate(`/admin/surveys/${survey.id}/edit`),
    },
    {
      key: 'analytics',
      icon: <BarChartOutlined />,
      label: 'Analytics',
      onClick: () => navigate(`/admin/surveys/${survey.id}/analytics`),
    },
    { type: 'divider' as const },
    ...(survey.status === 'draft' ? [
      {
        key: 'publish',
        icon: <PlayCircleOutlined />,
        label: 'Publish',
        onClick: () => handleStatusChange(survey.id, 'publish'),
      }
    ] : []),
    ...(survey.status === 'active' ? [
      {
        key: 'pause',
        icon: <PauseCircleOutlined />,
        label: 'Pause',
        onClick: () => handleStatusChange(survey.id, 'pause'),
      },
      {
        key: 'close',
        icon: <StopOutlined />,
        label: 'Close',
        onClick: () => handleStatusChange(survey.id, 'close'),
      }
    ] : []),
    ...(survey.status === 'closed' ? [
      {
        key: 'archive',
        icon: <InboxOutlined />,
        label: 'Archive',
        onClick: () => handleStatusChange(survey.id, 'archive'),
      }
    ] : []),
    { type: 'divider' as const },
    {
      key: 'duplicate',
      icon: <CopyOutlined />,
      label: 'Duplicate',
      onClick: () => handleDuplicate(survey.id),
    },
    {
      key: 'delete',
      icon: <DeleteOutlined />,
      label: 'Delete',
      danger: true,
      onClick: () => handleDelete(survey.id),
    },
  ];

  const columns: ColumnsType<Survey> = [
    {
      title: 'Title',
      dataIndex: 'title',
      key: 'title',
      render: (text: string, record: Survey) => (
        <div>
          <div style={{ fontWeight: 500 }}>{text}</div>
          {record.description && (
            <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
              {record.description.length > 100 
                ? `${record.description.substring(0, 100)}...` 
                : record.description
              }
            </div>
          )}
        </div>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status: string) => (
        <Tag color={getStatusColor(status)}>
          {getStatusText(status).toUpperCase()}
        </Tag>
      ),
    },
    {
      title: 'Visibility',
      dataIndex: 'is_public',
      key: 'is_public',
      width: 100,
      render: (isPublic: boolean) => (
        <Tag color={isPublic ? 'blue' : 'default'}>
          {isPublic ? 'Public' : 'Private'}
        </Tag>
      ),
    },
    {
      title: 'Created By',
      dataIndex: 'creator',
      key: 'creator',
      width: 150,
      render: (creator: Survey['creator']) => creator?.name || 'Unknown',
    },
    {
      title: 'Created Date',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 120,
      render: (date: string) => new Date(date).toLocaleDateString(),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 60,
      fixed: 'right',
      render: (_, record: Survey) => (
        <Dropdown
          menu={{ items: getActionMenuItems(record) }}
          trigger={['click']}
          placement="bottomRight"
        >
          <Button type="text" icon={<MoreOutlined />} />
        </Dropdown>
      ),
    },
  ];

  return (
    <div>
      {/* Stats Cards */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="Total Surveys" value={stats.total} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="Draft" value={stats.draft} valueStyle={{ color: '#666' }} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="Active" value={stats.active} valueStyle={{ color: '#52c41a' }} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="Closed/Archived" value={stats.closed + stats.archived} valueStyle={{ color: '#faad14' }} />
          </Card>
        </Col>
      </Row>

      {/* Page Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Title level={2} style={{ margin: 0 }}>Surveys</Title>
        <Button 
          type="primary" 
          icon={<PlusOutlined />}
          onClick={() => navigate('/admin/surveys/create')}
        >
          Create Survey
        </Button>
      </div>

      {/* Filters */}
      <Card style={{ marginBottom: 16 }}>
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} sm={12} md={8}>
            <Input
              placeholder="Search surveys..."
              prefix={<SearchOutlined />}
              value={searchText}
              onChange={(e) => handleSearch(e.target.value)}
              allowClear
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Select
              placeholder="Filter by status"
              value={statusFilter}
              onChange={handleStatusFilter}
              allowClear
              style={{ width: '100%' }}
            >
              <Option value="">All Statuses</Option>
              <Option value="draft">Draft</Option>
              <Option value="active">Active</Option>
              <Option value="closed">Closed</Option>
              <Option value="archived">Archived</Option>
            </Select>
          </Col>
        </Row>
      </Card>

      {/* Surveys Table */}
      <Card>
        <Table
          columns={columns}
          dataSource={surveys}
          rowKey="id"
          loading={loading}
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total: pagination.total,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => 
              `${range[0]}-${range[1]} of ${total} surveys`,
          }}
          onChange={handleTableChange}
          scroll={{ x: 1000 }}
        />
      </Card>
    </div>
  );
};

export default SurveysListPage;
