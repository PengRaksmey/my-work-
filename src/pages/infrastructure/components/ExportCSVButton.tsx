import React from "react";
import { Button, message } from "antd";

import { infrastructureItemsData } from "./InfrastructureItemRow";

interface ExportCSVButtonProps {
  data: {
    id: number;
    school?: { name: string };
    infra_id: number;
    status: boolean;
    process: boolean;
    created_at: string;
    updated_at: string;
  }[];
  
}

const infraIdToLabelMap: Record<number, string> = {};
infrastructureItemsData.forEach(item => { infraIdToLabelMap[item.id] = item.label; });

const ExportCSVButton: React.FC<ExportCSVButtonProps> = ({ data }) => {
  const exportToCSV = () => {
    if (!data.length) {
      message.warning("គ្មានទិន្នន័យសម្រាប់នាំចេញ");
      return;
    }

    const header = [
      "លេខរៀង",
      "ឈ្មោះសាលា",
      "លេខសម្គាល់សំណង់",
      "ស្ថានភាព (មាន/គ្មាន)",
      "ដំណើរការ",
      "បង្កើតនៅ",
      "បានកែប្រែចុងក្រោយ",
    ];

    const rows = data.map((item, index) => [
      index + 1,
      item.school?.name || "មិនមាន",
      infraIdToLabelMap[item.infra_id] || "មិនមានព័ត៌មាន",
      item.status ? "មាន" : "គ្មាន",
      item.process ? "ដំណើរការ" : "មិនដំណើរការទេ",
      item.created_at ? new Date(item.created_at).toLocaleDateString("km-KH") : "មិនមាន",
      item.updated_at ? new Date(item.updated_at).toLocaleDateString("km-KH") : "មិនមាន",
    ]);

    const csvContent = [header, ...rows].map(r => r.map(v => `"${v}"`).join(",")).join("\n");

    const BOM = "\uFEFF"; // UTF-8 BOM for Khmer
    const blob = new Blob([BOM + csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "school_infrastructure.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return <Button onClick={exportToCSV}>Export CSV</Button>;
};

export default ExportCSVButton;
