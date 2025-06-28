import { useEffect, useState } from "react";
import {
  Alert,
  AutoComplete,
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
import {
  destroyRegion,
  getRegions,
  showRegion,
  storeRegion,
  updateRegion,
} from "../../api/regionServices";
import { mapApiErrorsToForm } from "../../api/mapApiErrors";
import { useAuth } from "../../contexts/AuthContext";
import { hasPermission } from "../../utils/authorization";

interface Regions {
  id: number;
  name: string;
  description: string;
}

interface RegionFormValues {
  name: string;
  description: string;
}

const RegionsPage = () => {
  const [regions, setRegions] = useState<{
    total: number;
    list: Regions[];
    loading: boolean;
    visible: boolean;
  }>({
    total: 0,
    list: [],
    loading: true,
    visible: false,
  });
  const [viewingRegion, setViewingRegion] = useState<{
    region: Regions | null;
    loading: boolean;
    visible: boolean;
  }>({
    region: null,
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

  const fetchRegions = async () => {
    try {
      const response = await getRegions();

      setRegions((prev) => ({
        ...prev,
        total: response.total,
        list: response.data.list,
        loading: false,
      }));
    } catch (err: any) {
      if (err.message) {
        setGlobalError(err.message);
      }
      setRegions((prev) => ({ ...prev, loading: true }));
    }
  };

  useEffect(() => {
    fetchRegions();
  }, []);

  // Create or Edit Modal
  const [messageApi, messageContextHolder] = message.useMessage();
  const [modalApi, modalContextHolder] = Modal.useModal();
  const onFinish = async (values: RegionFormValues) => {
    try {
      const response = editingId
        ? await updateRegion(editingId, values)
        : await storeRegion(values);

      messageApi.success(response.message);
      onCloseModal();
      fetchRegions();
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
    setRegions((prev) => ({
      ...prev,
      visible: false,
    }));
  };

  // View Modal
  const onViewRegion = async (region: Regions) => {
    setViewingRegion({
      region: null,
      loading: true,
      visible: true,
    });
    try {
      const response = await showRegion(region.id);
      setViewingRegion({
        region: response.data.region,
        loading: false,
        visible: true,
      });
    } catch (err: any) {
      messageApi.error(err.message || "Failed to load details");
      setViewingRegion({
        region: null,
        loading: false,
        visible: true,
      });
    }
  };

  const columns: ColumnsType<Regions> = [
    {
      title: "№",
      dataIndex: "no",
      key: "no",
      render: (_: Regions, __: Regions, index: number) =>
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
          {hasPermission(permissions, "edit-region") && (
            <Button
              type="primary"
              onClick={() => {
                setEditingId(value.id);
                setRegions((prev) => ({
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
          {hasPermission(permissions, "view-region") && (
            <Button
              type="default"
              onClick={() => {
                onViewRegion(value);
              }}
            >
              <EyeOutlined />
            </Button>
          )}
          {hasPermission(permissions, "delete-region") && (
            <Button
              type="primary"
              danger
              onClick={() => {
                modalApi.confirm({
                  title: "Are you sure you want to delete this region?",
                  content: `${value.name}`,
                  okText: "Yes, Delete",
                  okType: "danger",
                  cancelText: "Cancel",
                  onOk: async () => {
                    try {
                      const response = await destroyRegion(value.id);
                      fetchRegions();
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
            <h1 className="font-bold">Regions: {regions.total}</h1>
          )}
        </div>
        {hasPermission(permissions, "create-region") && (
          <Button
            type="primary"
            onClick={() => {
              setEditingId(null);
              setRegions((prev) => ({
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
      <Table<Regions>
        loading={regions.loading}
        dataSource={regions.list}
        columns={columns}
        rowKey={(record) => record.id}
        scroll={{ x: "max-content" }}
        pagination={{
          current: pagination.current,
          pageSize: pagination.pageSize,
          total: regions.total,
          onChange: (page, pageSize) => {
            setPagination({ current: page, pageSize });
          },
        }}
      />

      {/* Modal */}
      <Modal
        title={editingId ? "Update" : "New"}
        open={regions.visible}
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
            label="Name"
            name="name"
            rules={[{ required: true, message: "Please input region!" }]}
          >
            <AutoComplete placeholder="Region" />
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
        title="View Region"
        open={viewingRegion.visible}
        onCancel={() =>
          setViewingRegion({
            region: null,
            loading: false,
            visible: false,
          })
        }
        footer={
          <Button
            onClick={() =>
              setViewingRegion((prev) => ({
                ...prev,
                visible: false,
              }))
            }
          >
            Close
          </Button>
        }
      >
        {viewingRegion.loading ? (
          <div style={{ textAlign: "center", padding: "24px" }}>
            <Skeleton />
          </div>
        ) : viewingRegion.region ? (
          <Descriptions column={1} bordered>
            <Descriptions.Item label="ID">
              {viewingRegion.region?.id}
            </Descriptions.Item>
            <Descriptions.Item label="Name">
              {viewingRegion.region?.name}
            </Descriptions.Item>
            <Descriptions.Item label="Description">
              {viewingRegion.region?.description}
            </Descriptions.Item>
          </Descriptions>
        ) : (
          <Alert type="error" message="No data found." />
        )}
      </Modal>
    </div>
  );
};

export default RegionsPage;
