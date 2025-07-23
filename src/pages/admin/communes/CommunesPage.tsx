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
import { getDistricts } from "../../../api/districtServices";
import {
  destroyCommune,
  getCommunes,
  showCommune,
  storeCommune,
  updateCommune,
} from "../../../api/communeServices";

interface Province {
  id: number;
  name: string;
  description: string;
}

interface District {
  id: number;
  name: string;
  description: string;
  province_id: number;
  province: Province;
}
interface Commune {
  id: number;
  name: string;
  description: string;
  district_id: number;
  district: District;
}
interface CommuneFormValue {
  name: string;
  description: string;
  district_id: number;
}

const CommunesPage = () => {
  const [state, setState] = useState<{
    total: number;
    list: Commune[];
    districts: District[];
    provinces: Province[];
    loading: boolean;
    visible: boolean;
  }>({
    total: 0,
    list: [],
    districts: [],
    provinces: [],
    loading: true,
    visible: false,
  });
  const [viewingCommune, setViewingCommune] = useState<{
    commune: Commune | null;
    loading: boolean;
    visible: boolean;
  }>({
    commune: null,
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

  const fetchCommunes = async () => {
    try {
      const response = await getCommunes();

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

  // fetchDistricts
  const fetchDistricts = async () => {
    try {
      const response = await getDistricts();
      setState((prev) => ({
        ...prev,
        districts: response.data.list,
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
    fetchCommunes();
  }, []);

  // Create or Edit Modal
  const [messageApi, messageContextHolder] = message.useMessage();
  const [modalApi, modalContextHolder] = Modal.useModal();
  const onFinish = async (values: CommuneFormValue) => {
    try {
      const response = editingId
        ? await updateCommune(editingId, values)
        : await storeCommune(values);

      messageApi.success(response.message);
      onCloseModal();
      fetchCommunes();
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
  const onViewCommune = async (commune: Commune) => {
    setViewingCommune({
      commune: null,
      loading: true,
      visible: true,
    });
    try {
      const response = await showCommune(commune.id);
      setViewingCommune({
        commune: response.data.commune,
        loading: false,
        visible: true,
      });
    } catch (err: any) {
      messageApi.error(err.message || "Failed to load details");
      setViewingCommune({
        commune: null,
        loading: false,
        visible: true,
      });
    }
  };

  const columns: ColumnsType<Commune> = [
    {
      title: "№",
      dataIndex: "no",
      key: "no",
      render: (_: Commune, __: Commune, index: number) =>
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
      key: "district",
      title: "District Name",
      dataIndex: "district",
      render: (district) => district.name,
      sorter: (a, b) => a.district.name.localeCompare(b.district.name),
    },
    {
      key: "province",
      title: "Province Name",
      dataIndex: "province",
      render: (_, commune) => commune.district.province.name,
      sorter: (a, b) =>
        a.district.province.name.localeCompare(b.district.province.name),
    },
    {
      key: "action",
      title: "Action",
      dataIndex: "action",
      render: (_, value) => (
        <div className="flex gap-x-2">
          {hasPermission(permissions, "edit-commune") && (
            <Button
              type="primary"
              onClick={() => {
                setEditingId(value.id);
                setState((prev) => ({
                  ...prev,
                  visible: true,
                }));
                form.setFieldsValue({
                  district_id: value.district_id,
                  name: value.name,
                  description: value.description,
                });
              }}
            >
              <EditOutlined />
            </Button>
          )}
          {hasPermission(permissions, "view-commune") && (
            <Button
              type="default"
              onClick={() => {
                onViewCommune(value);
              }}
            >
              <EyeOutlined />
            </Button>
          )}
          {hasPermission(permissions, "delete-commune") && (
            <Button
              type="primary"
              danger
              onClick={() => {
                modalApi.confirm({
                  title: "Are you sure you want to delete this commune?",
                  content: `${value.name}`,
                  okText: "Yes, Delete",
                  okType: "danger",
                  cancelText: "Cancel",
                  onOk: async () => {
                    try {
                      const response = await destroyCommune(value.id);
                      fetchDistricts();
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
            <h1 className="font-bold">Communes: {state.total}</h1>
          )}
        </div>
        {hasPermission(permissions, "create-commune") && (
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
      <Table<Commune>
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
            label="Commune Name"
            name="name"
            rules={[{ required: true, message: "Please input commune!" }]}
          >
            <AutoComplete placeholder="Commune" />
          </Form.Item>
          {/* <Form.Item label="District" name="district_id">
            <Select
              placeholder="Select a District"
              className="w-full"
              allowClear
              showSearch
              optionFilterProp="label"
              filterOption={(input, option) =>
                !!option &&
                !!option.label &&
                option.label.toLowerCase().includes(input.toLowerCase())
              }
              options={state.districts.map((district) => ({
                value: district.id,
                label: district.name,
              }))}
            />
          </Form.Item> */}
          <Form.Item
            label="District"
            name="district_id"
            rules={[{ required: true, message: "Please select a district!" }]}
          >
            <Select
              placeholder="Select a District"
              className="w-full"
              allowClear
              showSearch
              optionFilterProp="label"
              filterOption={(input, option) =>
                !!option && !!option.label
                  ? option.label.toLowerCase().includes(input.toLowerCase())
                  : false
              }
              options={Object.values(
                state.districts.reduce<
                  Record<
                    string,
                    {
                      label: string;
                      options: { value: number; label: string }[];
                    }
                  >
                >((acc, district) => {
                  const provinceName =
                    district.province?.name || "Unknown Province";

                  if (!acc[provinceName]) {
                    acc[provinceName] = {
                      label: provinceName,
                      options: [],
                    };
                  }

                  acc[provinceName].options.push({
                    value: district.id,
                    label: district.name,
                  });

                  return acc;
                }, {})
              )}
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
        title="View Commune"
        open={viewingCommune.visible}
        onCancel={() =>
          setViewingCommune({
            commune: null,
            loading: false,
            visible: false,
          })
        }
        footer={
          <Button
            onClick={() =>
              setViewingCommune((prev) => ({
                ...prev,
                visible: false,
              }))
            }
          >
            Close
          </Button>
        }
      >
        {viewingCommune.loading ? (
          <div style={{ textAlign: "center", padding: "24px" }}>
            <Skeleton />
          </div>
        ) : viewingCommune.commune ? (
          <Descriptions column={1} bordered>
            <Descriptions.Item label="ID">
              {viewingCommune.commune?.id}
            </Descriptions.Item>
            <Descriptions.Item label="Name">
              {viewingCommune.commune?.name}
            </Descriptions.Item>
            <Descriptions.Item label="Description">
              {viewingCommune.commune?.description}
            </Descriptions.Item>
            <Descriptions.Item label="District">
              {viewingCommune.commune?.district?.name}
            </Descriptions.Item>
            <Descriptions.Item label="Province">
              {viewingCommune.commune?.district?.province?.name}
            </Descriptions.Item>
          </Descriptions>
        ) : (
          <Alert type="error" message="No data found." />
        )}
      </Modal>
    </div>
  );
};

export default CommunesPage;
