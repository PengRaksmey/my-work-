import React from "react";
import { ArrowDownOutlined, ArrowUpOutlined } from "@ant-design/icons";
import { Calendar, Card, Col, Row, Statistic } from "antd";

const OverviewPage: React.FC = () => (
  <div className="p-4 sm:p-6 lg:p-8">
    <Row gutter={[16, 16]}>
      <Col xs={24} sm={12} lg={6}>
        <Card variant="borderless">
          <Statistic
            title="Active"
            value={11.28}
            precision={2}
            valueStyle={{ color: "#3f8600" }}
            prefix={<ArrowUpOutlined />}
            suffix="%"
          />
        </Card>
      </Col>
      <Col xs={24} sm={12} lg={6}>
        <Card variant="borderless">
          <Statistic
            title="Idle"
            value={9.3}
            precision={2}
            valueStyle={{ color: "#cf1322" }}
            prefix={<ArrowDownOutlined />}
            suffix="%"
          />
        </Card>
      </Col>
      {/* Placeholder for additional stats cards */}
      <Col xs={24} sm={12} lg={6}>
        <Card variant="borderless">
          <Statistic
            title="Total"
            value={100}
            valueStyle={{ color: "#1890ff" }}
          />
        </Card>
      </Col>
      <Col xs={24} sm={12} lg={6}>
        <Card variant="borderless">
          <Statistic
            title="Pending"
            value={5}
            valueStyle={{ color: "#faad14" }}
          />
        </Card>
      </Col>
    </Row>
    <div className="mt-6">
      <Calendar className="w-full" />
    </div>
  </div>
);

export default OverviewPage;
