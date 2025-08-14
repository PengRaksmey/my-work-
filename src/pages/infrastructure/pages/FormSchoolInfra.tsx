import React, { useEffect, useState } from "react";
import {
  Table,
  Typography,
  Button,
  message,
  Modal,
  Form,
  Switch,
  Input,
  Space,
} from "antd";
import { getInfrastructure, updateInfrastructure } from "@/api/infrastructure";
// Assuming infrastructureItemsData is imported and looks like this:
import { infrastructureItemsData } from "../components/InfrastructureItemRow";


const { Title } = Typography;
const { Search } = Input;

interface School {
  id: number;
  name: string;
  commune_id: number;
}

interface InfraItem {
  id: number;
  school_id: number;
  infra_id: number;
  status: boolean;
  process: boolean;
  created_at: string;
  updated_at: string;
  school?: School;
}

const infraIdToLabelMap: Record<number, string> = {};
infrastructureItemsData.forEach((item) => {
  infraIdToLabelMap[item.id] = item.label;
});

// Simple CSV export utility:
const exportToCSV = (data: InfraItem[], filename = "school_infrastructure.csv") => {
  if (!data.length) {
    message.warning("គ្មានទិន្នន័យសម្រាប់នាំចេញ");
    return;
  }
  const header = [
    "លេខរៀង",
    "ឈ្មោះសាលា",
    "លេខសម្គាល់សំណង់",
    "ស្ថានភាព (មាន/គ្មាន)",
    "ដំណើរការ",
    "បង្កើតនៅ",
    "បានកែប្រែចុងក្រោយ",
  ];
  const rows = data.map((item) => [
    item.id,
    item.school?.name || "មិនមាន",
    infraIdToLabelMap[item.infra_id] || "មិនមានព័ត៌មាន",
    item.status ? "មាន" : "គ្មាន",
    item.process ? "ដំណើរការ" : "មិនដំណើរការទេ",
    item.created_at
      ? new Date(item.created_at).toLocaleDateString("km-KH")
      : "មិនមាន",
    item.updated_at
      ? new Date(item.updated_at).toLocaleDateString("km-KH")
      : "មិនមាន",
  ]);

  const csvContent =
    [header, ...rows]
      .map((e) => e.map((v) => `"${v}"`).join(","))
      .join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

const FormSchoolInfra: React.FC = () => {
  const [data, setData] = useState<InfraItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 15,
    total: 0,
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form] = Form.useForm();
  const [currentRecord, setCurrentRecord] = useState<InfraItem | null>(null);

  const fetchData = async (
  page = 1,
  per_page = pagination.pageSize,
  search = ""
) => {
  setLoading(true);
  try {
    const response = await getInfrastructure(page, per_page, search);

    // response.data.list contains the array
    // response.total is total count of records
    const list = response.data?.list || [];
    const total = response.total || 0;

    const normalizedList = list.map((item: any) => ({
      ...item,
      status: item.status === "t" || item.status === true,
      process: item.process === "t" || item.process === true,
      school: item.school || { id: 0, name: "មិនមាន", commune_id: 0 },
    }));

    setData(normalizedList);
    setPagination({
      current: page,
      pageSize: per_page,
      total,
    });
  } catch {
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
    fetchData(1, pagination.pageSize, value);
  };

  const handleEdit = (record: InfraItem) => {
    setCurrentRecord(record);
    form.setFieldsValue({
      status: record.status,
      process: record.process,
    });
    setIsModalOpen(true);
  };

  const handleModalOk = async () => {
    try {
      const values = await form.validateFields();
      if (currentRecord) {
        const payload = {
          infra_id: currentRecord.infra_id,
          school_id: currentRecord.school_id,
          status: values.status,
          process: currentRecord.infra_id === 10 ? values.status : values.process,
        };
        await updateInfrastructure(currentRecord.id, payload);
        message.success("កែប្រែបានជោគជ័យ");
        setIsModalOpen(false);
        fetchData(pagination.current, pagination.pageSize, searchTerm);
      }
    } catch {
      message.error("សូមបំពេញព័ត៌មានគ្រប់ចំនួន");
    }
  };


  const columns = [
    {
      title: "លេខរៀង",
      key: "index",
      render: (_: any, __: any, index: number) => index + 1,
      align: "center" as const,
      
    },
    {
      title: "ឈ្មោះសាលា",
      dataIndex: ["school", "name"],
      key: "school_name",
      render: (name: string) => name || "មិនមាន",
    },
    {
      title: "លេខសម្គាល់សំណង់",
      dataIndex: "infra_id",
      key: "infra_id",
      render: (infra_id: number) =>
        infraIdToLabelMap[infra_id] || "មិនមានព័ត៌មាន",
    },
    {
      title: "ស្ថានភាព (មាន/គ្មាន)",
      dataIndex: "status",
      key: "status",
      render: (status: boolean) => (status ? "មាន" : "គ្មាន"),
    },
    {
      title: "ដំណើរការ",
      dataIndex: "process",
      key: "process",
      render: (process: boolean) => (process ? "ដំណើរការ" : "មិនដំណើរការទេ"),
    },
    {
      title: "បង្កើតនៅ",
      dataIndex: "created_at",
      key: "created_at",
      render: (dateStr: string) =>
        dateStr && !isNaN(new Date(dateStr).getTime())
          ? new Date(dateStr).toLocaleDateString("km-KH")
          : "មិនមាន",
      align: "center" as const,
    },
    {
      title: "បានកែប្រែចុងក្រោយ",
      dataIndex: "updated_at",
      key: "updated_at",
      render: (dateStr: string) =>
        dateStr && !isNaN(new Date(dateStr).getTime())
          ? new Date(dateStr).toLocaleDateString("km-KH")
          : "មិនមាន",
      align: "center" as const,
    },
    {
      title: "សកម្មភាព",
      key: "action",
      render: (_: any, record: InfraItem) => (
        <Button type="primary" onClick={() => handleEdit(record)}>
          កែប្រែ
        </Button>
      ),
    },
  ];

  return (
    <>
      <Title
        level={4}
        style={{ textAlign: "center", color: "#096dd9", marginTop: 20 }}
      >
        តារាងព័ត៌មានសំណង់សាលា
      </Title>

      <Space style={{ marginBottom: 16 }}>
        <Search
          placeholder="ស្វែងរក ឈ្មោះសាលា ឬ លេខសម្គាល់សំណង់"
          allowClear
          enterButton="ស្វែងរក"
          onSearch={handleSearch}
          style={{ width: 300 }}
        />
        <Button onClick={() => exportToCSV(data)}>Export CSV</Button>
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
          pageSizeOptions: ["15", "30", "45", "60"],
        }}
        onChange={handleTableChange}
      />

      <Modal
        title="កែប្រែស្ថានភាពសំណង់"
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        onOk={handleModalOk}
      >
        <Form form={form} layout="vertical">
              <Form.Item
                label="ស្ថានភាព (មាន/គ្មាន)"
                name="status"
                valuePropName="checked"
              >
                <Switch
                  onChange={(checked) => {
                    if (!checked) {
                      form.setFieldsValue({ process: false });
                    }
                  }}
                />
              </Form.Item>
              <Form.Item
                label="ដំណើរការ"
                name="process"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default FormSchoolInfra;
