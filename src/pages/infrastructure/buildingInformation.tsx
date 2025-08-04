// 2 chevon right and down icons for collapse  are hit show click on----------------------------
import React, { useEffect, useState } from "react";
import {
  Card,
  Form,
  InputNumber,
  Typography,
  Radio,
  Divider,
  Button,
  Collapse,
  message, // Import message for alerts
} from "antd";
import { CaretRightOutlined, CaretDownOutlined } from '@ant-design/icons'; // Import icons for custom expand icon

const { Title } = Typography;
const { Panel } = Collapse;

// Data for building types
const buildingTypes = [
  {
    key: "concrete",
    label: "បេតុង ប្រក់ក្បឿង/សង្កសី (ចំនួនអគារ និងបន្ទប់)",
  },
  {
    key: "wood",
    label: "ឈើ ប្រក់ក្បឿង/សង្កសី (ចំនួនអគារ និងបន្ទប់)",
  },
  {
    key: "workshop",
    label: "រោងដោល (ចំនួនអគារ និងបន្ទប់)",
  },
];

// Data for floor types
const floorTypes = [
  { value: "ground", label: "ជាន់ផ្ទាល់ដី" },
  { value: "one", label: "១ជាន់" },
  { value: "two", label: "២ជាន់" },
  { value: "more", label: "លើស ២ ជាន់" },
];

// Data for study status types
const studyStatusTypes = [
  {
    key: "concrete",
    label: "បេតុង ប្រក់ក្បឿង/សង្កសី",
  },
  {
    key: "wood",
    label: "ឈើ ប្រក់ក្បឿង/សង្កសី",
  },
  {
    key: "workshop",
    label: "រោងដោល",
  },
];

// Component for selecting floor type
const FloorTypeCheckboxGroup = ({ namePath }: { namePath: any[] }) => (
  <Form.Item
    name={namePath}
    // Rule to ensure a radio button is selected
    rules={[{ required: true, message: "សូមជ្រើសរើសប្រភេទជាន់" }]}
    style={{ margin: 0 }}
  >
    <Radio.Group>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(2, max-content)",
          gap: "8px 16px",
        }}
      >
        {floorTypes.map((floor) => (
          <Radio key={floor.value} value={floor.value}>
            {floor.label}
          </Radio>
        ))}
      </div>
    </Radio.Group>
  </Form.Item>
);

// StudyStatusForm component
const StudyStatusForm: React.FC = () => {
  const [form] = Form.useForm();
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [studyStatusTotals, setStudyStatusTotals] = useState({
    good: 0,
    average: 0,
    poor: 0,
    damaged: 0,
  });

  const studyStatus = Form.useWatch("studyStatus", form);

  useEffect(() => {
    form.setFieldsValue({
      studyStatus: studyStatusTypes.map(() => ({
        good: 0,
        average: 0,
        poor: 0,
        damaged: 0,
      })),
    });
  }, [form]);

  useEffect(() => {
    if (studyStatus) {
      const total = studyStatus.reduce(
        (acc: any, cur: any) => {
          acc.good += Number(cur?.good || 0);
          acc.average += Number(cur?.average || 0);
          acc.poor += Number(cur?.poor || 0);
          acc.damaged += Number(cur?.damaged || 0);
          return acc;
        },
        { good: 0, average: 0, poor: 0, damaged: 0 }
      );
      setStudyStatusTotals(total);
    }
  }, [studyStatus]);

  const onFinish = (values: any) => {
    console.log("📊 Submitted Study Status values:", values);
    console.log("📊 Study status totals:", studyStatusTotals);

    if (!isSubmitted) {
      setIsSubmitted(true);
      message.success("បញ្ជូនស្ថានភាពអាគារសិក្សាបានជោគជ័យ");
    } else {
      message.success("ធ្វើបច្ចុប្បន្នភាពស្ថានភាពអាគារសិក្សាបានជោគជ័យ");
    }
  };

  return (
    <Form form={form} layout="vertical" autoComplete="off" onFinish={onFinish}>
      <table style={{ width: "100%", borderCollapse: "collapse" }} border={1}>
        <thead style={{ backgroundColor: "#e5e8f3ff", textAlign: "center" }}>
          <tr>
            <th style={{ padding: 8 }}>ប្រភេទអាគារសិក្សា</th>
            <th style={{ padding: 8 }}>ចំនួនអគារល្អ</th>
            <th style={{ padding: 8 }}>ចំនួនអគារមធ្យម</th>
            <th style={{ padding: 8 }}>ចំនួនអគារអន់</th>
            <th style={{ padding: 8 }}>ចំនួនអគារខូច</th>
          </tr>
        </thead>
        <tbody>
          {studyStatusTypes.map((type, idx) => (
            <tr key={type.key} style={{ textAlign: "center" }}>
              <td style={{ padding: 8, textAlign: "left" }}>{type.label}</td>
              <td style={{ padding: 8 }}>
                <Form.Item
                  name={["studyStatus", idx, "good"]}
                  rules={[{ required: true, message: "សូមបញ្ចូលចំនួនអគារល្អ" }]}
                  style={{ margin: 0 }}
                >
                  <InputNumber placeholder="ចំនួនអគារល្អ" min={0} max={200} style={{ width: "100%" }} />
                </Form.Item>
              </td>
              <td style={{ padding: 8 }}>
                <Form.Item
                  name={["studyStatus", idx, "average"]}
                  rules={[{ required: true, message: "សូមបញ្ចូលចំនួនអគារមធ្យម" }]}
                  style={{ margin: 0 }}
                >
                  <InputNumber placeholder="ចំនួនអគារមធ្យម" min={0} max={200} style={{ width: "100%" }} />
                </Form.Item>
              </td>
              <td style={{ padding: 8 }}>
                <Form.Item
                  name={["studyStatus", idx, "poor"]}
                  rules={[{ required: true, message: "សូមបញ្ចូលចំនួនអគារអន់" }]}
                  style={{ margin: 0 }}
                >
                  <InputNumber placeholder="ចំនួនអគារអន់" min={0} max={200} style={{ width: "100%" }} />
                </Form.Item>
              </td>
              <td style={{ padding: 8 }}>
                <Form.Item
                  name={["studyStatus", idx, "damaged"]}
                  rules={[{ required: true, message: "សូមបញ្ចូលចំនួនអគារខូច" }]}
                  style={{ margin: 0 }}
                >
                  <InputNumber placeholder="ចំនួនអគារខូច" min={0} max={200} style={{ width: "100%" }} />
                </Form.Item>
              </td>
            </tr>
          ))}
          <tr style={{ backgroundColor: "#e5e8f3ff", fontWeight: "bold", textAlign: "center" }}>
            <td style={{ padding: 8, textAlign: "right" }}>ចំនួនអាគារសរុប</td>
            <td style={{ padding: 8 }}>{studyStatusTotals.good}</td>
            <td style={{ padding: 8 }}>{studyStatusTotals.average}</td>
            <td style={{ padding: 8 }}>{studyStatusTotals.poor}</td>
            <td style={{ padding: 8 }}>{studyStatusTotals.damaged}</td>
          </tr>
        </tbody>
      </table>
      <Form.Item style={{ marginTop: 24 }}>
        <Button
          type="primary"
          htmlType="submit"
          size="large"
          style={{ width: 120 }}
        >
          {isSubmitted ? "ធ្វើបច្ចុប្បន្នភាព" : "បញ្ជូន"}
        </Button>
      </Form.Item>
    </Form>
  );
};


// Main component for Building Information Form
const BuildingInformation: React.FC = () => {
  const [form] = Form.useForm(); // Ant Design form instance
  const [isBuildingInfoSubmitted, setIsBuildingInfoSubmitted] = useState(false); // State to track if building info has been submitted

  // State for building totals
  const [buildingTotals, setBuildingTotals] = useState({
    buildingCount: 0,
    classroomCount: 0,
    totalRoomCount: 0,
  });

  // Watch for changes in building information fields
  const buildingInfo = Form.useWatch("buildingInfo", form);

  // Initialize form fields on component mount
  useEffect(() => {
    form.setFieldsValue({
      buildingInfo: buildingTypes.map(() => ({
        floorTypes: undefined, // Ensure radio button is not pre-selected
        buildingCount: 0,
        classroomCount: 0,
        totalRoomCount: 0,
      })),
    });
  }, [form]);

  // Calculate building totals whenever buildingInfo changes
  useEffect(() => {
    if (buildingInfo) {
      const total = buildingInfo.reduce(
        (acc: any, cur: any) => {
          acc.buildingCount += Number(cur?.buildingCount || 0);
          acc.classroomCount += Number(cur?.classroomCount || 0);
          acc.totalRoomCount += Number(cur?.totalRoomCount || 0);
          return acc;
        },
        { buildingCount: 0, classroomCount: 0, totalRoomCount: 0 }
      );
      setBuildingTotals(total);
    }
  }, [buildingInfo]);

  // Handle building information form submission
  const onBuildingInfoFinish = (values: any) => {
    console.log("✅ Submitted Building Information values:", values);
    console.log("🏢 Building totals:", buildingTotals);

    if (!isBuildingInfoSubmitted) {
      setIsBuildingInfoSubmitted(true); // Set to true after first submission
      message.success("បញ្ជូនព័ត៌មានអាគារបានជោគជ័យ"); // Show submit success message
    } else {
      message.success("ធ្វើបច្ចុប្បន្នភាពព័ត៌មានអាគារបានជោគជ័យ"); // Show update success message
    }
  };

  return (
    <Card style={{
  maxWidth: 1100,
  margin: "auto",
  background: "#fafafa",
  fontFamily: "'Kantumruy Pro', 'Khmer OS', sans-serif",
  padding: 24,
}}
>
      {/* Main Title of the Card */}
      <Title level={4} style={{ color: "#096dd9" }}>
        ព័ត៌មានអាគារ
      </Title>

      {/* Collapsible section for 'ព័ត៌មានអាគារ (តាមប្រភេទ)' - Building Information by Type */}
      {/* This section now uses Ant Design Collapse and Panel to hide/show its content */}
      <Collapse
        bordered={false}
        // Custom expand icon: CaretRightOutlined when collapsed, CaretDownOutlined when expanded
        expandIcon={({ isActive }) => (isActive ? <CaretDownOutlined style={{ fontSize: '24px' }} /> : <CaretRightOutlined style={{ fontSize: '24px' }} />)}
        className="site-collapse-custom-collapse"
        style={{ marginTop: 24 }}
        // Removed defaultActiveKey to make it collapsed by default
      >
        <Panel
          header={
            // Divider for the header, consistent with the other section
            <Divider orientation="left" style={{ color: "#1890ff", fontWeight: 600, margin: 0 }}>
              ព័ត៌មានអាគារ (តាមប្រភេទ)<span style={{ color: "red" }}> *</span>
            </Divider>
          }
          key="building-info" // Unique key for this panel
          showArrow={true} // Ensures the chevron arrow is always visible
          style={{ border: 'none' }} // Removes border around the panel
        >
          {/* Form for Building Information details */}
          <Form form={form} layout="vertical" autoComplete="off" onFinish={onBuildingInfoFinish}>
            <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: 24 }} border={1}>
              <thead style={{ backgroundColor: "#e5e8f3ff", textAlign: "center" }}>
                <tr>
                  <th style={{ padding: 8 }}>ប្រភេទអាគារសិក្សា</th>
                  <th style={{ padding: 8 }}>ប្រភេទជាន់នៃអគារ</th>
                  <th style={{ padding: 8 }}>ចំនួនអគារ</th>
                  <th style={{ padding: 8 }}>ចំនួនបន្ទប់រៀន</th>
                  <th style={{ padding: 8 }}>ចំនួនបន្ទប់សរុប</th>
                </tr>
              </thead>
              <tbody>
                {buildingTypes.map((type, idx) => (
                  <tr key={type.key} style={{ textAlign: "center" }}>
                    <td style={{ padding: 8, textAlign: "left" }}>{type.label}</td>
                    <td style={{ padding: 8, textAlign: "left" }}>
                      {/* Only the first row has the floor type selection */}
                      {idx === 0 ? (
                        <FloorTypeCheckboxGroup namePath={["buildingInfo", idx, "floorTypes"]} />
                      ) : null}
                    </td>
                    <td style={{ padding: 8 }}>
                      <Form.Item
                        name={["buildingInfo", idx, "buildingCount"]}
                        rules={[{ required: true, message: "សូមបញ្ចូលចំនួនអគារ" }]}
                        style={{ margin: 0 }}
                      >
                        <InputNumber placeholder="បញ្ចូលចំនួនអគារ" min={0} max={200} style={{ width: "100%" }} />
                      </Form.Item>
                    </td>
                    <td style={{ padding: 8 }}>
                      <Form.Item
                        name={["buildingInfo", idx, "classroomCount"]}
                        rules={[{ required: true, message: "សូមបញ្ចូលចំនួនបន្ទប់រៀន" }]}
                        style={{ margin: 0 }}
                      >
                        <InputNumber placeholder="បញ្ចូលចំនួនបន្ទប់រៀន" min={0} max={200} style={{ width: "100%" }} />
                      </Form.Item>
                    </td>
                    <td style={{ padding: 8 }}>
                      <Form.Item
                        name={["buildingInfo", idx, "totalRoomCount"]}
                        rules={[{ required: true, message: "សូមបញ្ចូលចំនួនបន្ទប់សរុប" }]}
                        style={{ margin: 0 }}
                      >
                        <InputNumber placeholder="ចំនួនបន្ទប់សរុប" min={0} max={200} style={{ width: "100%" }} />
                      </Form.Item>
                    </td>
                  </tr>
                ))}
                <tr style={{ backgroundColor: "#e5e8f3ff", fontWeight: "bold", textAlign: "center" }}>
                  <td style={{ padding: 8, textAlign: "right" }}>ចំនួនអគារសរុប</td>
                  <td />
                  <td style={{ padding: 8 }}>{buildingTotals.buildingCount}</td>
                  <td style={{ padding: 8 }}>{buildingTotals.classroomCount}</td>
                  <td style={{ padding: 8 }}>{buildingTotals.totalRoomCount}</td>
                </tr>
              </tbody>
            </table>

            <Form.Item style={{ marginTop: 24 }}>
              <Button
                type="primary"
                htmlType="submit" // This makes the button trigger form submission
                size="large"
                style={{ width: 120 }}
              >
                {isBuildingInfoSubmitted ? "ធ្វើបច្ចុប្បន្នភាព" : "បញ្ជូន"} {/* Button text changes based on submission status */}
              </Button>
            </Form.Item>
          </Form>
        </Panel>
      </Collapse>


      {/* Collapsible section for 'ស្ថានភាពអាគារសិក្សា' - Study Status of Buildings */}
      {/* This section also uses Ant Design Collapse and Panel for its content */}
      <Collapse
        bordered={false}
        // Custom expand icon: CaretRightOutlined when collapsed, CaretDownOutlined when expanded
        expandIcon={({ isActive }) => (isActive ? <CaretDownOutlined style={{ fontSize: '24px' }} /> : <CaretRightOutlined style={{ fontSize: '24px' }} />)}
        className="site-collapse-custom-collapse"
        style={{ marginTop: 24 }}
      >
        <Panel
          header={
            // Divider for the header, consistent with the first section
            <Divider orientation="left" style={{ color: "#1890ff", fontWeight: 600, margin: 0 }}>
              ស្ថានភាពអាគារសិក្សា <span style={{ color: "red" }}>*</span>
            </Divider>
          }
          key="study-status" // Unique key for this panel
          showArrow={true} // Ensures the chevron arrow is always visible
          style={{ border: 'none' }} // Removes border around the panel
        >
          <StudyStatusForm /> {/* Renders the separate StudyStatusForm component here */}
        </Panel>
      </Collapse>
    </Card>
  );
};

export default BuildingInformation;
