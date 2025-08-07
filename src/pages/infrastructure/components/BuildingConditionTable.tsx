import React from "react";
import { Table, Typography, Button } from "antd";

const { Title } = Typography;

const buildingTypes = [
  { key: "concrete", label: "បេតុង ប្រក់ក្បឿង/សង្កសី" },
  { key: "wood", label: "ឈើ ប្រក់ក្បឿង/សង្កសី" },
  { key: "workshop", label: "រោងដោល" },
];

// Sample hardcoded data (replace with API data as needed)
const data = [
  { good: 2, average: 1, poor: 0, damaged: 0 }, // concrete
  { good: 1, average: 2, poor: 1, damaged: 0 }, // wood
  { good: 0, average: 1, poor: 1, damaged: 1 }, // workshop
];

const BuildingConditionTable: React.FC = () => {
  const dataSource = buildingTypes.map((type, idx) => ({
    key: type.key,
    label: type.label,
    ...data[idx],
  }));

  const columns = [
    {
      title: "ប្រភេទអាគារ",
      dataIndex: "label",
      key: "label",
    },
    {
      title: "អាគារល្អ",
      dataIndex: "good",
      key: "good",
      align: "center" as const,
    },
    {
      title: "អាគារមធ្យម",
      dataIndex: "average",
      key: "average",
      align: "center" as const,
    },
    {
      title: "អាគារអន់",
      dataIndex: "poor",
      key: "poor",
      align: "center" as const,
    },
    {
      title: "អាគារខូច",
      dataIndex: "damaged",
      key: "damaged",
      align: "center" as const,
    },
    {
      title: "សកម្មភាព",
      key: "action",
      align: "center" as const,
      render: (_: any, record: any) => (
        <Button
          type="primary"
          onClick={() => alert(`Editing ${record.label}`)}
        >
          កែប្រែ
        </Button>
      ),
    },
  ];

  const totals = data.reduce(
    (acc, cur) => {
      acc.good += cur.good;
      acc.average += cur.average;
      acc.poor += cur.poor;
      acc.damaged += cur.damaged;
      return acc;
    },
    { good: 0, average: 0, poor: 0, damaged: 0 }
  );

  return (
    <>
      <Title level={4} style={{ color: "#096dd9", textAlign: "center", paddingTop: 24 }}>
        តារាងស្ថានភាពអាគារសិក្សា
      </Title>

      <Table
        columns={columns}
        dataSource={dataSource}
        pagination={{ pageSize: 3 }}
        bordered
        summary={() => (
          <Table.Summary.Row>
            <Table.Summary.Cell index={0} align="right" colSpan={1}>
              ចំនួនសរុប
            </Table.Summary.Cell>
            <Table.Summary.Cell index={1} align="center">
              {totals.good}
            </Table.Summary.Cell>
            <Table.Summary.Cell index={2} align="center">
              {totals.average}
            </Table.Summary.Cell>
            <Table.Summary.Cell index={3} align="center">
              {totals.poor}
            </Table.Summary.Cell>
            <Table.Summary.Cell index={4} align="center">
              {totals.damaged}
            </Table.Summary.Cell>
            <Table.Summary.Cell index={5} /> {/* empty for actions col */}
          </Table.Summary.Row>
        )}
      />
    </>
  );
};

export default BuildingConditionTable;
