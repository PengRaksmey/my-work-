import React from 'react';
import { Form, Input, Button, Row, Col, Card, Select } from 'antd';

const { Option } = Select;

interface SchoolFormData {
  schoolId: string;
  schoolName: string;
  cluster: string;
  commune: string;
  district: string;
  province: string;
  zone: string;
  principalName: string;
  gender: 'male' | 'female';
  phoneNumber: string;
  latitude: string;
  longitude: string;
}

const SchoolInformation: React.FC = () => {
  const [form] = Form.useForm();

  const onFinish = (values: SchoolFormData) => {
    console.log('School Information:', values);
  };

  return (
    
      <div style={{ maxWidth: 900, margin: '0 auto' }}>
        {/* School Information Section */}
        <Card
          title={
            <h2 style={{ margin: 0, textAlign: 'center', fontSize: '24px' }}>
              🏫 ព័ត៌មានសាលារៀន
            </h2>
          }
          bordered={false}
          style={{
            marginBottom: '24px',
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
            principalName: '',
            gender: 'male',
            phoneNumber: '',
            latitude: '',
            longitude: '',
          }}
        >
          {/* School Information Fields */}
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
        </Form>
      </Card>

      {/* Principal Information Section */}
      <Card
        title={
          <h2 style={{ margin: 0, textAlign: 'center', fontSize: '24px' }}>
            👤 ព័ត៌មាននាយក/នាយិកា
          </h2>
        }
        bordered={false}
        style={{
          marginBottom: '24px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
          borderRadius: '12px',
        }}
      >
        <Form
          form={form}
          layout="vertical"
        >
          <Row gutter={[16, 16]}>
            <Col xs={24} sm={24} md={12}>
              <Form.Item name="principalName" label="ឈ្មោះនាយក/នាយិកា" rules={[{ required: true }]}>
                <Input placeholder="បញ្ចូលឈ្មោះនាយក/នាយិកា" size="large" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={24} md={12}>
              <Form.Item name="gender" label="ភេទ" rules={[{ required: true }]}>
                <Select size="large" placeholder="ជ្រើសរើសភេទ">
                  <Option value="male">ប្រុស</Option>
                  <Option value="female">ស្រី</Option>
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} sm={24} md={12}>
              <Form.Item 
                name="phoneNumber" 
                label="លេខទូរស័ព្ទ" 
                rules={[
                  { required: true },
                  { pattern: /^[0-9]{9,10}$/, message: 'សូមបញ្ចូលលេខទូរស័ព្ទត្រឹមត្រូវ' }
                ]}
              >
                <Input placeholder="បញ្ចូលលេខទូរស័ព្ទ" size="large" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={24} md={12}>
              <Form.Item 
                name="latitude" 
                label="រយៈទទឹង (Latitude)"
                rules={[
                  { required: true },
                  { 
                    pattern: /^1[0-6](\.\d{1,6})?$/, 
                    message: 'សូមបញ្ចូលរយៈទទឹងចន្លោះពី 10 ដល់ 16' 
                  }
                ]}
              >
                <Input placeholder="បញ្ចូលរយៈទទឹង ឧ. 11.562108" size="large" />
              </Form.Item>
            </Col>

            <Col xs={24} sm={24} md={12}>
              <Form.Item 
                name="longitude" 
                label="រយៈបណ្តោយ (Longitude)"
                rules={[
                  { required: true },
                  { 
                    pattern: /^1(0[0-9]|10)(\.\d{1,6})?$/, 
                    message: 'សូមបញ្ចូលរយៈបណ្តោយចន្លោះពី 100 ដល់ 110' 
                  }
                ]}
              >
                <Input placeholder="បញ្ចូលរយៈបណ្តោយ ឧ. 104.928207" size="large" />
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
      </div>
    
  );
};

export default SchoolInformation;