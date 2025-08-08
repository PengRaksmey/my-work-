import React, { useEffect, useState } from "react";
import { Table, Typography, Button, message, Modal, Form, InputNumber, Input, Space } from "antd";
import { getBuildingCondition, updateBuildingCondition } from "../../../api/buildingcondition";

const { Title } = Typography;
const { Search } = Input;

interface BuildingCondition {
  id: number;
  building_type_id: string;
  building_type_name?: string;
  good: number;
  normal: number;
  bad: number;
  broken: number;
  school_name?: string;
}

const BuildingConditionTable: React.FC = () => {
  const [data, setData] = useState<BuildingCondition[]>([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 3,
    total: 0,
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form] = Form.useForm();
  const [currentRecord, setCurrentRecord] = useState<BuildingCondition | null>(null);

  const fetchData = async (page = 1, per_page = pagination.pageSize, search = "") => {
    setLoading(true);
    try {
      // If API supports search:
      const response = await getBuildingCondition(page, per_page, search);

      // If API does NOT support search, you can instead filter locally:
      // const filtered = response.data.list.filter((item: any) =>
      //   item.school?.name?.toLowerCase().includes(search.toLowerCase()) ||
      //   item.type?.name?.toLowerCase().includes(search.toLowerCase())
      // );

      const list = response.data.list || [];
      const total = response.data.pagination?.total || 0;
      const current_page = response.data.pagination?.current_page || page;
      const perPage = response.data.pagination?.per_page || per_page;

      const tableData = list.map((item: any) => ({
        id: item.id,
        building_type_id: item.building_type_id,
        building_type_name: item.type?.name || "Unknown",
        good: item.good,
        normal: item.normal,
        bad: item.bad,
        broken: item.broken,
        school_name: item.school?.name || "-",
      }));

      setData(tableData);
      setPagination({
        current: current_page,
        pageSize: perPage,
        total,
      });
    } catch (err) {
      message.error("មិនអាចទាញយកទិន្នន័យបានទេ");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleTableChange = (pag: any) => {
    fetchData(pag.current, pag.pageSize, searchTerm);
  };

  const handleSearch = (value: string) => {
    setSearchTerm(value);
    fetchData(1, pagination.pageSize, value); // Reset to page 1 when searching
  };

  const columns = [
    { title: "ឈ្មោះសាលា", dataIndex: "school_name", key: "school_name", align: "left" as const },
    { title: "ប្រភេទអាគារ", dataIndex: "building_type_name", key: "building_type_name", align: "left" as const },
    { title: "ល្អ", dataIndex: "good", key: "good", align: "center" as const },
    { title: "ធម្មតា", dataIndex: "normal", key: "normal", align: "center" as const },
    { title: "អាក្រក់", dataIndex: "bad", key: "bad", align: "center" as const },
    { title: "ខូច", dataIndex: "broken", key: "broken", align: "center" as const },
    {
      title: "សកម្មភាព",
      key: "action",
      align: "center" as const,
      render: (_: any, record: BuildingCondition) => (
        <Button
          type="primary"
          onClick={() => {
            setCurrentRecord(record);
            form.setFieldsValue(record);
            setIsModalOpen(true);
          }}
        >
          កែប្រែ
        </Button>
      ),
    },
  ];

  const handleModalOk = async () => {
    try {
      const values = await form.validateFields();
      if (currentRecord) {
        await updateBuildingCondition(currentRecord.id, { ...currentRecord, ...values });
        message.success("កែប្រែព័ត៌មានដោយជោគជ័យ");
        setIsModalOpen(false);
        fetchData(pagination.current, pagination.pageSize, searchTerm);
      }
    } catch {
      message.error("បំពេញព័ត៌មានមិនគ្រប់គ្រាន់");
    }
  };

  return (
    <>
      <Title level={4} style={{ textAlign: "center", color: "#096dd9", marginTop: 20 }}>
        តារាងព័ត៌មានស្ថានភាពអាគារ
      </Title>

      <Space style={{ marginBottom: 16 }}>
        <Search
          placeholder="ស្វែងរកតាមឈ្មោះសាលា ឬ ប្រភេទអាគារ"
          allowClear
          enterButton="ស្វែងរក"
          onSearch={handleSearch}
          style={{ width: 300 }}
        />
      </Space>

      <Table
        dataSource={data}
        columns={columns}
        loading={loading}
        rowKey="id"
        bordered
        pagination={{
          current: pagination.current,
          pageSize: pagination.pageSize,
          total: pagination.total,
          showSizeChanger: true,
          pageSizeOptions: ["3", "6", "9", "12"],
        }}
        onChange={handleTableChange}
      />

      <Modal
        title="កែប្រែស្ថានភាពអាគារ"
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        onOk={handleModalOk}
        destroyOnClose
      >
        <Form form={form} layout="vertical">
          <Form.Item label="ល្អ" name="good" rules={[{ required: true, message: "សូមបញ្ចូលចំនួនល្អ" }]}>
            <InputNumber min={0} style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item label="ធម្មតា" name="normal" rules={[{ required: true, message: "សូមបញ្ចូលចំនួនធម្មតា" }]}>
            <InputNumber min={0} style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item label="អាក្រក់" name="bad" rules={[{ required: true, message: "សូមបញ្ចូលចំនួនអាក្រក់" }]}>
            <InputNumber min={0} style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item label="ខូច" name="broken" rules={[{ required: true, message: "សូមបញ្ចូលចំនួនខូច" }]}>
            <InputNumber min={0} style={{ width: "100%" }} />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default BuildingConditionTable;
