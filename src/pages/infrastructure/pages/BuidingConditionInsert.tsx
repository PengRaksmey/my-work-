import React, { useEffect, useState } from "react";
import { Form, InputNumber, Typography, Button, message } from "antd";
import BuildingConditionTable from "../components/BuildingConditionTable";
import { storeBuildingCondition } from "../../../api/buildingcondition";

const { Title } = Typography;

const studyStatusTypes = [
  { key: "1", label: "បេតុង ប្រក់ក្បឿង/សង្កសី" },
  { key: "2", label: "ឈើ ប្រក់ក្បឿង/សង្កសី" },
  { key: "3", label: "រោងដោល" },
];

const BuildingConditionInsert: React.FC = () => {
  const [form] = Form.useForm();
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [totals, setTotals] = useState({
    good: 0,
    average: 0,
    poor: 0,
    damaged: 0,
  });

  const studyStatus = Form.useWatch("studyStatus", form);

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
      setTotals(total);
    }
  }, [studyStatus]);

//   const onFinish = (values: any) => {
//     const allZero = values.studyStatus.every(
//       (status: any) =>
//         status.good === 0 &&
//         status.average === 0 &&
//         status.poor === 0 &&
//         status.damaged === 0
//     );

//     if (allZero) {
//       message.warning(
//         "សូមបញ្ចូលទិន្នន័យយ៉ាងតិចមួយសម្រាប់ស្ថានភាពអាគារសិក្សា។"
//       );
//       return;
//     }

//     if (!isSubmitted) {
//       setIsSubmitted(true);
//       message.success("បញ្ជូនស្ថានភាពអាគារសិក្សាបានជោគជ័យ");
//     } else {
//       message.success("ធ្វើបច្ចុប្បន្នភាពស្ថានភាពអាគារសិក្សាបានជោគជ័យ");
//     }
//   };
    const onFinish = async (values: any) => {
    const allZero = values.studyStatus.every(
        (status: any) =>
        status.good === 0 &&
        status.average === 0 &&
        status.poor === 0 &&
        status.damaged === 0
    );

    if (allZero) {
        message.warning(
        "សូមបញ្ចូលទិន្នន័យយ៉ាងតិចមួយសម្រាប់ស្ថានភាពអាគារសិក្សា។"
        );
        return;
    }

    // Map form data to API format
    const payload = values.studyStatus.map((status: any, index: number) => ({
        building_type_id: studyStatusTypes[index].key,
        good: Number(status.good || 0),
        normal: Number(status.average || 0),
        bad: Number(status.poor || 0),
        broken: Number(status.damaged || 0),
    }));

    console.log("Payload:", payload);

    try {
        await storeBuildingCondition(payload);

        if (!isSubmitted) {
        setIsSubmitted(true);
        message.success("បញ្ជូនស្ថានភាពអាគារសិក្សាបានជោគជ័យ");
        } else {
        message.success("ធ្វើបច្ចុប្បន្នភាពស្ថានភាពអាគារសិក្សាបានជោគជ័យ");
        }
    } catch (error) {
        console.error("Store building condition error:", error);
        message.error("មានបញ្ហាក្នុងការបញ្ជូនទិន្នន័យ!");
    }
    };


  return (
    <>
      <Title level={4} style={{ color: "#096dd9", paddingLeft: 24 }}>
        ស្ថានភាពអាគារសិក្សា
      </Title>

      <Form form={form} layout="vertical" autoComplete="off" onFinish={onFinish}>
        <table className="w-full border-collapse mb-6" border={1}>
          <thead
            style={{ backgroundColor: "#d0d5e6ff", textAlign: "center" }}
          >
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
                    <InputNumber
                      placeholder="ចំនួនអគារល្អ"
                      min={0}
                      max={200}
                      style={{ width: "100%" }}
                    />
                  </Form.Item>
                </td>
                <td style={{ padding: 8 }}>
                  <Form.Item
                    name={["studyStatus", idx, "average"]}
                    rules={[{ required: true, message: "សូមបញ្ចូលចំនួនអគារមធ្យម" }]}
                    style={{ margin: 0 }}
                  >
                    <InputNumber
                      placeholder="ចំនួនអគារមធ្យម"
                      min={0}
                      max={200}
                      style={{ width: "100%" }}
                    />
                  </Form.Item>
                </td>
                <td style={{ padding: 8 }}>
                  <Form.Item
                    name={["studyStatus", idx, "poor"]}
                    rules={[{ required: true, message: "សូមបញ្ចូលចំនួនអគារអន់" }]}
                    style={{ margin: 0 }}
                  >
                    <InputNumber
                      placeholder="ចំនួនអគារអន់"
                      min={0}
                      max={200}
                      style={{ width: "100%" }}
                    />
                  </Form.Item>
                </td>
                <td style={{ padding: 8 }}>
                  <Form.Item
                    name={["studyStatus", idx, "damaged"]}
                    rules={[{ required: true, message: "សូមបញ្ចូលចំនួនអគារខូច" }]}
                    style={{ margin: 0 }}
                  >
                    <InputNumber
                      placeholder="ចំនួនអគារខូច"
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
              <td style={{ padding: 8, textAlign: "right" }}>ចំនួនអាគារសរុប</td>
              <td style={{ padding: 8 }}>{totals.good}</td>
              <td style={{ padding: 8 }}>{totals.average}</td>
              <td style={{ padding: 8 }}>{totals.poor}</td>
              <td style={{ padding: 8 }}>{totals.damaged}</td>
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
      <BuildingConditionTable/>
    </>
  );
};

export default BuildingConditionInsert;
