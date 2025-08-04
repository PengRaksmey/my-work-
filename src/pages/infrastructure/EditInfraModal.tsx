import React, { useEffect } from "react";
import { Modal, Form, Switch, Spin } from "antd";

interface InfraItem {
  id: number;
  infra_id: number;
  status: boolean;
  process: boolean;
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

  // Sync process field with status when infra_id=10 or status is false
  useEffect(() => {
    if (record?.infra_id === 10) {
      form.setFieldsValue({ process: statusValue === true });
    } else if (statusValue === false) {
      form.setFieldsValue({ process: false });
    }
  }, [statusValue, record, form]);

  // When record changes, reset form values
  useEffect(() => {
    if (record) {
      form.setFieldsValue({
        status: record.status,
        process: record.process,
      });
    }
  }, [record, form]);

  const handleOk = async () => {
    const values = await form.validateFields();
    await onOk(values);
  };

  return (
    <Modal
      title="កែប្រែស្ថានភាព"
      open={visible}
      onOk={handleOk}
      onCancel={onCancel}
      okText="រក្សាទុក"
      cancelText="បោះបង់"
      confirmLoading={saving}
    >
      <Form layout="vertical" form={form}>
        <Form.Item
          name="status"
          label="ស្ថានភាព (មាន/គ្មាន)"
          valuePropName="checked"
        >
          <Switch checkedChildren="មាន" unCheckedChildren="គ្មាន" />
        </Form.Item>
        <Form.Item
          name="process"
          label="ដំណើរការ"
          valuePropName="checked"
        >
          <Switch
            checkedChildren="ដំណើរការ"
            unCheckedChildren="មិនដំណើរការទេ"
            disabled={record?.infra_id === 10 || statusValue === false} // disable here
          />
        </Form.Item>
      </Form>
      {saving && (
        <div style={{ textAlign: "center", marginTop: 12 }}>
          <Spin /> កំពុងរក្សាទុក...
        </div>
      )}
    </Modal>
  );
};

export default EditInfraModal;
