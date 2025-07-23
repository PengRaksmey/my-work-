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
  Select,
  Skeleton,
  Table,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { DeleteOutlined, EditOutlined, EyeOutlined } from "@ant-design/icons";
import {
  destroyProvince,
  getProvinces,
  showProvince,
  storeProvince,
  updateProvince,
} from "../../../api/provinceServices";
import { mapApiErrorsToForm } from "../../../api/mapApiErrors";
import { useAuth } from "../../../contexts/AuthContext";
import { hasPermission } from "../../../utils/authorization";
import { getRegions } from "../../../api/regionServices";
interface Region {
  id: number;
  name: string;
  description: string;
}
interface Province {
  id: number;
  name: string;
  description: string;
  region_id: number;
  region: Region;
}
interface ProvinceFormValue {
  name: string;
  description: string;
  region_id: number;
}

const ProvincesPage = () => {
  const [state, setState] = useState<{
    total: number;
    list: Province[];
    regions: Region[];
    loading: boolean;
    visible: boolean;
  }>({
    total: 0,
    list: [],
    regions: [],
    loading: true,
    visible: false,
  });
  const [viewingProvince, setViewingProvince] = useState<{
    province: Province | null;
    loading: boolean;
    visible: boolean;
  }>({
    province: null,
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

  const fetchProvinces = async () => {
    try {
      const response = await getProvinces();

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

  //fetchRegions
  const fetchRegions = async () => {
    try {
      const response = await getRegions();
      setState((prev) => ({
        ...prev,
        regions: response.data.list,
      }));
    } catch (err: any) {
      if (err.message) {
        setGlobalError(err.message);
      }
      setState((prev) => ({ ...prev, loading: true }));
    }
  };

  useEffect(() => {
    fetchRegions();
    fetchProvinces();
  }, []);

  // Create or Edit Modal
  const [messageApi, messageContextHolder] = message.useMessage();
  const [modalApi, modalContextHolder] = Modal.useModal();
  const onFinish = async (values: ProvinceFormValue) => {
    try {
      const response = editingId
        ? await updateProvince(editingId, values)
        : await storeProvince(values);

      messageApi.success(response.message);
      onCloseModal();
      fetchProvinces();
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
  const onViewProvince = async (province: Province) => {
    setViewingProvince({
      province: null,
      loading: true,
      visible: true,
    });
    try {
      const response = await showProvince(province.id);
      setViewingProvince({
        province: response.data.province,
        loading: false,
        visible: true,
      });
    } catch (err: any) {
      messageApi.error(err.message || "Failed to load details");
      setViewingProvince({
        province: null,
        loading: false,
        visible: true,
      });
    }
  };

  const columns: ColumnsType<Province> = [
    {
      title: "№",
      dataIndex: "no",
      key: "no",
      render: (_: Province, __: Province, index: number) =>
        (pagination.current - 1) * pagination.pageSize + index + 1,
    },
    {
      key: "name",
      title: "Name",
      dataIndex: "name",
      sorter: (a, b) => a.name.localeCompare(b.name),
    },
    {
      key: "description",
      title: "Description",
      dataIndex: "description",
    },
    {
      key: "region",
      title: "Region Name",
      dataIndex: "region",
      render: (region) => region.name,
      sorter: (a, b) => a.region.name.localeCompare(b.region.name),
    },
    {
      key: "action",
      title: "Action",
      dataIndex: "action",
      render: (_, value) => (
        <div className="flex gap-x-2">
          {hasPermission(permissions, "edit-province") && (
            <Button
              type="primary"
              onClick={() => {
                setEditingId(value.id);
                setState((prev) => ({
                  ...prev,
                  visible: true,
                }));
                form.setFieldsValue({
                  region_id: value.region_id,
                  name: value.name,
                  description: value.description,
                });
              }}
            >
              <EditOutlined />
            </Button>
          )}
          {hasPermission(permissions, "view-province") && (
            <Button
              type="default"
              onClick={() => {
                onViewProvince(value);
              }}
            >
              <EyeOutlined />
            </Button>
          )}
          {hasPermission(permissions, "delete-province") && (
            <Button
              type="primary"
              danger
              onClick={() => {
                modalApi.confirm({
                  title: "Are you sure you want to delete this province?",
                  content: `${value.name}`,
                  okText: "Yes, Delete",
                  okType: "danger",
                  cancelText: "Cancel",
                  onOk: async () => {
                    try {
                      const response = await destroyProvince(value.id);
                      fetchProvinces();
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
            <h1 className="font-bold">Provinces: {state.total}</h1>
          )}
        </div>
        {hasPermission(permissions, "create-province") && (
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
      <Table<Province>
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
            label="Province Name"
            name="name"
            rules={[{ required: true, message: "Please input province!" }]}
          >
            <AutoComplete placeholder="Province" />
          </Form.Item>
          <Form.Item
            label="Region"
            name="region_id"
            rules={[{ required: true, message: "Please select a region!" }]}
          >
            <Select
              placeholder="Select a Region"
              className="w-full"
              allowClear
              //mode="multiple"
              options={state.regions.map((region) => ({
                value: region.id,
                label: region.name,
              }))}
            />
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
        title="View Province"
        open={viewingProvince.visible}
        onCancel={() =>
          setViewingProvince({
            province: null,
            loading: false,
            visible: false,
          })
        }
        footer={
          <Button
            onClick={() =>
              setViewingProvince((prev) => ({
                ...prev,
                visible: false,
              }))
            }
          >
            Close
          </Button>
        }
      >
        {viewingProvince.loading ? (
          <div style={{ textAlign: "center", padding: "24px" }}>
            <Skeleton />
          </div>
        ) : viewingProvince.province ? (
          <Descriptions column={1} bordered>
            <Descriptions.Item label="ID">
              {viewingProvince.province?.id}
            </Descriptions.Item>
            <Descriptions.Item label="Name">
              {viewingProvince.province?.name}
            </Descriptions.Item>
            <Descriptions.Item label="Description">
              {viewingProvince.province?.description}
            </Descriptions.Item>
            <Descriptions.Item label="Region">
              {viewingProvince.province?.region?.name}
            </Descriptions.Item>
          </Descriptions>
        ) : (
          <Alert type="error" message="No data found." />
        )}
      </Modal>
    </div>
  );
};

export default ProvincesPage;
