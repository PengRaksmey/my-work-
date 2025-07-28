import React, { useState } from "react";
import { useAppSettings } from "../../contexts/useAppSettings";

interface InfrastructureItem {
  id: number;
  label: string;
  hasStatus: boolean;
}

interface FormItemData {
  availability?: number; // can be undefined initially
  status?: number;
}

interface Props {
  item: InfrastructureItem;
  formData: Record<number, FormItemData>;
  handleChange: (id: number, field: keyof FormItemData, value: number) => void;
  resolvedTheme: string;
  errors: Record<number, { availability?: boolean; status?: boolean }>;
}

// Helper to get label color based on theme and disabled state
const getLabelColor = (darkMode: boolean, disabled = false) => {
  if (disabled) return "text-gray-400";
  return darkMode ? "text-white" : "text-gray-700";
};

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

const InfrastructureItemRow: React.FC<Props> = ({
  item,
  formData,
  handleChange,
  resolvedTheme,
  errors,
}) => {
  const { id, label, hasStatus } = item;
  const darkMode = resolvedTheme === "dark";

  const itemData = formData[id] || {
    availability: undefined,
    status: undefined,
  };

  const isAvailable = itemData.availability === 1;
  const isNotAvailable = itemData.availability === 0;
  const isStatusDisabled = itemData.availability !== 1;

  const availabilityError = errors[id]?.availability;
  const statusError = errors[id]?.status;

  return (
    <div
      className={`grid grid-cols-1 md:grid-cols-3 gap-4 items-center p-4 rounded-lg transition-all border ${
        darkMode
          ? "bg-slate-800 border-slate-600 hover:bg-slate-700"
          : "bg-white border-gray-200 hover:bg-gray-50"
      }`}
    >
      {/* Main label */}
      <label
        htmlFor={`${id}_availability`}
        className={`font-semibold text-lg ${
          darkMode ? "text-white" : "text-gray-800"
        }`}
      >
        {label}
      </label>

      {/* Availability controls */}
      <div
        className={`flex items-center space-x-4 ${
          availabilityError ? "border border-red-500 rounded-md p-1" : ""
        }`}
        role="radiogroup"
        aria-labelledby={`${id}_availability_label`}
        aria-invalid={availabilityError ? "true" : undefined}
        id={`${id}_availability`}
      >
        <span
          id={`${id}_availability_label`}
          className={`font-medium select-none ${getLabelColor(darkMode)}`}
        >
          វត្តមាន៖
        </span>

        <input
          type="radio"
          id={`${id}_have`}
          name={`${id}_availability`}
          value="1"
          checked={isAvailable}
          onChange={(e) => handleChange(id, "availability", parseInt(e.target.value))}
          className="form-radio h-5 w-5 text-blue-600"
        />
        <label
          htmlFor={`${id}_have`}
          className={`${darkMode ? "text-white" : "text-gray-900"}`}
        >
          មាន
        </label>

        <input
          type="radio"
          id={`${id}_none`}
          name={`${id}_availability`}
          value="0"
          checked={isNotAvailable}
          onChange={(e) => handleChange(id, "availability", parseInt(e.target.value))}
          className="form-radio h-5 w-5 text-blue-600"
        />
        <label
          htmlFor={`${id}_none`}
          className={`${darkMode ? "text-white" : "text-gray-900"}`}
        >
          គ្មាន
        </label>
      </div>

      {/* Status controls (if applicable) */}
      {hasStatus ? (
        <div
          className={`flex items-center space-x-4 ${
            statusError ? "border border-red-500 rounded-md p-1" : ""
          }`}
          role="radiogroup"
          aria-labelledby={`${id}_status_label`}
          aria-invalid={statusError ? "true" : undefined}
          id={`${id}_status`}
        >
          <span
            id={`${id}_status_label`}
            className={`font-medium select-none ${getLabelColor(darkMode, isStatusDisabled)}`}
          >
            ស្ថានភាព៖
          </span>

          <input
            type="radio"
            id={`${id}_functional`}
            name={`${id}_status`}
            value="1"
            checked={itemData.status === 1}
            onChange={(e) => handleChange(id, "status", parseInt(e.target.value))}
            disabled={isStatusDisabled}
            className={`form-radio h-5 w-5 text-green-600 ${
              isStatusDisabled ? "cursor-not-allowed bg-gray-200" : ""
            }`}
          />
          <label
            htmlFor={`${id}_functional`}
            className={isStatusDisabled ? "text-gray-400" : darkMode ? "text-white" : "text-gray-900"}
          >
            ដំណើរការ
          </label>

          <input
            type="radio"
            id={`${id}_broken`}
            name={`${id}_status`}
            value="0"
            checked={itemData.status === 0}
            onChange={(e) => handleChange(id, "status", parseInt(e.target.value))}
            disabled={isStatusDisabled}
            className={`form-radio h-5 w-5 text-red-600 ${
              isStatusDisabled ? "cursor-not-allowed bg-gray-200" : ""
            }`}
          />
          <label
            htmlFor={`${id}_broken`}
            className={isStatusDisabled ? "text-gray-400" : darkMode ? "text-white" : "text-gray-900"}
          >
            មិនដំណើរការ
          </label>
        </div>
      ) : null}
    </div>
  );
};

const SchoolInfrastructure: React.FC = () => {
  const { resolvedTheme } = useAppSettings();
  const darkMode = resolvedTheme === "dark";

  const initializeFormData = () => {
    const initialData: Record<number, FormItemData> = {};
    infrastructureItemsData.forEach((item) => {
      initialData[item.id] = {
        availability: undefined,
        status: undefined,
      };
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
      const newItem = {
        ...(prev[id] || {}),
        [field]: value,
      };
      if (field === "availability" && value !== 1) {
        newItem.status = undefined; // clear status if not available
      }
      return {
        ...prev,
        [id]: newItem,
      };
    });
  };

  const validateForm = () => {
    const newErrors: Record<number, { availability?: boolean; status?: boolean }> = {};
    let isValid = true;

    for (const item of infrastructureItemsData) {
      const data = formData[item.id];
      if (!data || data.availability === undefined) {
        newErrors[item.id] = {
          ...(newErrors[item.id] || {}),
          availability: true,
        };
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

  const getDataAsArrayObject = () => {
    return infrastructureItemsData.map((item) => ({
      id: item.id,
      label: item.label,
      hasStatus: item.hasStatus,
      availability: formData[item.id]?.availability,
      status: formData[item.id]?.status,
      isAvailable: formData[item.id]?.availability === 1,
      isFunctional: formData[item.id]?.status === 1,
    }));
  };

  const handleSubmit = () => {
    if (!validateForm()) {
      alert("សូមបំពេញទិន្នន័យដែលត្រូវបានគេចាត់ទុកថាមានកំហុស។");
      return;
    }

    const dataArray = getDataAsArrayObject();
    console.log("Infrastructure Data as Array:", dataArray);
    alert("ទិន្នន័យបានបញ្ជូនដោយជោគជ័យ។");
  };
        const buttonBaseClasses = "py-2 px-6 rounded-lg transition-colors font-normal";

        const submitButtonClass = (enabled: boolean, darkMode: boolean) =>
        enabled
            ? darkMode
            ? "bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
            : "bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
            : darkMode
            ? "bg-blue-600 text-gray-400 cursor-not-allowed"
            : "bg-blue-600 text-gray-300 cursor-not-allowed";

        const resetButtonClass = (darkMode: boolean) =>
        darkMode
            ? "bg-red-600 hover:bg-red-700 text-white"
            : "bg-red-600 hover:bg-red-700 text-white";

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

      <div className="text-center mt-8 space-x-4">
       <button
  onClick={handleSubmit}
  disabled={!isFormComplete()}
  className={`${buttonBaseClasses} ${submitButtonClass(isFormComplete(), darkMode)}`}
>
  បញ្ជូនទិន្នន័យ
</button>

<button
  onClick={handleReset}
  className={`${buttonBaseClasses} ${resetButtonClass(darkMode)}`}
>
  សម្អាតទិន្នន័យ
</button>

      </div>
    </div>
  );
};

export default SchoolInfrastructure;
