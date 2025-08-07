import React from "react";
import { Button, notification } from "antd";

interface Column {
  title?: string;
  dataIndex: string | string[];
  key: string;
  render?: (value: any, record: any) => any;
}

interface ExportCSVButtonProps {
  data: any[];
  columns: Column[];
  fileName?: string;
}

const ExportCSVButton: React.FC<ExportCSVButtonProps> = ({
  data,
  columns,
  fileName = "export.csv",
}) => {
  const exportToCSV = () => {
    if (!data.length) {
      notification.warning({
        message: "គ្មានទិន្នន័យសម្រាប់បញ្ជូនចេញ",
      });
      return;
    }

    const getValueFromPath = (obj: any, path: string | string[]): any => {
      if (!obj) return "";
      if (Array.isArray(path)) {
        return path.reduce((current, key) => (current ? current[key] : undefined), obj) || "";
      }
      return obj[path] || "";
    };

    const header = columns.map((col) =>
      `"${(col.title || col.key).replace(/"/g, '""')}"`
    );

    const rows = data.map((row) =>
      columns.map((col) => {
        let cell = getValueFromPath(row, col.dataIndex);
        if (col.render) {
          try {
            cell = col.render(cell, row);
          } catch (error) {
            console.warn(`Render error for column ${col.key}:`, error);
            cell = "";
          }
        }
        if (cell === undefined || cell === null) {
          cell = "";
        }
        return `"${String(cell).replace(/"/g, '""')}"`;
      })
    );

    const csvContent = [header, ...rows].map((row) => row.join(",")).join("\n");

    const BOM = "\uFEFF";
    const csvWithBOM = BOM + csvContent;

    try {
      const blob = new Blob([csvWithBOM], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      notification.error({
        message: "បរាជ័យក្នុងការបញ្ជូនចេញ",
        description: "មានបញ្ហាក្នុងការបង្កើតឯកសារ CSV",
      });
      console.error("CSV export error:", error);
    }
  };

  return (
    <Button onClick={exportToCSV} type="primary">
      Export CSV
    </Button>
  );
};

export default ExportCSVButton;