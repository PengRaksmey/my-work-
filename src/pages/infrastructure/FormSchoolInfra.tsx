import React, { useEffect, useState } from "react";
import {
  notification,
  Table,
  theme as antdTheme,
  ConfigProvider,
  Space,
} from "antd";
import { infrastructureItemsData } from "./SchoolInfrastructure";
import { useAppSettings } from "../../contexts/useAppSettings";
import ExportCSVButton from "./ExportCSVButton";
import { fetchInfrastructures, updateInfrastructure } from "../../api/infrastructure";
import EditInfraModal from "./EditInfraModal";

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

interface Props {
  schoolId: number;
}

const infraIdToLabelMap: Record<number, string> = {};
infrastructureItemsData.forEach((item) => {
  infraIdToLabelMap[item.id] = item.label;
});

const FormSchoolInfra: React.FC<Props> = ({ schoolId }) => {
  const { theme } = useAppSettings();
  const [data, setData] = useState<InfraItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingRecord, setEditingRecord] = useState<InfraItem | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const rawData = await fetchInfrastructures(schoolId);
        const mappedData: InfraItem[] = rawData.map((item: any) => ({
          ...item,
          status: item.status === "t" || item.status === true,
          process: item.process === "t" || item.process === true,
          school: item.school,
        }));
        setData(mappedData);
      } catch (error: any) {
        const description =
          error.response?.data?.message ||
          error.response?.data?.error ||
          error.message ||
          "មិនអាចទាញទិន្នន័យបានទេ។";
        notification.error({
          message: "បរាជ័យក្នុងការទាញទិន្នន័យ",
          description,
        });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [schoolId]);

  const handleEdit = (record: InfraItem) => {
    setEditingRecord(record);
    setIsModalVisible(true);
  };

  const handleModalOk = async (values: { status: boolean; process: boolean }) => {
    if (!editingRecord) return;

    let payload = {
      status: values.status,
      process: values.process,
    };

    if (editingRecord.infra_id === 10) {
      payload.process = values.status === true;
    }

    setSaving(true);
    try {
      await updateInfrastructure(editingRecord.id, payload);

      notification.success({ message: "កែប្រែបានជោគជ័យ" });

      const updatedData = data.map((item) =>
        item.id === editingRecord.id ? { ...item, ...payload } : item
      );
      setData(updatedData);

      setIsModalVisible(false);
      setEditingRecord(null);
    } catch (err: any) {
      notification.error({
        message: "បរាជ័យក្នុងការកែប្រែ",
        description:
          err.response?.data?.message || "មានបញ្ហាក្នុងការបញ្ជូនទិន្នន័យ",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleModalCancel = () => {
    setIsModalVisible(false);
    setEditingRecord(null);
  };

  const columns = [
    {
      title: "លេខរៀង",
      dataIndex: "id",
      key: "id",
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
      render: (infra_id: number) => infraIdToLabelMap[infra_id] || "មិនមានព័ត៌មាន",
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
      render: (dateStr: string) => new Date(dateStr).toLocaleDateString("km-KH"),
    },
    {
      title: "បានកែប្រែចុងក្រោយ",
      dataIndex: "updated_at",
      key: "updated_at",
      render: (dateStr: string) => new Date(dateStr).toLocaleDateString("km-KH"),
    },
    {
      title: "សកម្មភាព",
      key: "actions",
      render: (_: any, record: InfraItem) => (
        <div className="flex gap-2">
          <button
            onClick={() => handleEdit(record)}
            className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded text-sm"
          >
            កែប្រែ
          </button>
        </div>
      ),
    },
  ];

  const exportColumns = [
    { header: "លេខរៀង", key: "id" },
    {
      header: "ឈ្មោះសាលា",
      key: "school",
      render: (school: School) => school?.name || "",
    },
    {
      header: "លេខសម្គាល់សំណង់",
      key: "infra_id",
      render: (infra_id: number) => infraIdToLabelMap[infra_id] || "",
    },
    {
      header: "ស្ថានភាព (មាន/គ្មាន)",
      key: "status",
      render: (status: boolean) => (status ? "មាន" : "គ្មាន"),
    },
    {
      header: "ដំណើរការ",
      key: "process",
      render: (process: boolean) =>
        process ? "ដំណើរការ" : "មិនដំណើរការទេ",
    },
    {
      header: "បង្កើតនៅ",
      key: "created_at",
      render: (dateStr: string) =>
        new Date(dateStr).toLocaleDateString("km-KH"),
    },
    {
      header: "បានកែប្រែចុងក្រោយ",
      key: "updated_at",
      render: (dateStr: string) =>
        new Date(dateStr).toLocaleDateString("km-KH"),
    },
  ];

  return (
    <ConfigProvider
      theme={{
        algorithm:
          theme === "dark"
            ? antdTheme.darkAlgorithm
            : antdTheme.defaultAlgorithm,
      }}
    >
      <div className="p-5">
        <Space className="mb-4">
          <ExportCSVButton
            data={data}
            columns={exportColumns}
            fileName={`school_infrastructure_${schoolId}.csv`}
          />
        </Space>

        <Table
          columns={columns}
          dataSource={data}
          loading={loading}
          rowKey="id"
          bordered
          pagination={false}
        />

        <EditInfraModal
          visible={isModalVisible}
          record={editingRecord}
          saving={saving}
          onCancel={handleModalCancel}
          onOk={handleModalOk}
        />
      </div>
    </ConfigProvider>
  );
};

export default FormSchoolInfra;
