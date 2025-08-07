import React, { useEffect, useState } from "react";
import {
  notification,
  Table,
  theme as antdTheme,
  ConfigProvider,
  Space,
} from "antd";
import { infrastructureItemsData } from "./SchoolInfrastructure";
import { useAppSettings } from "../../../contexts/useAppSettings";
import ExportCSVButton from "../components/ExportCSVButton";
import EditInfraModal from "../components/EditInfraModal";
import { fetchAllInfrastructures, updateInfrastructure } from "../../../api/infrastructure";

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

const FormSchoolInfra: React.FC = () => {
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
        const allData = await fetchAllInfrastructures();
        const mappedData: InfraItem[] = allData.map((item: any) => ({
          ...item,
          status: item.status === "t" || item.status === true,
          process: item.process === "t" || item.process === true,
          school: item.school || { id: 0, name: "មិនមាន", commune_id: 0 },
        }));

        setData(mappedData);
      } catch (error: any) {
        notification.error({
          message: "បរាជ័យក្នុងការទាញទិន្នន័យ",
          description:
            error.response?.data?.message ||
            error.response?.data?.error ||
            error.message ||
            "មិនអាចទាញទិន្នន័យបានទេ�।",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleEdit = (record: InfraItem) => {
    setEditingRecord(record);
    setIsModalVisible(true);
  };

  const handleModalOk = async (values: { status: boolean; process: boolean }) => {
    if (!editingRecord) return;

    const payload = {
      status: values.status,
      process: editingRecord.infra_id === 10 ? values.status : values.process,
    };

    setSaving(true);
    try {
      await updateInfrastructure(editingRecord.id, payload);
      notification.success({ message: "កែប្រែបានជោគជ័យ" });

      setData((prevData) =>
        prevData.map((item) =>
          item.id === editingRecord.id ? { ...item, ...payload } : item
        )
      );

      setIsModalVisible(false);
      setEditingRecord(null);
    } catch (error: any) {
      notification.error({
        message: "បរាជ័យក្នុងការកែប្រែ",
        description:
          error.response?.data?.message || "មានបញ្ហាក្នុងការបញ្ជូនទិន្នន័យ",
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
      render: (dateStr: string) =>
        dateStr && !isNaN(new Date(dateStr).getTime())
          ? new Date(dateStr).toLocaleDateString("km-KH")
          : "មិនមាន",
    },
    {
      title: "បានកែប្រែចុងក្រោយ",
      dataIndex: "updated_at",
      key: "updated_at",
      render: (dateStr: string) =>
        dateStr && !isNaN(new Date(dateStr).getTime())
          ? new Date(dateStr).toLocaleDateString("km-KH")
          : "មិនមាន",
    },
    {
      title: "សកម្មភាព",
      key: "actions",
      render: (_: any, record: InfraItem) => (
        <Space>
          <button
            onClick={() => handleEdit(record)}
            className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded text-sm"
          >
            កែប្រែ
          </button>
        </Space>
      ),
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
            columns={columns.filter((col) => col.key !== "actions")}
            fileName="school_infrastructure.csv"
          />
        </Space>

        <Table
          columns={columns}
          dataSource={data}
          loading={loading}
          rowKey="id"
          bordered
          pagination={false} // Disable pagination since all data is fetched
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