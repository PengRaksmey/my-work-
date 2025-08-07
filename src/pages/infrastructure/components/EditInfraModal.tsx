import React, { useEffect } from "react";
import { Modal, Form, Switch } from "antd";

interface InfraItem {
  id: number;
  school_id: number;
  infra_id: number;
  status: boolean;
  process: boolean;
  created_at: string;
  updated_at: string;
}

interface EditInfraModalProps {
  visible: boolean;
  record: InfraItem | null;
  saving: boolean;
  onCancel: () => void;
  onOk: (values: { status: boolean; process: boolean }) => Promise<void>;
}

const EditInfraModal: React.FC<EditInfraModalProps> = ({
  visible,
  record,
  saving,
  onCancel,
  onOk,
}) => {
  const [form] = Form.useForm();
  const statusValue = Form.useWatch("status", form);

  useEffect(() => {
    if (!record || !visible) return;

    if (record.infra_id === 10) {
      form.setFieldsValue({ process: statusValue === true });
    } else if (statusValue === false) {
      form.setFieldsValue({ process: false });
    }
  }, [statusValue, record, form, visible]);

  useEffect(() => {
    if (!visible) {
      form.resetFields();
      return;
    }

    if (record) {
      form.setFieldsValue({
        status: record.status,
        process: record.process,
      });
    }
  }, [record, visible, form]);

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      await onOk(values);
    } catch (error) {
      // Validation errors are handled by Ant Design
    }
  };

  const handleCancel = () => {
    form.resetFields();
    onCancel();
  };

  return (
    <Modal
      title="កែប្រែស្ថានភាព"
      open={visible}
      onOk={handleOk}
      onCancel={handleCancel}
      okText="រក្សាទុក"
      cancelText="បោះបង់"
      confirmLoading={saving}
      destroyOnClose
    >
      <Form layout="vertical" form={form}>
        <Form.Item
          name="status"
          label="ស្ថានភាព (មាន/គ្មាន)"
          valuePropName="checked"
          rules={[{ required: true, message: "សូមជ្រើសរើសស្ថានភាព" }]}
        >
          <Switch
            checkedChildren="មាន"
            unCheckedChildren="គ្មាន"
            aria-label="ស្ថានភាព (មាន/គ្មាន)"
          />
        </Form.Item>
        <Form.Item
          name="process"
          label="ដំណើរការ"
          valuePropName="checked"
          rules={[{ required: true, message: "សូមជ្រើសរើសស្ថានភាពដំណើរការ" }]}
        >
          <Switch
            checkedChildren="ដំណើរការ"
            unCheckedChildren="មិនដំណើរការ"
            disabled={record?.infra_id === 10 || statusValue === false}
            aria-label="ដំណើរការ"
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default EditInfraModal;