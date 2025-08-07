import React, { useEffect, useState } from "react";
import { Form, InputNumber, Typography, Radio, Button, message } from "antd";
import BuildingInformationTable from "../components/BuildingInformationTable";

const { Title } = Typography;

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

const floorTypes = [
  { value: "ground", label: "ជាន់ផ្ទាល់ដី" },
  { value: "one", label: "១ជាន់" },
  { value: "two", label: "២ជាន់" },
  { value: "more", label: "លើស ២ ជាន់" },
];

// FloorTypeCheckboxGroup is only used in BuildingInsert, defined here:
const FloorTypeCheckboxGroup = ({ namePath }: { namePath: any[] }) => (
  <Form.Item
    name={namePath}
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

const BuildingInsert: React.FC = () => {
  const [form] = Form.useForm();
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [totals, setTotals] = useState({
    buildingCount: 0,
    classroomCount: 0,
    totalRoomCount: 0,
  });

  const buildingInfo = Form.useWatch("buildingInfo", form);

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
      setTotals(total);
    }
  }, [buildingInfo]);

  const onFinish = (values: any) => {
    const allZero = values.buildingInfo.every(
      (b: any) => b.totalRoomCount === 0
    );

    if (allZero) {
      message.warning("សូមបញ្ចូលទិន្នន័យយ៉ាងតិចមួយសម្រាប់ព័ត៌មានអាគារ។");
      return;
    }

    if (!isSubmitted) {
      setIsSubmitted(true);
      message.success("បញ្ជូនព័ត៌មានអាគារបានជោគជ័យ");
    } else {
      message.success("ធ្វើបច្ចុប្បន្នភាពព័ត៌មានអាគារបានជោគជ័យ");
    }
  };

  return (
    <>
      <Title level={4} style={{ color: "#096dd9", paddingLeft: 24 }}>
        ព័ត៌មានអាគារ
      </Title>

      <Form form={form} layout="vertical" autoComplete="off" onFinish={onFinish}>
        <table className="w-full border-collapse mb-6" border={1}>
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
                  {idx === 0 && (
                    <FloorTypeCheckboxGroup
                      namePath={["buildingInfo", idx, "floorTypes"]}
                    />
                  )}
                </td>
                <td style={{ padding: 8 }}>
                  <Form.Item
                    name={["buildingInfo", idx, "buildingCount"]}
                    rules={[{ required: true, message: "សូមបញ្ចូលចំនួនអគារ" }]}
                    style={{ margin: 0 }}
                  >
                    <InputNumber
                      placeholder="បញ្ចូលចំនួនអគារ"
                      min={0}
                      max={200}
                      style={{ width: "100%" }}
                      required
                    />
                  </Form.Item>
                </td>
                <td style={{ padding: 8 }}>
                  <Form.Item
                    name={["buildingInfo", idx, "classroomCount"]}
                    rules={[{ required: true, message: "សូមបញ្ចូលចំនួនបន្ទប់រៀន" }]}
                    style={{ margin: 0 }}
                  >
                    <InputNumber
                      placeholder="បញ្ចូលចំនួនបន្ទប់រៀន"
                      min={0}
                      max={200}
                      style={{ width: "100%" }}
                    />
                  </Form.Item>
                </td>
                <td style={{ padding: 8 }}>
                  <Form.Item
                    name={["buildingInfo", idx, "totalRoomCount"]}
                    rules={[{ required: true, message: "សូមបញ្ចូលចំនួនបន្ទប់សរុប" }]}
                    style={{ margin: 0 }}
                  >
                    <InputNumber
                      placeholder="ចំនួនបន្ទប់សរុប"
                      min={0}
                      max={200}
                      style={{ width: "100%" }}
                    />
                  </Form.Item>
                </td>
              </tr>
            ))}
            <tr
              style={{
                backgroundColor: "#e5e8f3ff",
                fontWeight: "bold",
                textAlign: "center",
              }}
            >
              <td style={{ padding: 8, textAlign: "right" }}>ចំនួនអគារសរុប</td>
              <td />
              <td style={{ padding: 8 }}>{totals.buildingCount}</td>
              <td style={{ padding: 8 }}>{totals.classroomCount}</td>
              <td style={{ padding: 8 }}>{totals.totalRoomCount}</td>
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
      <BuildingInformationTable/>
    </>
  );
};

export default BuildingInsert;
