import React, { useState } from "react";
import { useAppSettings } from "../../../contexts/useAppSettings";
import InfrastructureItemRow, { infrastructureItemsData } from "../components/InfrastructureItemRow";
import ButtonsPanel  from "../components/ButtonsPanel";
import axios from "axios";
import { Typography, Alert, Card, notification, Divider, Space, Layout } from "antd";


const { Title } = Typography;
const { Content, Header } = Layout;

const SchoolInfrastructure: React.FC = () => {
  const { resolvedTheme } = useAppSettings();
  const darkMode = resolvedTheme === "dark";

  const initializeFormData = () => {
    const initialData: Record<number, { availability?: number; status?: number }> = {};
    infrastructureItemsData.forEach((item) => {
      initialData[item.id] = { availability: undefined, status: undefined };
    });
    return initialData;
  };

  const [formData, setFormData] = useState(initializeFormData());
  const [isTouched, setIsTouched] = useState(false);
  const [errors, setErrors] = useState<Record<number, { availability?: boolean; status?: boolean }>>({});

  const handleChange = (id: number, field: "availability" | "status", value: number) => {
    setIsTouched(true);
    setErrors((prev) => ({ ...prev, [id]: { ...prev[id], [field]: false } }));

    setFormData((prev) => {
      const newItem = { ...(prev[id] || {}), [field]: value };
      if (field === "availability" && value !== 1) newItem.status = undefined;
      return { ...prev, [id]: newItem };
    });
  };

  const validateForm = () => {
    const newErrors: Record<number, { availability?: boolean; status?: boolean }> = {};
    let isValid = true;

    for (const item of infrastructureItemsData) {
      const data = formData[item.id];
      if (!data || data.availability === undefined) {
        newErrors[item.id] = { ...(newErrors[item.id] || {}), availability: true };
        isValid = false;
      }
      if (item.hasStatus && data?.availability === 1 && data.status === undefined) {
        newErrors[item.id] = { ...(newErrors[item.id] || {}), status: true };
        isValid = false;
      }
    }
    setErrors(newErrors);
    return isValid;
  };

  const isFormComplete = () =>
    infrastructureItemsData.every((item) => {
      const data = formData[item.id];
      if (!data || data.availability === undefined) return false;
      if (item.hasStatus && data.availability === 1 && data.status === undefined) return false;
      return true;
    });

  const handleReset = () => {
    setFormData(initializeFormData());
    setIsTouched(false);
    setErrors({});
  };

  const getDataForExport = () =>
    infrastructureItemsData.map((item) => {
      const data = formData[item.id] || {};
      return { infra_id: item.id, status: data.availability === 1, process: data.status === 1 };
    });

  const handleSubmit = async () => {
    if (!validateForm()) {
      notification.warning({
        message: "ការព្រមាន",
        description: "សូមបំពេញទិន្នន័យដែលត្រូវបានគេចាត់ទុកថាមានកំហុស។",
      });
      return;
    }

    const exportData = getDataForExport();
    const token = localStorage.getItem("token");

    if (!token) {
      notification.error({
        message: "កំហុសសម្គាល់អត្តសញ្ញាណ",
        description: "មិនមានសញ្ញាប័ត្រចូលប្រើ។ សូមចូលគណនីឡើងវិញ។",
      });
      return;
    }

    try {
      const response = await axios.post("http://localhost:8000/api/infra", exportData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      let description = response.data.message;
      if (description.includes("already exists")) {
        description = "ទិន្នន័យហេដ្ឋារចនាសម្ព័ន្ធសម្រាប់សាលានេះមានរួចហើយ។ អ្នកមិនអាចបន្ថែមទិន្នន័យថ្មីបានទេ។";
      }

      notification.success({ message: "ជោគជ័យ", description });
      handleReset();
    } catch (error: any) {
      let description = error?.response?.data?.message || "បញ្ជូនទិន្នន័យបរាជ័យ។ សូមព្យាយាមម្តងទៀត។";
      if (description.includes("already exists")) {
        description = "ទិន្នន័យហេដ្ឋារចនាសម្ព័ន្ធសម្រាប់សាលានេះមានរួចហើយ។ អ្នកមិនអាចបន្ថែមទិន្នន័យថ្មីបានទេ។";
      }
      notification.error({ message: "បរាជ័យ", description });
    }
  };

  return (
    <Layout style={{ minHeight: "100vh", background: darkMode ? "#0f172a" : "#f5f5f5" }}>
      <Header style={{ background: darkMode ? "#1e293b" : "#fff", padding: "1rem 2rem" }}>
        <Title level={3} style={{ color: darkMode ? "#fff" : undefined, margin: 0 }}>
          របាយការណ៍ហេដ្ឋារចនាសម្ព័ន្ធសាលារៀន
        </Title>
      </Header>

      <Content style={{ fontFamily: "'Kantumruy Pro', sans-serif" }}>
        <div className="mx-auto">
          <Card bordered style={{ background: darkMode ? "#1e293b" : "#fff" }}>
            {!isTouched && (
              <Alert
                message="សូមជ្រើសរើសទិន្នន័យសម្រាប់បំពេញ របាយការណ៍ហេដ្ឋារចនាសម្ព័ន្ធសាលារៀន"
                type="warning"
                showIcon
                className="mb-6"
              />
            )}

            <Divider />

            <Space direction="vertical" size="middle" style={{ width: "100%" }}>
              {infrastructureItemsData.map((item) => (
                <InfrastructureItemRow
                  key={item.id}
                  item={item}
                  formData={formData}
                  handleChange={handleChange}
                  resolvedTheme={resolvedTheme}
                  errors={errors}
                />
              ))}
            </Space>

            <Divider />

            <ButtonsPanel
              isFormComplete={isFormComplete()}
              onSubmit={handleSubmit}
              onReset={handleReset}
              darkMode={darkMode}
            />
          </Card>
        </div>
      </Content>
    </Layout>
  );
};

export default SchoolInfrastructure;
