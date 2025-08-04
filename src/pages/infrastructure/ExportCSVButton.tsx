// ExportCSVButton.tsx
import React from "react";
import { Button, notification } from "antd";

interface ExportCSVButtonProps {
  data: any[];
  columns: {
    header: string;
    key: string;
    render?: (value: any, record: any) => any;
  }[];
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

    // Create CSV header row with quotes escaped
    const header = columns.map((col) =>
      `"${col.header.replace(/"/g, '""')}"`
    );

    // Create CSV data rows with optional render formatting and quotes escaped
    const rows = data.map((row) =>
      columns.map((col) => {
        let cell = row[col.key];
        if (col.render) {
          cell = col.render(cell, row);
        }
        if (cell === undefined || cell === null) cell = "";
        return `"${String(cell).replace(/"/g, '""')}"`
      })
    );

    // Join header and rows into CSV string with newlines
    const csvContent = [header, ...rows].map((e) => e.join(",")).join("\n");

    // Add UTF-8 BOM to ensure Excel detects UTF-8 encoding correctly
    const BOM = "\uFEFF";
    const csvWithBOM = BOM + csvContent;

    // Create a blob and download the file
    const blob = new Blob([csvWithBOM], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Button onClick={exportToCSV} type="primary">
      Export CSV
    </Button>
  );
};

export default ExportCSVButton;
