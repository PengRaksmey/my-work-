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
  Input,
  Select,
} from "antd";
import { getAllSchool, updateSchool } from "../../api/schoolServices";

const { Text } = Typography;
const { Option } = Select;

interface School {
  id: number;
  commune_id: number | null;
  school_id: string | null;
  name: string | null;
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
    district?: {
      id: number;
      province_id: number;
      name: string;
      province?: {
        id: number;
        name: string;
        region?: {
          id: number;
          name: string;
        };
      };
    };
  };
}


const genderMap: Record<string, string> = {
  "true": "ស្រី",
  "false": "ប្រុស",
  "0": "ប្រុស",
  "1": "ស្រី",
};

const shiftTimeMap: Record<string, string> = {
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
  const [mapUrl, setMapUrl] = useState("");

  useEffect(() => {
    const lat = form.getFieldValue("latitude");
    const lng = form.getFieldValue("longitude");
    const coords = form.getFieldValue("coordinates") || (lat && lng ? `${lat},${lng}` : "");
    if (coords) {
      setMapUrl(`https://www.google.com/maps?q=${coords}&z=15&output=embed`);
    }
  }, [form.getFieldValue("latitude"), form.getFieldValue("longitude"), form.getFieldValue("coordinates")]);

  useEffect(() => {
    loadSchool();
  }, []);

  const loadSchool = async () => {
    setLoading(true);
    setError(false);
    try {
      const response = await getAllSchool();
      const schools = response.data?.schools;
      if (schools && schools.length > 0) {
        setSchool(schools[0]);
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

  const handleSave = async (values: any) => {
    if (!school) return;
    setLoading(true);
    try {
      const { commune_id, school_id, name, ...allowedFields } = values; // remove the display-only ones
      await updateSchool(school.id, allowedFields);
      message.success("បានរក្សាទុកដោយជោគជ័យ");
      setEditMode(false);
      loadSchool();
    } catch (err) {
      message.error("រក្សាទុកបរាជ័យ");
    } finally {
      setLoading(false);
    }
  };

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
          <Button
            type="primary"
            onClick={() => setEditMode(true)}
            disabled={loading || error}
          >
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
        <Form
          form={form}
          layout="vertical"
          initialValues={school || {}}
          onFinish={handleSave}
        >
          <Row gutter={16}>
  
            <Col span={12}>
              <Form.Item name="school_id" label="School ID">
                <Input disabled />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item name="name" label="School Name">
                <Input disabled />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item name="director_name" label="ឈ្មោះនាយក/នាយិកា">
                <Input />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item name="director_gender" label="ភេទ">
                <Select allowClear>
                  <Option value={0}>ប្រុស</Option>
                  <Option value={1}>ស្រី</Option>
                </Select>
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item name="director_number" label="លេខទូរស័ព្ទ">
                <Input />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item name="shift_time" label="ម៉ោងបង្រៀន">
                <Select allowClear>
                  <Option value="morning">ព្រឹក</Option>
                  <Option value="afternoon">រសៀល</Option>
                  <Option value="full_day">ពេញថ្ងៃ</Option>
                </Select>
              </Form.Item>
            </Col>
              <Col span={24} style={{ marginBottom: 16 }}>
              <Button
                type="primary"
                onClick={() => {
                  if (navigator.geolocation) {
                    navigator.geolocation.getCurrentPosition(
                      (pos) => {
                        const lat = pos.coords.latitude;
                        const lng = pos.coords.longitude;
                        form.setFieldsValue({
                          latitude: lat,
                          longitude: lng,
                          coordinates: `${lat}, ${lng}`,
                        });
                      },
                      () => {
                        alert("Unable to fetch location");
                      }
                    );
                  } else {
                    alert("Geolocation is not supported by your browser");
                  }
                }}
              >
                Get My Location
              </Button>
            </Col>

            <Col span={12}>
              <Form.Item name="latitude" label="រយៈទទឹង (Latitude)">
                <Input type="number" placeholder="Ex: 11.562108" />
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item name="longitude" label="រយៈបណ្តោយ (Longitude)">
                <Input type="number" placeholder="Ex: 104.888535" />
              </Form.Item>
            </Col>

          

            <Col span={24}>
              <Form.Item name="coordinates" label="Coordinates">
                <Input placeholder="Ex: 11.562108, 104.888535" />
              </Form.Item>
            </Col>
            <Col span={24}>
            <iframe
              id="mapPreview"
              width="100%"
              height="300"
              style={{ border: 0 }}
              loading="lazy"
              allowFullScreen
              referrerPolicy="no-referrer-when-downgrade"
              src={mapUrl}
            ></iframe>
        </Col>
        </Row>
      </Form>

      ) : (
        <div>
          <Row gutter={[16, 12]}>
            <Col span={12}>
          <Text strong>Region:</Text> {displayData.commune?.district?.province?.region?.name ?? "-"}
            </Col>
            <Col span={12}>
              <Text strong>Province:</Text> {displayData.commune?.district?.province?.name ?? "-"}
            </Col>
            <Col span={12}>
              <Text strong>District:</Text> {displayData.commune?.district?.name ?? "-"}
            </Col>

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
            <Col span={24}>
              <iframe
                id="mapPreview"
                width="100%"
                height="500"
                style={{ border: 0 }}
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
                src={mapUrl}
              ></iframe>
            </Col>
          </Row>
        </div>
      )}
    </Card>
  );
};

export default SchoolInformation;
