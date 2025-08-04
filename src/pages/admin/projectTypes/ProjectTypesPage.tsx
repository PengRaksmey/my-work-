import { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Descriptions,
  Form,
  Input,
  message,
  Modal,
  Skeleton,
  Table,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { DeleteOutlined, EditOutlined, EyeOutlined } from "@ant-design/icons";
import { mapApiErrorsToForm } from "../../../api/mapApiErrors";
import { useAuth } from "../../../contexts/AuthContext";
import { hasPermission } from "../../../utils/authorization";
import {
  destroyProjectType,
  getProjectTypes,
  showProjectType,
  storeProjectType,
  updateProjectType,
} from "../../../api/projectTypeServices";

interface ProjectType {
  id: number;
  name: string;
  description: string;
}

interface ProjectTypeFormValue {
  name: string;
  description: string;
}

const ProjectTypesPage = () => {
  const [state, setState] = useState<{
    total: number;
    list: ProjectType[];
    loading: boolean;
    visible: boolean;
  }>({
    total: 0,
    list: [],
    loading: true,
    visible: false,
  });
  const [viewingProjectType, setViewingProjectType] = useState<{
    projectType: ProjectType | null;
    loading: boolean;
    visible: boolean;
  }>({
    projectType: null,
    loading: false,
    visible: false,
  });
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
  });
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form] = Form.useForm();
  const { auth } = useAuth();
  const permissions = auth?.permissions || [];

  const fetchProjectTypes = async () => {
    try {
      const response = await getProjectTypes();

      setState((prev) => ({
        ...prev,
        total: response.total,
        list: response.data.list,
        loading: false,
      }));
    } catch (err: any) {
      if (err.message) {
        setGlobalError(err.message);
      }
      setState((prev) => ({ ...prev, loading: true }));
    }
  };

  useEffect(() => {
    fetchProjectTypes();
  }, []);

  // Create or Edit Modal
  const [messageApi, messageContextHolder] = message.useMessage();
  const [modalApi, modalContextHolder] = Modal.useModal();
  const onFinish = async (values: ProjectTypeFormValue) => {
    try {
      const response = editingId
        ? await updateProjectType(editingId, values)
        : await storeProjectType(values);

      messageApi.success(response.message);
      onCloseModal();
      fetchProjectTypes();
    } catch (err: any) {
      if (err.message) {
        messageApi.error(err.message);
      }
      if (err.fieldErrors) {
        form.setFields(mapApiErrorsToForm(err.fieldErrors));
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
  const onViewProjectType = async (projectType: ProjectType) => {
    setViewingProjectType({
      projectType: null,
      loading: true,
      visible: true,
    });
    try {
      const response = await showProjectType(projectType.id);
      setViewingProjectType({
        projectType: response.data.projectType,
        loading: false,
        visible: true,
      });
    } catch (err: any) {
      messageApi.error(err.message || "Failed to load details");
      setViewingProjectType({
        projectType: null,
        loading: false,
        visible: true,
      });
    }
  };

  const columns: ColumnsType<ProjectType> = [
    {
      title: "№",
      dataIndex: "no",
      key: "no",
      render: (_: ProjectType, __: ProjectType, index: number) =>
        (pagination.current - 1) * pagination.pageSize + index + 1,
    },
    { key: "name", title: "Name", dataIndex: "name" },
    {
      key: "description",
      title: "Description",
      dataIndex: "description",
    },
    {
      key: "action",
      title: "Action",
      dataIndex: "action",
      render: (_, value) => (
        <div className="flex gap-x-2">
          {hasPermission(permissions, "edit-project-type") && (
            <Button
              type="primary"
              onClick={() => {
                setEditingId(value.id);
                setState((prev) => ({
                  ...prev,
                  visible: true,
                }));
                form.setFieldsValue({
                  name: value.name,
                  description: value.description,
                });
              }}
            >
              <EditOutlined />
            </Button>
          )}
          {hasPermission(permissions, "view-project-type") && (
            <Button
              type="default"
              onClick={() => {
                onViewProjectType(value);
              }}
            >
              <EyeOutlined />
            </Button>
          )}
          {hasPermission(permissions, "delete-project-type") && (
            <Button
              type="primary"
              danger
              onClick={() => {
                modalApi.confirm({
                  title: "Are you sure you want to delete this project type?",
                  content: `${value.name}`,
                  okText: "Yes, Delete",
                  okType: "danger",
                  cancelText: "Cancel",
                  onOk: async () => {
                    try {
                      const response = await destroyProjectType(value.id);
                      fetchProjectTypes();
                      messageApi.success({
                        content: response.message || "Deleted successfully",
                      });
                    } catch (err: any) {
                      messageApi.error({
                        content: err.message || "Failed to delete",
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
    <div>
      {messageContextHolder}
      {modalContextHolder}
      <div className="flex justify-between items-center mb-4">
        <div>
          {globalError ? (
            <Alert type="error" message={globalError} showIcon />
          ) : (
            <h1 className="font-bold">Project Type: {state.total}</h1>
          )}
        </div>
        {hasPermission(permissions, "create-project-type") && (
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

      {/* Table */}
      <Table<ProjectType>
        loading={state.loading}
        dataSource={state.list}
        columns={columns}
        rowKey={(record) => record.id}
        scroll={{ x: "max-content" }}
        pagination={{
          current: pagination.current,
          pageSize: pagination.pageSize,
          total: state.total,
          onChange: (page, pageSize) => {
            setPagination({ current: page, pageSize });
          },
        }}
      />

      {/* Modal */}
      <Modal
        title={editingId ? "Update" : "New"}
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
            label="Project Type Name"
            name="name"
            rules={[{ required: true, message: "Please input project type!" }]}
          >
            <Input placeholder="Project Type" autoComplete="off" />
          </Form.Item>
          <Form.Item label="Description" name="description">
            <Input.TextArea placeholder="Description" />
          </Form.Item>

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
        title="View Project Type"
        open={viewingProjectType.visible}
        onCancel={() =>
          setViewingProjectType({
            projectType: null,
            loading: false,
            visible: false,
          })
        }
        footer={
          <Button
            onClick={() =>
              setViewingProjectType((prev) => ({
                ...prev,
                visible: false,
              }))
            }
          >
            Close
          </Button>
        }
      >
        {viewingProjectType.loading ? (
          <div style={{ textAlign: "center", padding: "24px" }}>
            <Skeleton />
          </div>
        ) : viewingProjectType.projectType ? (
          <Descriptions column={1} bordered>
            <Descriptions.Item label="ID">
              {viewingProjectType.projectType?.id}
            </Descriptions.Item>
            <Descriptions.Item label="Name">
              {viewingProjectType.projectType?.name}
            </Descriptions.Item>
            <Descriptions.Item label="Description">
              {viewingProjectType.projectType?.description}
            </Descriptions.Item>
          </Descriptions>
        ) : (
          <Alert type="error" message="No data found." />
        )}
      </Modal>
    </div>
  );
};

export default ProjectTypesPage;
