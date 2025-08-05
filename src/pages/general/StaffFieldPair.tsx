import React from "react";
import { Form, InputNumber } from "antd";

interface StaffFieldPairProps {
  label: string;
  totalName: string;
  femaleName: string;
  form: any;
  resolvedTheme: string;
}


const StaffFieldPair: React.FC<StaffFieldPairProps> = ({
  label,
  totalName,
  femaleName,
  form,
  resolvedTheme,
}) => {
  const validateFemale = (_: any, value: number) => {
    const total = form.getFieldValue(totalName);
    if (value == null || total == null) return Promise.resolve();
    return value > total
      ? Promise.reject(new Error("ចំនួនស្រីមិនអាចលើសពីចំនួនសរុបបានទេ"))
      : Promise.resolve();
  };

  return (
    <div
      style={{
        marginBottom: 16,
        padding: 18,
        border: resolvedTheme === "dark" ? "1px solid #555" : "1px solid #ccc",
        borderRadius: 6,
        background: resolvedTheme === "dark" ? "#111" : "#fafafa",
      }}
    >
      <label
        style={{
          display: "block",
          marginBottom: 6,
          fontWeight: 500,
          color: resolvedTheme === "dark" ? "#fff" : "#222",
        }}
      >
        {label}
      </label>

      <div style={{ marginBottom: 8 }}>
        <Form.Item
          name={totalName}
          rules={[
            { required: true, message: "សូមបញ្ចូលចំនួនសរុប" },
            { type: "number", min: 0, message: "ត្រូវតែជាចំនួនអវិជ្ជមាន" },
          ]}
        >
          <InputNumber
            min={0}
            placeholder="សរុប"
            style={{
              width: "100%",
              padding: "8px",
              margin: "4px 0",
              background: resolvedTheme === "dark" ? "#222" : "#fff",
              color: resolvedTheme === "dark" ? "#fff" : "#222",
              borderColor: resolvedTheme === "dark" ? "#555" : "#d9d9d9",
            }}
            onChange={() => form.validateFields([femaleName]).catch(() => {})}
          />
        </Form.Item>
      </div>

      <div>
        <Form.Item
          name={femaleName}
          rules={[
            { required: true, message: "សូមបញ្ចូលចំនួនស្រី" },
            { type: "number", min: 0, message: "ត្រូវតែជាចំនួនអវិជ្ជមាន" },
            { validator: validateFemale },
          ]}
        >
          <InputNumber
            min={0}
            placeholder="ស្រី"
            style={{
              width: "100%",
              padding: "8px",
              margin: "4px 0",
              background: resolvedTheme === "dark" ? "#222" : "#fff",
              color: resolvedTheme === "dark" ? "#fff" : "#222",
              borderColor: resolvedTheme === "dark" ? "#555" : "#d9d9d9",
            }}
            onChange={() => form.validateFields([femaleName]).catch(() => {})}
          />
        </Form.Item>
      </div>
    </div>
  );
};

export default StaffFieldPair;
