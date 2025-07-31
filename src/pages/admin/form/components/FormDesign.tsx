import { Form, Input } from "antd";
import type { FormInstance } from "antd/es/form";

export interface FormDesignData {
  q: string;
}

interface FormDesignProps {
  form: FormInstance<FormDesignData>;
}

const FormDesign: React.FC<FormDesignProps> = ({ form }) => {
  return (
    <div>
      <Form.Item
        label="Question"
        name="q"
        rules={[{ required: true, message: "Please input question!" }]}
      >
        <Input placeholder="Enter your question" />
      </Form.Item>
    </div>
  );
};

export default FormDesign;
