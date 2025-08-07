import React from "react";
import { Table, Typography, Button } from "antd";

const { Title } = Typography;

const floorTypeMap: Record<string, string> = {
  ground: "ជាន់ផ្ទាល់ដី",
  one: "១ជាន់",
  two: "២ជាន់",
  more: "លើស ២ ជាន់",
};

const BuildingInformationTable: React.FC = () => {
  const dataSource = [
    {
      key: 0,
      label: "បេតុង ប្រក់ក្បឿង/សង្កសី (ចំនួនអគារ និងបន្ទប់)",
      floorTypes: "ground",
      buildingCount: 2,
      classroomCount: 10,
      totalRoomCount: 12,
    },
    {
      key: 1,
      label: "ឈើ ប្រក់ក្បឿង/សង្កសី (ចំនួនអាគារ និងបន្ទប់)",
      floorTypes: "one",
      buildingCount: 1,
      classroomCount: 5,
      totalRoomCount: 6,
    },
    {
      key: 2,
      label: "រោងដោល (ចំនួនអគារ និងបន្ទប់)",
      floorTypes: "more",
      buildingCount: 1,
      classroomCount: 3,
      totalRoomCount: 3,
    },
  ];

  const columns = [
    {
      title: "ប្រភេទអាគារសិក្សា",
      dataIndex: "label",
      key: "label",
    },
    {
      title: "ប្រភេទជាន់នៃអាគារ",
      dataIndex: "floorTypes",
      key: "floorTypes",
      render: (value: string) => floorTypeMap[value] || "-",
    },
    {
      title: "ចំនួនអគារ",
      dataIndex: "buildingCount",
      key: "buildingCount",
      align: "center" as const,
    },
    {
      title: "ចំនួនបន្ទប់រៀន",
      dataIndex: "classroomCount",
      key: "classroomCount",
      align: "center" as const,
    },
    {
      title: "ចំនួនបន្ទប់សរុប",
      dataIndex: "totalRoomCount",
      key: "totalRoomCount",
      align: "center" as const,
    },
    {
      title: "សកម្មភាព",
      key: "action",
      align: "center" as const,
      render: (_: any, record: any) => (
        <Button
          type="primary"
          onClick={() => {
            // Your edit handler here
            alert(`Editing ${record.label}`);
          }}
        >
          កែប្រែ
        </Button>
      ),
    },
  ];

  return (
    <>
      <Title
        level={4}
        style={{ color: "#096dd9", textAlign: "center", paddingTop: 24 }}
      >
        តារាងព័ត៌មានអាគារ
      </Title>
      <Table
        columns={columns}
        dataSource={dataSource}
        pagination={{ pageSize: 3 }} // Adjust pageSize as needed
        bordered
        summary={() => {
          const total = dataSource.reduce(
            (acc, cur) => {
              acc.buildingCount += cur.buildingCount;
              acc.classroomCount += cur.classroomCount;
              acc.totalRoomCount += cur.totalRoomCount;
              return acc;
            },
            {
              buildingCount: 0,
              classroomCount: 0,
              totalRoomCount: 0,
            }
          );

          return (
            <Table.Summary.Row>
              <Table.Summary.Cell index={0} colSpan={2} align="right">
                ចំនួនសរុប
              </Table.Summary.Cell>
              <Table.Summary.Cell index={2} align="center">
                {total.buildingCount}
              </Table.Summary.Cell>
              <Table.Summary.Cell index={3} align="center">
                {total.classroomCount}
              </Table.Summary.Cell>
              <Table.Summary.Cell index={4} align="center">
                {total.totalRoomCount}
              </Table.Summary.Cell>
              <Table.Summary.Cell index={5} /> {/* Empty cell for action col */}
            </Table.Summary.Row>
          );
        }}
      />
    </>
  );
};

export default BuildingInformationTable;
