import React from "react";
import { Modal, Form, Select } from "antd";
import type { Edit } from "lucide-react";

const { Option } = Select;

interface InfraEditModalProps {
  open: boolean;
  onCancel: () => void;
  onOk: (values: { status: boolean; process: boolean }) => void;
  initialValues: { status: boolean; process: boolean };
}

const EditInfraModal: React.FC<InfraEditModalProps> = ({
  open,
  onCancel,
  onOk,
  initialValues,
}) => {
  const [form] = Form.useForm();

  React.useEffect(() => {
    form.setFieldsValue(initialValues);
  }, [initialValues, form]);

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      onOk(values);
    } catch {}
  };

  return (
    <Modal title="កែប្រែស្ថានភាពសំណង់" open={open} onCancel={onCancel} onOk={handleOk}>
      <Form form={form} layout="vertical">
        <Form.Item label="ស្ថានភាព (មាន/គ្មាន)" name="status">
          <Select>
            <Option value={true}>មាន</Option>
            <Option value={false}>គ្មាន</Option>
          </Select>
        </Form.Item>
        <Form.Item label="ដំណើរការ" name="process">
          <Select>
            <Option value={true}>ដំណើរការ</Option>
            <Option value={false}>មិនដំណើរការទេ</Option>
          </Select>
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default EditInfraModal;
