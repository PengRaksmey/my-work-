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
import { getProvinces } from "../../../api/provinceServices";
import { mapApiErrorsToForm } from "../../../api/mapApiErrors";
import { useAuth } from "../../../contexts/AuthContext";
import { hasPermission } from "../../../utils/authorization";
import {
  destroyDistrict,
  getDistricts,
  showDistrict,
  storeDistrict,
  updateDistrict,
} from "../../../api/districtServices";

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
interface District {
  id: number;
  name: string;
  description: string;
  province_id: number;
  province: Province;
}
interface DistrictFormValue {
  name: string;
  description: string;
  province_id: number;
}

const DistrictsPage = () => {
  const [state, setState] = useState<{
    total: number;
    list: District[];
    provinces: Province[];
    loading: boolean;
    visible: boolean;
  }>({
    total: 0,
    list: [],
    provinces: [],
    loading: true,
    visible: false,
  });
  const [viewingDistrict, setViewingDistrict] = useState<{
    district: District | null;
    loading: boolean;
    visible: boolean;
  }>({
    district: null,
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

  const fetchDistricts = async () => {
    try {
      const response = await getDistricts();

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

  // fetchProvinces
  const fetchProvinces = async () => {
    try {
      const response = await getProvinces();
      setState((prev) => ({
        ...prev,
        provinces: response.data.list,
      }));
    } catch (err: any) {
      if (err.message) {
        setGlobalError(err.message);
      }
      setState((prev) => ({ ...prev, loading: true }));
    }
  };

  useEffect(() => {
    fetchProvinces();
    fetchDistricts();
  }, []);

  // Create or Edit Modal
  const [messageApi, messageContextHolder] = message.useMessage();
  const [modalApi, modalContextHolder] = Modal.useModal();
  const onFinish = async (values: DistrictFormValue) => {
    try {
      const response = editingId
        ? await updateDistrict(editingId, values)
        : await storeDistrict(values);

      messageApi.success(response.message);
      onCloseModal();
      fetchDistricts();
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
  const onViewDistrict = async (district: District) => {
    setViewingDistrict({
      district: null,
      loading: true,
      visible: true,
    });
    try {
      const response = await showDistrict(district.id);
      setViewingDistrict({
        district: response.data.district,
        loading: false,
        visible: true,
      });
    } catch (err: any) {
      messageApi.error(err.message || "Failed to load details");
      setViewingDistrict({
        district: null,
        loading: false,
        visible: true,
      });
    }
  };

  const columns: ColumnsType<District> = [
    {
      title: "№",
      dataIndex: "no",
      key: "no",
      render: (_: District, __: District, index: number) =>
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
      key: "province",
      title: "Province Name",
      dataIndex: "province",
      render: (province) => province.name,
      sorter: (a, b) => a.province.name.localeCompare(b.province.name),
    },
    {
      key: "region",
      title: "Region Name",
      dataIndex: "region",
      render: (_, district) => district.province.region.name,
      sorter: (a, b) =>
        a.province.region.name.localeCompare(b.province.region.name),
    },
    {
      key: "action",
      title: "Action",
      dataIndex: "action",
      render: (_, value) => (
        <div className="flex gap-x-2">
          {hasPermission(permissions, "edit-district") && (
            <Button
              type="primary"
              onClick={() => {
                setEditingId(value.id);
                setState((prev) => ({
                  ...prev,
                  visible: true,
                }));
                form.setFieldsValue({
                  province_id: value.province_id,
                  name: value.name,
                  description: value.description,
                });
              }}
            >
              <EditOutlined />
            </Button>
          )}
          {hasPermission(permissions, "view-district") && (
            <Button
              type="default"
              onClick={() => {
                onViewDistrict(value);
              }}
            >
              <EyeOutlined />
            </Button>
          )}
          {hasPermission(permissions, "delete-district") && (
            <Button
              type="primary"
              danger
              onClick={() => {
                modalApi.confirm({
                  title: "Are you sure you want to delete this district?",
                  content: `${value.name}`,
                  okText: "Yes, Delete",
                  okType: "danger",
                  cancelText: "Cancel",
                  onOk: async () => {
                    try {
                      const response = await destroyDistrict(value.id);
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
            <h1 className="font-bold">Districts: {state.total}</h1>
          )}
        </div>
        {hasPermission(permissions, "create-district") && (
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
      <Table<District>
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
            label="District Name"
            name="name"
            rules={[{ required: true, message: "Please input district!" }]}
          >
            <AutoComplete placeholder="District" />
          </Form.Item>
          <Form.Item
            label="Province"
            name="province_id"
            rules={[{ required: true, message: "Please select a province!" }]}
          >
            <Select
              placeholder="Select a Province"
              className="w-full"
              allowClear
              showSearch
              optionFilterProp="label"
              filterOption={(input, option) =>
                !!option &&
                !!option.label &&
                option.label.toLowerCase().includes(input.toLowerCase())
              }
              options={state.provinces.map((province) => ({
                value: province.id,
                label: province.name,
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
        title="View District"
        open={viewingDistrict.visible}
        onCancel={() =>
          setViewingDistrict({
            district: null,
            loading: false,
            visible: false,
          })
        }
        footer={
          <Button
            onClick={() =>
              setViewingDistrict((prev) => ({
                ...prev,
                visible: false,
              }))
            }
          >
            Close
          </Button>
        }
      >
        {viewingDistrict.loading ? (
          <div style={{ textAlign: "center", padding: "24px" }}>
            <Skeleton />
          </div>
        ) : viewingDistrict.district ? (
          <Descriptions column={1} bordered>
            <Descriptions.Item label="ID">
              {viewingDistrict.district?.id}
            </Descriptions.Item>
            <Descriptions.Item label="Name">
              {viewingDistrict.district?.name}
            </Descriptions.Item>
            <Descriptions.Item label="Description">
              {viewingDistrict.district?.description}
            </Descriptions.Item>
            <Descriptions.Item label="Province">
              {viewingDistrict.district?.province?.name}
            </Descriptions.Item>
            <Descriptions.Item label="Region">
              {viewingDistrict.district?.province?.region?.name}
            </Descriptions.Item>
          </Descriptions>
        ) : (
          <Alert type="error" message="No data found." />
        )}
      </Modal>
    </div>
  );
};

export default DistrictsPage;
