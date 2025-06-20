import { useEffect, useState } from "react";
import { Alert, Button, Form, Input, message, Modal, Table } from "antd";
import type { ColumnsType } from "antd/es/table";
import { DeleteOutlined, EditOutlined } from "@ant-design/icons";
import {
  destroyRegion,
  getRegions,
  storeRegion,
  updateRegion,
} from "../../api/regionServices";
import { mapApiErrorsToForm } from "../../api/mapApiErrors";

type RegionType = {
  id: number;
  name: string;
  description: string;
};

interface RegionFormValues {
  name: string;
  description: string;
}

const RegionsPage = () => {
  const [regions, setRegions] = useState<{
    total: number;
    list: RegionType[];
    loading: boolean;
    visible: boolean;
  }>({
    total: 0,
    list: [],
    loading: true,
    visible: false,
  });
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
  });
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form] = Form.useForm();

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
    }
  };

  useEffect(() => {
    fetchRegions();
  }, []);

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
    setRegions((prev) => ({
      ...prev,
      visible: false,
    }));
  };

  const columns: ColumnsType<RegionType> = [
    {
      title: "№",
      dataIndex: "no",
      key: "no",
      render: (_: RegionType, __: RegionType, index: number) =>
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
      </div>

      {/* Table */}
      <Table<RegionType>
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
        <Form layout="vertical" onFinish={onFinish} form={form}>
          <Form.Item
            label="Name"
            name="name"
            rules={[{ required: true, message: "Please input region!" }]}
          >
            <Input placeholder="Region" />
          </Form.Item>
          <Form.Item label="Description" name="description">
            <Input placeholder="Description" />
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
    </div>
  );
};

export default RegionsPage;
