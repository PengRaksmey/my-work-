import React, { useState } from "react";
import { useAppSettings } from "../../contexts/useAppSettings";
import InfrastructureItemRow from "./InfrastructureItemRow";
import ButtonsPanel from "./ButtonsPanel";
import axios from "axios";
import { notification } from "antd";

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

  const handleSubmit = async () => {
    if (!validateForm()) {
      notification.warning({
        message: "ការព្រមាន",
        description: "សូមបំពេញទិន្នន័យដែលត្រូវបានគេចាត់ទុកថាមានកំហុស។",
      });
      return;
    }

    const exportData = getDataForExport();
    const token = localStorage.getItem("token");

    if (!token) {
      notification.error({
        message: "កំហុសសម្គាល់អត្តសញ្ញាណ",
        description: "មិនមានសញ្ញាប័ត្រចូលប្រើ។ សូមចូលគណនីឡើងវិញ។",
      });
      return;
    }

    try {
      const response = await axios.post(
        "http://localhost:8000/api/infra",
        exportData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const msg = response.data.message;
      let description = msg;

      if (msg === "Infrastructure data already exists for this school. You cannot add new infrastructure data.") {
        description = "ទិន្នន័យហេដ្ឋារចនាសម្ព័ន្ធសម្រាប់សាលានេះមានរួចហើយ។ អ្នកមិនអាចបន្ថែមទិន្នន័យថ្មីបានទេ។";
      }

      notification.success({
        message: "ជោគជ័យ",
        description,
      });

      handleReset();
    } catch (error: any) {
      const apiMessage = error?.response?.data?.message;
      let description = apiMessage || "បញ្ជូនទិន្នន័យបរាជ័យ។ សូមព្យាយាមម្តងទៀត។";

      if (apiMessage === "Infrastructure data already exists for this school. You cannot add new infrastructure data.") {
        description = "ទិន្នន័យហេដ្ឋារចនាសម្ព័ន្ធសម្រាប់សាលានេះមានរួចហើយ។ អ្នកមិនអាចបន្ថែមទិន្នន័យថ្មីបានទេ។";
      }

      notification.error({
        message: "បរាជ័យ",
        description,
      });
    }
  };

  return (
    
    <div
      className={`p-4 sm:p-6 md:p-8 min-h-screen transition-all ${
        darkMode ? "bg-slate-900 text-white" : "bg-gray-100 text-slate-900"
      }`}
      style={{ fontFamily: "'Kantumruy Pro', sans-serif" }}
    >
      <div className="max-w-5xl mx-auto">
        {/* Header Section */}
        {/* Header Section */}
<header className="mb-10 text-center relative overflow-hidden ">
  <div className={`absolute inset-0 opacity-10 ${darkMode ? "bg-blue-900" : "bg-blue-200"}`} 
       style={{
         backgroundImage: "url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9Im5vbmUiLz48ZyBvcGFjaXR5PSIwLjEiPjxwYXRoIGQ9Ik0wIDBoMjB2MjBIMHoiIGZpbGw9ImN1cnJlbnRDb2xvciIgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoMTAsMCkgcm90YXRlKDQ1KSBzY2FsZSgxMCkiLz48L2c+PC9zdmc+')"
       }}>
  </div>
  
  <div className="relative z-10">
    <h1
      className={`text-2xl p-2 sm:text-3xl md:text-4xl font-extrabold mb-3 bg-clip-text text-transparent 
                ${darkMode ? "bg-gradient-to-r from-blue-400 to-teal-400" : "bg-gradient-to-r from-blue-600 to-teal-600"}`}
      style={{ 
        fontFamily: "'Kantumruy Pro', serif",
        textShadow: darkMode ? "0 2px 4px rgba(0,0,0,0.3)" : "0 2px 4px rgba(0,0,0,0.1)"
      }}
    >
      ហេដ្ឋារចនាសម្ព័ន្ធសាលារៀន
    </h1>
    
    <div className="flex justify-center items-center mb-4">
      <div className={`h-1 w-16 ${darkMode ? "bg-blue-400" : "bg-blue-600"} rounded-full mx-2`}></div>
      <svg className={`w-6 h-6 ${darkMode ? "text-blue-400" : "text-blue-600"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
      </svg>
      <div className={`h-1 w-16 ${darkMode ? "bg-blue-400" : "bg-blue-600"} rounded-full mx-2`}></div>
    </div>
    
    <p
      className={`mt-3 max-w-2xl mx-auto ${
        darkMode ? "text-gray-300" : "text-gray-700"
      } text-base sm:text-lg`}
    >
      សូមជ្រើសរើសទិន្នន័យរបស់ហេដ្ឋារចនាសម្ព័ន្ធសាលារបស់អ្នក ដើម្បីបញ្ចូលព័ត៌មានត្រឹមត្រូវ។
    </p>
  </div>
</header>

        {!isTouched && (
          <div className="bg-red-500 border-l-4 border-red-200 text-white p-3 sm:p-4 rounded-md mb-6 text-sm sm:text-base">
            សូមជ្រើសរើសទិន្នន័យសម្រាប់បំពេញ ត្រូវជ្រើសរើសទិន្នន័យទាំងអស់។
          </div>
        )}

        <div className="space-y-4 sm:space-y-6">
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
    </div>
  );
};

export default SchoolInfrastructure;
