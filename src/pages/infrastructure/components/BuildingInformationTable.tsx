import React, { useEffect, useState } from "react";
import {
  Table,
  Typography,
  Button,
  message,
  Modal,
  Form,
  Input,
  Select,
} from "antd";
import { getBuilding, updateBuilding } from "../../../api/buildingService";

const { Title } = Typography;
const { Option } = Select;
const { Search } = Input;

interface BuildingData {
  building_type_id: string;
  floor_type: string | null;
  number_of_building: number;
  number_of_class: number;
  total_room: number;
  building_id: number;
  school_name: string;

  buildingCount?: number;
  classroomCount?: number;
  totalRoomCount?: number;
  schoolName?: string;
  floorTypes?: string;
  label?: string;
}

const floorTypeMap: Record<string, string> = {
  ground: "ជាន់ផ្ទាល់ដី",
  one: "១ជាន់",
  two: "២ជាន់",
  more: "លើស ២ ជាន់",
};

const BuildingInformationTable: React.FC = () => {
  const [dataSource, setDataSource] = useState<BuildingData[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 3,
    total: 0,
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentRecord, setCurrentRecord] = useState<BuildingData | null>(null);
  const [form] = Form.useForm();

  const fetchData = async (
    page = 1,
    per_page = pagination.pageSize,
    searchQuery = search
  ) => {
    setLoading(true);
    try {
      const response = await getBuilding(page, per_page, searchQuery);

      const list = response.data.list || [];
      const total = response.data.pagination.total || 0;
      const current_page = response.data.pagination.current_page || 1;
      const perPage = response.data.pagination.per_page || per_page;

      const tableData = list.map((b: any) => ({
        key: b.building_id,
        building_id: b.building_id,
        building_type_id: b.building_type_id,
        label: b.type?.name || "Unknown",
        floor_type: b.floor_type,
        floorTypes: b.floor_type || "-",
        number_of_building: b.number_of_building,
        buildingCount: b.number_of_building,
        number_of_class: b.number_of_class,
        classroomCount: b.number_of_class,
        total_room: b.total_room,
        totalRoomCount: b.total_room,
        school_name: b.school?.name || "-",
        schoolName: b.school?.name || "-",
      }));

      setDataSource(tableData);
      setPagination({
        current: current_page,
        pageSize: perPage,
        total,
      });
    } catch (error) {
      message.error("Failed to load building data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleTableChange = (paginationInfo: any) => {
    fetchData(paginationInfo.current, paginationInfo.pageSize, search);
  };

  const columns = [
    {
      title: "ឈ្មោះសាលា",
      dataIndex: "schoolName",
      key: "schoolName",
      align: "left" as const,
    },
    {
      title: "ប្រភេទអាគារសិក្សា",
      dataIndex: "label",
      key: "label",
      align: "left" as const,
    },
    {
      title: "ប្រភេទជាន់នៃអាគារ",
      dataIndex: "floorTypes",
      key: "floorTypes",
      render: (value: string) => floorTypeMap[value] || value || "-",
      align: "center" as const,
    },
    {
      title: "ចំនួនអាគារ",
      dataIndex: "buildingCount",
      key: "buildingCount",
      align: "center" as const,
    },
    {
      title: "ចំនួនបន្ទប់រៀន",
      dataIndex: "classroomCount",
      key: "classroomCount",
      align: "center" as const,
    },
    {
      title: "ចំនួនបន្ទប់សរុប",
      dataIndex: "totalRoomCount",
      key: "totalRoomCount",
      align: "center" as const,
    },
    {
      title: "សកម្មភាព",
      key: "action",
      align: "center" as const,
      render: (_: any, record: BuildingData) => (
        <Button
          type="primary"
          onClick={() => {
            setCurrentRecord(record);
            form.setFieldsValue({
              floor_type: record.floor_type,
              number_of_building: record.number_of_building,
              number_of_class: record.number_of_class,
              total_room: record.total_room,
            });
            setIsModalOpen(true);
          }}
        >
          កែប្រែ
        </Button>
      ),
    },
  ];

  return (
    <>
      <Title
        level={4}
        style={{ color: "#096dd9", textAlign: "center", paddingTop: 24 }}
      >
        តារាងព័ត៌មានអាគារ
      </Title>

      {/* Search box */}
      <Search
        placeholder="ស្វែងរកសាលា..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        onSearch={(value) => {
          setSearch(value);
          fetchData(1, pagination.pageSize, value);
        }}
        style={{ width: 300, marginBottom: 16 }}
        enterButton
      />

      <Table
        columns={columns}
        dataSource={dataSource}
        loading={loading}
        pagination={{
          current: pagination.current,
          pageSize: pagination.pageSize,
          total: pagination.total,
          showSizeChanger: true,
          pageSizeOptions: ["3", "6", "9", "12"],
        }}
        onChange={handleTableChange}
        bordered
        summary={() => {
          const total = dataSource.reduce(
            (acc, cur) => {
              acc.buildingCount += cur.buildingCount ?? 0;
              acc.classroomCount += cur.classroomCount ?? 0;
              acc.totalRoomCount += cur.totalRoomCount ?? 0;
              return acc;
            },
            {
              buildingCount: 0,
              classroomCount: 0,
              totalRoomCount: 0,
            }
          );

          return (
            <Table.Summary.Row>
              <Table.Summary.Cell index={0} colSpan={3} align="right">
                ចំនួនសរុប
              </Table.Summary.Cell>
              <Table.Summary.Cell index={3} align="center">
                {total.buildingCount}
              </Table.Summary.Cell>
              <Table.Summary.Cell index={4} align="center">
                {total.classroomCount}
              </Table.Summary.Cell>
              <Table.Summary.Cell index={5} align="center">
                {total.totalRoomCount}
              </Table.Summary.Cell>
              <Table.Summary.Cell index={6} />
            </Table.Summary.Row>
          );
        }}
      />

      <Modal
        title="កែប្រែព័ត៌មានអាគារ"
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        onOk={async () => {
          try {
            const values = await form.validateFields();
            if (!currentRecord) return;

            await updateBuilding(currentRecord.building_id, {
              ...currentRecord,
              ...values,
            });

            message.success("កែប្រែព័ត៌មានដោយជោគជ័យ");
            setIsModalOpen(false);
            fetchData(pagination.current, pagination.pageSize, search);
          } catch {
            message.error("មានបញ្ហាក្នុងការកែប្រែព័ត៌មាន");
          }
        }}
        destroyOnClose
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="floor_type"
            label="ប្រភេទជាន់នៃអាគារ"
            rules={[{ required: true, message: "សូមជ្រើសរើសប្រភេទជាន់" }]}
          >
            <Select placeholder="ជ្រើសរើស">
              <Option value="ground">ជាន់ផ្ទាល់ដី</Option>
              <Option value="one">១ជាន់</Option>
              <Option value="two">២ជាន់</Option>
              <Option value="more">លើស ២ ជាន់</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="number_of_building"
            label="ចំនួនអាគារ"
            rules={[{ required: true, message: "សូមបញ្ចូលចំនួនអាគារ" }]}
          >
            <Input type="number" />
          </Form.Item>

          <Form.Item
            name="number_of_class"
            label="ចំនួនបន្ទប់រៀន"
            rules={[{ required: true, message: "សូមបញ្ចូលចំនួនបន្ទប់" }]}
          >
            <Input type="number" />
          </Form.Item>

          <Form.Item
            name="total_room"
            label="ចំនួនបន្ទប់សរុប"
            rules={[{ required: true, message: "សូមបញ្ចូលចំនួនបន្ទប់សរុប" }]}
          >
            <Input type="number" />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default BuildingInformationTable;
