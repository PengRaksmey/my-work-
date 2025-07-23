import { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Col,
  Descriptions,
  Form,
  Input,
  message,
  Modal,
  Row,
  Select,
  Skeleton,
  Table,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { DeleteOutlined, EditOutlined, EyeOutlined } from "@ant-design/icons";
import { mapApiErrorsToForm } from "../../../api/mapApiErrors";
import { useAuth } from "../../../contexts/AuthContext";
import { hasPermission } from "../../../utils/authorization";
import {
  destroySchool,
  getSchools,
  showSchool,
  storeSchool,
  updateSchool,
} from "../../../api/schoolServices";
import { getCommunes } from "../../../api/communeServices";
interface Region {
  id: number;
  name: string;
}

interface Province {
  id: number;
  name: string;
  region: Region;
}

interface District {
  id: number;
  name: string;
  province: Province;
}

interface Commune {
  id: number;
  name: string;
  district: District;
}

interface School {
  id: number;
  commune_id: number;
  school_id: string;
  name: string;
  commune: Commune;
  created_at: string;
  updated_at: string;
}

interface SchoolFormValue {
  commune_id: number;
  school_id: string;
  name: string;
}

const SchoolsPage = () => {
  const [state, setState] = useState<{
    total: number;
    list: School[];
    communes: Commune[];
    loading: boolean;
    visible: boolean;
    pagination: {
      total: number;
      per_page: number;
      current_page: number;
      last_page: number;
    };
  }>({
    total: 0,
    list: [],
    communes: [],
    loading: true,
    visible: false,
    pagination: {
      total: 0,
      per_page: 10,
      current_page: 1,
      last_page: 1,
    },
  });
  const [viewingSchool, setViewingSchool] = useState<{
    school: School | null;
    loading: boolean;
    visible: boolean;
  }>({
    school: null,
    loading: false,
    visible: false,
  });
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [form] = Form.useForm();
  const { auth } = useAuth();
  const permissions = auth?.permissions || [];

  const fetchSchools = async (
    page: number = 1,
    perPage: number = 10,
    search?: string
  ) => {
    setState((prev) => ({ ...prev, loading: true }));
    try {
      const response = await getSchools(page, perPage, search);
      setState((prev) => ({
        ...prev,
        total: response.total,
        list: response.data.list,
        loading: false,
        pagination: response.data.pagination,
      }));
      setGlobalError(null);
    } catch (err: unknown) {
      const error = err as Error;
      if (error.message) {
        setGlobalError(error.message);
      }
      setState((prev) => ({ ...prev, loading: false }));
    }
  };

  const fetchCommunes = async () => {
    try {
      const response = await getCommunes();
      setState((prev) => ({
        ...prev,
        communes: response.data.list,
      }));
    } catch (err: unknown) {
      const error = err as Error;
      if (error.message) {
        setGlobalError(error.message);
      }
    }
  };

  useEffect(() => {
    fetchSchools();
    fetchCommunes();
  }, []);

  // Create or Edit Modal
  const [messageApi, messageContextHolder] = message.useMessage();
  const [modalApi, modalContextHolder] = Modal.useModal();
  const onFinish = async (values: SchoolFormValue) => {
    try {
      const response = editingId
        ? await updateSchool(editingId, values)
        : await storeSchool(values);

      messageApi.success(response.message);
      onCloseModal();
      fetchSchools(
        state.pagination.current_page,
        state.pagination.per_page,
        searchTerm
      );
    } catch (err: unknown) {
      const error = err as {
        message?: string;
        fieldErrors?: Record<string, string[]>;
      };
      if (error.message) {
        messageApi.error(error.message);
      }
      if (error.fieldErrors) {
        form.setFields(mapApiErrorsToForm(error.fieldErrors));
      }
    }
  };

  const onCloseModal = () => {
    form.resetFields();
    setEditingId(null);
    setState((prev) => ({
      ...prev,
      visible: false,
    }));
  };

  // View Modal
  const onViewSchool = async (school: School) => {
    setViewingSchool({
      school: null,
      loading: true,
      visible: true,
    });
    try {
      const response = await showSchool(school.id);
      setViewingSchool({
        school: response.data.school,
        loading: false,
        visible: true,
      });
    } catch (err: unknown) {
      const error = err as Error;
      messageApi.error(error.message || "Failed to load details");
      setViewingSchool({
        school: null,
        loading: false,
        visible: true,
      });
    }
  };

  const columns: ColumnsType<School> = [
    {
      title: "№",
      dataIndex: "no",
      key: "no",
      render: (_: School, __: School, index: number) =>
        (state.pagination.current_page - 1) * state.pagination.per_page +
        index +
        1,
    },
    {
      key: "school_id",
      title: "School ID",
      dataIndex: "school_id",
      sorter: (a, b) => a.school_id.localeCompare(b.school_id),
    },
    {
      key: "name",
      title: "School Name",
      dataIndex: "name",
      sorter: (a, b) => a.name.localeCompare(b.name),
    },
    {
      key: "commune",
      title: "Commune",
      dataIndex: "commune",
      render: (commune: Commune) => commune?.name || "N/A",
      sorter: (a, b) =>
        (a.commune?.name || "").localeCompare(b.commune?.name || ""),
    },
    {
      key: "district",
      title: "District",
      dataIndex: "commune",
      render: (commune: Commune) => commune?.district?.name || "N/A",
    },
    {
      key: "province",
      title: "Province",
      dataIndex: "commune",
      render: (commune: Commune) => commune?.district?.province?.name || "N/A",
    },
    {
      key: "action",
      title: "Action",
      dataIndex: "action",
      render: (_, school) => (
        <div className="flex gap-x-2">
          {hasPermission(permissions, "edit-school") && (
            <Button
              type="primary"
              onClick={() => {
                setEditingId(school.id);
                setState((prev) => ({
                  ...prev,
                  visible: true,
                }));
                form.setFieldsValue({
                  commune_id: school.commune_id,
                  school_id: school.school_id,
                  name: school.name,
                });
              }}
            >
              <EditOutlined />
            </Button>
          )}
          {hasPermission(permissions, "view-school") && (
            <Button
              type="default"
              onClick={() => {
                onViewSchool(school);
              }}
            >
              <EyeOutlined />
            </Button>
          )}
          {hasPermission(permissions, "delete-school") && (
            <Button
              type="primary"
              danger
              onClick={() => {
                modalApi.confirm({
                  title: "Are you sure you want to delete this school?",
                  content: `${school.name} (${school.school_id})`,
                  okText: "Yes, Delete",
                  okType: "danger",
                  cancelText: "Cancel",
                  onOk: async () => {
                    try {
                      const response = await destroySchool(school.id);
                      fetchSchools(
                        state.pagination.current_page,
                        state.pagination.per_page,
                        searchTerm
                      );
                      messageApi.success({
                        content: response.message || "Deleted successfully",
                      });
                    } catch (err: unknown) {
                      const error = err as Error;
                      messageApi.error({
                        content: error.message || "Failed to delete",
                      });
                    }
                  },
                });
              }}
            >
              <DeleteOutlined />
            </Button>
          )}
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
          {globalError ? (
            <Alert type="error" message={globalError} showIcon />
          ) : (
            <h1 className="font-bold">Schools: {state.total}</h1>
          )}
        </div>
        <div className="flex gap-5 items-center">
          <Input.Search
            name="search"
            placeholder="Search schools..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onSearch={(value) => {
              fetchSchools(1, state.pagination.per_page, value);
            }}
            style={{ width: 250 }}
            allowClear
            loading={state.loading}
          />
          {hasPermission(permissions, "create-school") && (
            <Button
              type="primary"
              onClick={() => {
                setEditingId(null);
                setState((prev) => ({
                  ...prev,
                  visible: true,
                }));
              }}
            >
              New
            </Button>
          )}
        </div>
      </div>

      {/* Table */}
      <Table<School>
        loading={state.loading}
        dataSource={state.list}
        columns={columns}
        rowKey={(record) => record.id}
        scroll={{ x: "max-content" }}
        pagination={{
          current: state.pagination.current_page,
          pageSize: state.pagination.per_page,
          total: state.pagination.total,
          onChange: (page, pageSize) => {
            fetchSchools(page, pageSize, searchTerm);
          },
        }}
      />

      {/* Create/Edit Modal */}
      <Modal
        title={editingId ? "Update School" : "New School"}
        open={state.visible}
        onCancel={onCloseModal}
        maskClosable={false}
        footer={null}
      >
        <Form
          layout="vertical"
          onFinish={onFinish}
          form={form}
          onValuesChange={(changed) => {
            // Clear error for changed field(s)
            Object.keys(changed).forEach((field) => {
              const fieldError = form.getFieldError(field);
              if (fieldError && fieldError.length > 0) {
                form.setFields([{ name: field, errors: [] }]);
              }
            });
          }}
        >
          <Form.Item
            label="Commune"
            name="commune_id"
            rules={[
              {
                required: true,
                message: "Please select a commune!",
              },
            ]}
          >
            <Select
              placeholder="Select a commune"
              className="w-full"
              allowClear
              showSearch
              filterOption={(input, option) => {
                // Search in commune name, district name, and province name
                const searchText = input.toLowerCase();
                const label = option?.label?.toString().toLowerCase() || "";
                return label.includes(searchText);
              }}
              options={(() => {
                // Group communes by district (with district name, province name format)
                const grouped = state.communes.reduce((acc, commune) => {
                  const provinceName =
                    commune.district?.province?.name || "Unknown Province";
                  const districtName =
                    commune.district?.name || "Unknown District";
                  const groupKey = `${districtName}, ${provinceName}`;

                  if (!acc[groupKey]) {
                    acc[groupKey] = [];
                  }

                  acc[groupKey].push(commune);
                  return acc;
                }, {} as Record<string, Commune[]>);

                // Convert to Select option groups format
                return Object.entries(grouped).map(
                  ([groupLabel, communes]) => ({
                    label: groupLabel,
                    options: communes.map((commune) => ({
                      value: commune.id,
                      label: commune.name,
                      groupLabel: groupLabel,
                    })),
                  })
                );
              })()}
            />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                label="School ID"
                name="school_id"
                rules={[
                  {
                    required: true,
                    message: "Please input school ID!",
                  },
                  {
                    validator: (_, value) => {
                      if (value && value.length !== 10 && value.length !== 11) {
                        return Promise.reject(
                          new Error("School ID must be 10 or 11 digits!")
                        );
                      }
                      return Promise.resolve();
                    },
                  },
                ]}
              >
                <Input placeholder="School ID" autoComplete="off" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                label="School Name"
                name="name"
                rules={[
                  {
                    required: true,
                    message: "Please input school name!",
                  },
                  {
                    max: 50,
                    message: "School name must not exceed 50 characters!",
                  },
                ]}
              >
                <Input placeholder="School Name" autoComplete="off" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item>
            <div className="flex justify-end gap-x-2">
              <Button type="primary" htmlType="submit">
                {editingId ? "Update" : "Submit"}
              </Button>
              <Button onClick={onCloseModal}>Cancel</Button>
            </div>
          </Form.Item>
        </Form>
      </Modal>

      {/* View Modal */}
      <Modal
        title="View School"
        open={viewingSchool.visible}
        onCancel={() =>
          setViewingSchool({
            school: null,
            loading: false,
            visible: false,
          })
        }
        footer={
          <Button
            onClick={() =>
              setViewingSchool((prev) => ({
                ...prev,
                visible: false,
              }))
            }
          >
            Close
          </Button>
        }
      >
        {viewingSchool.loading ? (
          <div style={{ textAlign: "center", padding: "24px" }}>
            <Skeleton />
          </div>
        ) : viewingSchool.school ? (
          <Descriptions column={1} bordered>
            <Descriptions.Item label="ID">
              {viewingSchool.school.id}
            </Descriptions.Item>
            <Descriptions.Item label="School ID">
              {viewingSchool.school.school_id}
            </Descriptions.Item>
            <Descriptions.Item label="School Name">
              {viewingSchool.school.name}
            </Descriptions.Item>
            <Descriptions.Item label="Commune">
              {viewingSchool.school.commune?.name}
            </Descriptions.Item>
            <Descriptions.Item label="District">
              {viewingSchool.school.commune?.district?.name}
            </Descriptions.Item>
            <Descriptions.Item label="Province">
              {viewingSchool.school.commune?.district?.province?.name}
            </Descriptions.Item>
            <Descriptions.Item label="Region">
              {viewingSchool.school.commune?.district?.province?.region?.name}
            </Descriptions.Item>
            <Descriptions.Item label="Created At">
              {viewingSchool.school.created_at}
            </Descriptions.Item>
            <Descriptions.Item label="Updated At">
              {viewingSchool.school.updated_at}
            </Descriptions.Item>
          </Descriptions>
        ) : (
          <Alert type="error" message="No data found." />
        )}
      </Modal>
    </>
  );
};

export default SchoolsPage;
