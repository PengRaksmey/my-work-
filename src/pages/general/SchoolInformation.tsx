import React from 'react';
import { Form, Input, Button, Row, Col, Card } from 'antd';

interface SchoolFormData {
  schoolId: string;
  schoolName: string;
  cluster: string;
  commune: string;
  district: string;
  province: string;
  zone: string;
}

const SchoolInformation: React.FC = () => {
  const [form] = Form.useForm();

  const onFinish = (values: SchoolFormData) => {
    console.log('School Information:', values);
  };

  return (
    
      <Card
        title={
          <h2 style={{ margin: 0, textAlign: 'center', fontSize: '24px' }}>
            🏫 ព័ត៌មានសាលារៀន
          </h2>
        }
        bordered={false}
        style={{
          maxWidth: 900,
          margin: '0 auto',
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
          borderRadius: '12px',
        }}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          initialValues={{
            schoolId: '',
            schoolName: '',
            cluster: '',
            commune: '',
            district: '',
            province: '',
            zone: '',
          }}
        >
          <Row gutter={[16, 16]}>
            <Col xs={24} sm={24} md={12}>
              <Form.Item name="schoolId" label="លេខកូដសាលាររៀន" rules={[{ required: true }]}>
                <Input placeholder="បញ្ចូលលេខកូដសាលាររៀន" size="large" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={24} md={12}>
              <Form.Item name="schoolName" label="ឈ្មោះសាលាររៀន" rules={[{ required: true }]}>
                <Input placeholder="បញ្ចូលឈ្មោះសាលាររៀន" size="large" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={24} md={12}>
              <Form.Item name="cluster" label="កម្រងសាលារៀន">
                <Input placeholder="បញ្ចូលកម្រងសាលារៀន" size="large" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={24} md={12}>
              <Form.Item name="commune" label="ឃុំ សង្កាត់">
                <Input placeholder="បញ្ចូលឃុំ សង្កាត់" size="large" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={24} md={12}>
              <Form.Item name="district" label="ក្រុង ស្រុក ខណ្ឌ">
                <Input placeholder="បញ្ចូលក្រុង ស្រុក ខណ្ឌ" size="large" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={24} md={12}>
              <Form.Item name="province" label="រាជធានី ខេត្ត">
                <Input placeholder="បញ្ចូលរាជធានី ខេត្ត" size="large" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={24} md={12}>
              <Form.Item name="zone" label="តំបន់">
                <Input placeholder="បញ្ចូលតំបន់" size="large" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item style={{ textAlign: 'center', marginTop: '2rem' }}>
            <Button
              type="primary"
              htmlType="submit"
              size="large"
              style={{ width: '200px', borderRadius: '8px' }}
            >
              Submit
            </Button>
          </Form.Item>
        </Form>
      </Card>
    
  );
};

export default SchoolInformation;