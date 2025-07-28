import React from "react";
import { Form, Input, InputNumber, Button, Typography, Alert } from "antd";

import { useAppSettings } from "../../contexts/useAppSettings";

const { Title } = Typography;

interface StaffData {
  totalStaff: number;
  totalStaffFemale: number;
  nonTeachingStaffTotal: number;
  nonTeachingStaffGirl: number;
  teachingStaffTotal: number;
  teachingStaffGirl: number;
  permanentTeacherTotal: number;
  permanentTeachertGirl: number;
  contractTeachersTotal: number;
  contractTeachersGirl: number;
  retiredContractTotal: number;
  retiredContractGirl: number;
  studentInternTotal: number;
  studentInternGirl: number;
  doubleShiftTotal: number;
  doubleShiftGirl: number;
  combinedClassTotal: number;
  combinedClassGirl: number;
  englishTeacherTotal: number;
  englishTeacherGirl: number;
  itTeacherTotal: number;
  itTeacherGirl: number;
  agricultureTeacherTotal: number;
  agricultureTeacherGirl: number;
  artTeacherTotal: number;
  artTeacherGirl: number;
  peTeacherTotal: number;
  peTeacherGirl: number;
}

const fieldDefinitions: {
  label: string;
  total: keyof StaffData;
  female: keyof StaffData;
}[] = [
  {
    label: "បុគ្គលិកសរុប / ស្រី",
    total: "totalStaff",
    female: "totalStaffFemale",
  },
  {
    label: "បុគ្គលិកមិនបង្រៀន / ស្រី",
    total: "nonTeachingStaffTotal",
    female: "nonTeachingStaffGirl",
  },
  {
    label: "គ្រូបង្រៀនសន្យា / ស្រី",
    total: "teachingStaffTotal",
    female: "teachingStaffGirl",
  },
  {
    label: "គ្រូបង្រៀំនកិច្ចសន្យា / ស្រី",
    total: "contractTeachersTotal",
    female: "contractTeachersGirl",
  },
  {
    label: "គ្រូបង្រៀនចូលនិវត្តន៍ / ស្រី",
    total: "retiredContractTotal",
    female: "retiredContractGirl",
  },
  {
    label: "គ្រូកិច្ចសន្យាជាសិស្ស/និស្សិត / ស្រី",
    total: "studentInternTotal",
    female: "studentInternGirl",
  },
  {
    label: "គ្រូបង្រៀនពីរថ្នាក់ពីរពេល / ស្រី",
    total: "doubleShiftTotal",
    female: "doubleShiftGirl",
  },
  {
    label: "គ្រូបង្រៀនថ្នាក់គួប / ស្រី",
    total: "combinedClassTotal",
    female: "combinedClassGirl",
  },
  {
    label: "គ្រូបង្រៀនភាសារអង់គ្លេស / ស្រី",
    total: "englishTeacherTotal",
    female: "englishTeacherGirl",
  },
  {
    label: "គ្រូបង្រៀនកុំព្យូទ័រ / ស្រី",
    total: "itTeacherTotal",
    female: "itTeacherGirl",
  },
  {
    label: "គ្រូបង្រៀនកសិកម្ម / ស្រី",
    total: "agricultureTeacherTotal",
    female: "agricultureTeacherGirl",
  },
  {
    label: "គ្រូបង្រៀនសិល្បៈ / ស្រី",
    total: "artTeacherTotal",
    female: "artTeacherGirl",
  },
  {
    label: "គ្រូបង្រៀនកីឡា / ស្រី",
    total: "peTeacherTotal",
    female: "peTeacherGirl",
  },
];

const TeacherInformation: React.FC = () => {
  const [form] = Form.useForm();
  const [submitSuccess, setSubmitSuccess] = React.useState(false);
  const { resolvedTheme } = useAppSettings();

  const onFinish = (values: StaffData) => {
    setSubmitSuccess(true);
    console.log("Submitted Data:", values);
    setTimeout(() => setSubmitSuccess(false), 3000);
    form.resetFields();
  };

  const validateFemale = (totalField: string, femaleField: string) => ({
    validator(_: any, value: number) {
      const total = form.getFieldValue(totalField);
      if (value === undefined || value === null) return Promise.resolve();
      if (total === undefined || total === null) return Promise.resolve();
      if (value > total) {
        return Promise.reject(new Error("ចំនួនស្រីមិនអាចលើសពីចំនួនសរុបបានទេ"));
      }
      return Promise.resolve();
    },
  });

  const renderFieldPair = (
    label: string,
    totalName: keyof StaffData,
    femaleName: keyof StaffData
  ) => (
    <Form.Item 
      label={label}
      style={{
        marginBottom: 12,
        
        color: resolvedTheme === "dark" ? "#fff" : "#222",
      }}
      required
      key={totalName}>
      <Input.Group compact>
        <Form.Item
          name={totalName}
          noStyle
          rules={[
            { required: true, message: "សូមបញ្ចូលចំនួនសរុប" },
            { type: "number", min: 0, message: "ត្រូវតែជាចំនួនអវិជ្ជមាន" },
          ]}>
          <InputNumber
            min={0}
            placeholder="សរុប"
            style={{
              width: "50%",
              padding: 4,
              background: resolvedTheme === "dark" ? "#222" : "#fff",
              color: resolvedTheme === "dark" ? "#fff" : "#222",
              borderColor: resolvedTheme === "dark" ? "#555" : "#d9d9d9",
            }}
            onChange={() => {
              form.validateFields([femaleName]).catch(() => {});
            }}
          />
        </Form.Item>
        <Form.Item 
          name={femaleName}
          noStyle
          rules={[
            { required: true, message: "សូមបញ្ចូលចំនួនស្រី" },
            { type: "number", min: 0, message: "ត្រូវតែជាចំនួនអវិជ្ជមាន" },
            validateFemale(totalName as string, femaleName as string),
          ]}>
          <InputNumber
            min={0}
            placeholder="ស្រី"
            style={{
              width: "50%",
              padding: 4,
              
              background: resolvedTheme === "dark" ? "#222" : "#fff",
              color: resolvedTheme === "dark" ? "#fff" : "#222",
              borderColor: resolvedTheme === "dark" ? "#555" : "#d9d9d9",
            }}
            onChange={() => {
              form.validateFields([femaleName]).catch(() => {});
            }}
          />
        </Form.Item>
      </Input.Group>
    </Form.Item>
  );

  return (
    <>
      <Title
        level={3}
        style={{
          textAlign: "center",
          marginBottom: 24,
          color: resolvedTheme === "dark" ? "#fff" : "#222",
        }}>
        បញ្ចូលព័ត៌មានបុគ្គលិកតាមចំនួន 
      </Title>

      {submitSuccess && (
        <Alert
          message="ទិន្នន័យត្រូវបានរក្សាទុកដោយជោគជ័យ!"
          type="success"
          showIcon
          closable
          style={{
            marginBottom: 24,
            background: resolvedTheme === "dark" ? "#223322" : undefined,
            color: resolvedTheme === "dark" ? "#fff" : undefined,
          }}
        />
      )}

      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
        style={{ color: resolvedTheme === "dark" ? "#fff" : "#222" }}>
        {fieldDefinitions.map(({ label, total, female }) =>
          renderFieldPair(label, total, female)
        )}
<Form.Item>
  <div style={{ textAlign: "center", marginTop: 16 }}>
    <Button
      type="primary"
      htmlType="submit"
      style={{
        background: resolvedTheme === "dark" ? "#1668DC" : undefined,
        color: resolvedTheme === "dark" ? "#fff" : undefined,
        borderColor: resolvedTheme === "dark" ? "#222" : undefined,
        padding: "20px 24px",
        fontSize: "16px",   
        
      }}>
      រក្សាទុកទិន្នន័យ
    </Button>
  </div>
</Form.Item>

      </Form>
    </>
  );
};

export default TeacherInformation;