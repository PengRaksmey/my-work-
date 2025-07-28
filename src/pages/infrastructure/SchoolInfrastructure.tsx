import React, { useState } from "react";
import { useAppSettings } from "../../contexts/useAppSettings";
import InfrastructureItemRow from "./InfrastructureItemRow";
import ButtonsPanel from "./ButtonsPanel";

interface InfrastructureItem {
  id: number;
  label: string;
  hasStatus: boolean;
}

interface FormItemData {
  availability?: number;
  status?: number;
}

const infrastructureItemsData: InfrastructureItem[] = [
  { id: 1, label: "បន្ទប់ពិសោធន៍", hasStatus: true },
  { id: 2, label: "បណ្ណាល័យ", hasStatus: true },
  { id: 3, label: "បន្ទប់ប្រឹក្សាគរុកោសល្យ", hasStatus: true },
  { id: 4, label: "បន្ទប់កុំព្យូទ័រ", hasStatus: true },
  { id: 5, label: "រោងជាង", hasStatus: true },
  { id: 6, label: "ទីលានកីឡា", hasStatus: true },
  { id: 7, label: "សួនបំណិនជីវិត", hasStatus: true },
  { id: 8, label: "កន្លែងកុមារលេង", hasStatus: true },
  { id: 9, label: "បន្ទប់សុខភាព", hasStatus: true },
  { id: 10, label: "របង-ខ្លោងទ្វារ", hasStatus: false },
  { id: 11, label: "បង្គន់អនាម័យ", hasStatus: true },
  { id: 12, label: "កន្លែងលាងដៃ", hasStatus: true },
  { id: 13, label: "បណ្តាញអគ្គិសនី", hasStatus: true },
  { id: 14, label: "បណ្តាញអ៊ីនធើណេត", hasStatus: true },
  { id: 15, label: "អាហារដ្ឋាន", hasStatus: true },
];

const SchoolInfrastructure: React.FC = () => {
  const { resolvedTheme } = useAppSettings();
  const darkMode = resolvedTheme === "dark";

  const initializeFormData = () => {
    const initialData: Record<number, FormItemData> = {};
    infrastructureItemsData.forEach((item) => {
      initialData[item.id] = { availability: undefined, status: undefined };
    });
    return initialData;
  };

  const [formData, setFormData] = useState<Record<number, FormItemData>>(initializeFormData());
  const [isTouched, setIsTouched] = useState(false);
  const [errors, setErrors] = useState<Record<number, { availability?: boolean; status?: boolean }>>({});

  const handleChange = (id: number, field: keyof FormItemData, value: number) => {
    setIsTouched(true);
    setErrors((prev) => {
      if (!prev[id]) return prev;
      return { ...prev, [id]: { ...prev[id], [field]: false } };
    });

    setFormData((prev) => {
      const newItem = { ...(prev[id] || {}), [field]: value };
      if (field === "availability" && value !== 1) newItem.status = undefined;
      return { ...prev, [id]: newItem };
    });
  };

  const validateForm = () => {
    const newErrors: Record<number, { availability?: boolean; status?: boolean }> = {};
    let isValid = true;

    for (const item of infrastructureItemsData) {
      const data = formData[item.id];
      if (!data || data.availability === undefined) {
        newErrors[item.id] = { ...(newErrors[item.id] || {}), availability: true };
        isValid = false;
      }
      if (item.hasStatus && data?.availability === 1 && data.status === undefined) {
        newErrors[item.id] = { ...(newErrors[item.id] || {}), status: true };
        isValid = false;
      }
    }
    setErrors(newErrors);
    return isValid;
  };

  const isFormComplete = () => {
    return infrastructureItemsData.every((item) => {
      const data = formData[item.id];
      if (!data || data.availability === undefined) return false;
      if (item.hasStatus && data.availability === 1 && data.status === undefined) return false;
      return true;
    });
  };

  const handleReset = () => {
    setFormData(initializeFormData());
    setIsTouched(false);
    setErrors({});
  };

  const getDataForExport = () => {
    return infrastructureItemsData.map((item) => {
      const data = formData[item.id] || {};
      return {
        infra_id: item.id,
        status: data.availability === 1,
        process: data.status === 1,
      };
    });
  };

  const handleSubmit = () => {
    if (!validateForm()) {
      alert("សូមបំពេញទិន្នន័យដែលត្រូវបានគេចាត់ទុកថាមានកំហុស។");
      return;
    }
    const exportData = getDataForExport();
    console.log("Export Data:", exportData);
    alert("ទិន្នន័យបានបញ្ជូនដោយជោគជ័យ។");
  };

  return (
    <div
      className={`p-4 sm:p-6 md:p-8 min-h-screen transition-all ${
        darkMode ? "bg-slate-900 text-white" : "bg-gray-100 text-slate-900"
      }`}
      style={{ fontFamily: "'Kantumruy Pro', sans-serif" }}
    >
      <div className="text-center mb-8">
        <h1
          className={`text-2xl md:text-3xl font-bold text-blue-800 ${
            darkMode ? "text-blue-400" : ""
          }`}
          style={{ fontFamily: "'Kantumruy Pro', serif" }}
        >
          ហេដ្ឋារចនាសម្ព័ន្ធសាលារៀន
        </h1>
      </div>

      {!isTouched && (
        <div className="bg-red-500 border-l-4 border-red-200 text-white p-4 rounded-md mb-6">
          សូមជ្រើសរើសទិន្នន័យសម្រាប់បំពេញ ត្រូវជ្រើសរើសទិន្នន័យទាំងអស់។
        </div>
      )}

      <div className="space-y-6">
        {infrastructureItemsData.map((item) => (
          <InfrastructureItemRow
            key={item.id}
            item={item}
            formData={formData}
            handleChange={handleChange}
            resolvedTheme={resolvedTheme}
            errors={errors}
          />
        ))}
      </div>

      <ButtonsPanel
        isFormComplete={isFormComplete()}
        onSubmit={handleSubmit}
        onReset={handleReset}
        darkMode={darkMode}
      />
    </div>
  );
};

export default SchoolInfrastructure;
