
import React, { useEffect, useState } from "react";
import {
  Form,
  Button,
  message,
  Row,
  Col,
  Card,
  Typography,
  Space,
  Alert,
} from "antd";
import { getAllSchool } from "../../api/schoolServices";

const { Text } = Typography;

interface School {
  id: number;
  commune_id: number;
  school_id: string;
  name: string;
  director_name?: string | null;
  director_gender?: boolean | number | null;
  director_number?: string | null;
  shift_time?: "morning" | "afternoon" | "full_day" | null;
  latitude?: number | null;
  longitude?: number | null;
  coordinates?: string | null;
  commune?: {
    id: number;
    district_id: number;
    name: string;
    description?: string | null;
  };
}

const genderMap: Record<string, string> = {
  "true": "ស្រី",
  "false": "ប្រុស",
  "0": "ប្រុស",
  "1": "ស្រី",
};

const shiftTimeMap = {
  morning: "ព្រឹក",
  afternoon: "រសៀល",
  full_day: "ពេញថ្ងៃ",
};

const SchoolInformation: React.FC = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [school, setSchool] = useState<School | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    const loadSchool = async () => {
      setLoading(true);
      setError(false);
      try {
        const response = await getAllSchool();
        
        const schools = response.data?.schools;
        if (schools && schools.length > 0) {
          setSchool(schools[0]); // pick first school or whatever you want
          form.setFieldsValue(schools[0]);
        } else {
          setError(true);
          message.error("No school data found");
        }
      } catch (err) {
        setError(true);
        message.error("មិនអាចទាញយកព័ត៌មានសាលា");
      } finally {
        setLoading(false);
      }
    };
    loadSchool();
  }, [form]);

  // fallback with null for non-string fields
  const displayData: School = school || {
    id: 0,
    commune_id: null,
    school_id: null,
    name: null,
    director_name: null,
    director_gender: null,
    director_number: null,
    shift_time: null,
    latitude: null,
    longitude: null,
    coordinates: null,
  };

  return (
    <Card
      title="ព័ត៌មានសាលារៀន"
      style={{ width: "100%", margin: "auto" }}
      extra={
        editMode ? (
          <Space>
            <Button
              onClick={() => {
                form.resetFields();
                setEditMode(false);
              }}
              disabled={loading}
            >
              បោះបង់
            </Button>
            <Button type="primary" onClick={() => form.submit()} loading={loading}>
              រក្សាទុក
            </Button>
          </Space>
        ) : (
          <Button type="primary" onClick={() => setEditMode(true)} disabled={loading || error}>
            កែប្រែ
          </Button>
        )
      }
    >
      {error && (
        <Alert
          type="error"
          message="មិនអាចទាញយកព័ត៌មានសាលា បន្ទាន់ សូមព្យាយាមម្តងទៀត"
          style={{ marginBottom: 16 }}
        />
      )}

      {editMode ? (
        <Form form={form} layout="vertical" initialValues={school || {}}>
          {/* Your form inputs here */}
          {/* For brevity, you can copy your existing form inputs */}
          {/* Remember to keep form.Item names matching your School keys */}
        </Form>
      ) : (
        <div>
          <Row gutter={[16, 12]}>
            <Col span={12}>
              <Text strong>Commune:</Text> {displayData.commune?.name ?? "-"}
            </Col>
            <Col span={12}>
              <Text strong>School ID:</Text> {displayData.school_id ?? "-"}
            </Col>
            <Col span={24}>
              <Text strong>School Name:</Text> {displayData.name ?? "-"}
            </Col>

            <Col span={12}>
              <Text strong>ឈ្មោះនាយក/នាយិកា:</Text> {displayData.director_name ?? "-"}
            </Col>

            <Col span={12}>
              <Text strong>ភេទ:</Text>{" "}
              {displayData.director_gender !== null && displayData.director_gender !== undefined
                ? genderMap[String(displayData.director_gender)] || "-"
                : "-"}
            </Col>

            <Col span={12}>
              <Text strong>លេខទូរស័ព្ទនាយក/នាយិកា:</Text> {displayData.director_number ?? "-"}
            </Col>

            <Col span={12}>
              <Text strong>ម៉ោងបង្រៀន:</Text>{" "}
              {displayData.shift_time ? shiftTimeMap[displayData.shift_time] : "-"}
            </Col>

            <Col span={12}>
              <Text strong>រយៈទទឹង (Latitude):</Text> {displayData.latitude ?? "-"}
            </Col>

            <Col span={12}>
              <Text strong>រយៈបណ្តោយ (Longitude):</Text> {displayData.longitude ?? "-"}
            </Col>

            <Col span={24}>
              <Text strong>Coordinates:</Text> {displayData.coordinates ?? "-"}
            </Col>
          </Row>
        </div>
      )}
    </Card>
  );
};

export default SchoolInformation;
