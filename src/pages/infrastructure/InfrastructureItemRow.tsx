import React from "react";

interface InfrastructureItem {
  id: number;
  label: string;
  hasStatus: boolean;
}

interface FormItemData {
  availability?: number;
  status?: number;
}

interface Props {
  item: InfrastructureItem;
  formData: Record<number, FormItemData>;
  handleChange: (id: number, field: keyof FormItemData, value: number) => void;
  resolvedTheme: string;
  errors: Record<number, { availability?: boolean; status?: boolean }>;
}

const getLabelColor = (darkMode: boolean, disabled = false) => {
  if (disabled) return "text-gray-400";
  return darkMode ? "text-white" : "text-gray-700";
};

const InfrastructureItemRow: React.FC<Props> = ({
  item,
  formData,
  handleChange,
  resolvedTheme,
  errors,
}) => {
  const { id, label, hasStatus } = item;
  const darkMode = resolvedTheme === "dark";

  const itemData = formData[id] || { availability: undefined, status: undefined };

  const isAvailable = itemData.availability === 1;
  const isNotAvailable = itemData.availability === 0;
  const isStatusDisabled = itemData.availability !== 1;

  const availabilityError = errors[id]?.availability;
  const statusError = errors[id]?.status;

  return (
    <div
      className={`grid grid-cols-1 md:grid-cols-3 gap-4 w-full items-start p-4 rounded-lg transition-all border ${
        darkMode
          ? "bg-slate-800 border-slate-600 hover:bg-slate-700"
          : "bg-white border-gray-200 hover:bg-gray-50"
      }`}
    >
      {/* Label */}
      <label
        htmlFor={`${id}_availability`}
        className={`font-semibold text-lg ${darkMode ? "text-white" : "text-gray-800"}`}
      >
        {label}
      </label>

      {/* Availability Section */}
      <div
        className={`flex flex-wrap items-center gap-2 sm:gap-4 ${
          availabilityError ? "border border-red-500 rounded-md p-2" : ""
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

        <div className="flex items-center gap-1">
          <input
            type="radio"
            id={`${id}_have`}
            name={`${id}_availability`}
            value="1"
            checked={isAvailable}
            onChange={(e) =>
              handleChange(id, "availability", parseInt(e.target.value))
            }
            className="form-radio h-5 w-5 text-blue-600"
          />
          <label
            htmlFor={`${id}_have`}
            className={darkMode ? "text-white" : "text-gray-900"}
          >
            មាន
          </label>
        </div>

        <div className="flex items-center gap-1">
          <input
            type="radio"
            id={`${id}_none`}
            name={`${id}_availability`}
            value="0"
            checked={isNotAvailable}
            onChange={(e) =>
              handleChange(id, "availability", parseInt(e.target.value))
            }
            className="form-radio h-5 w-5 text-blue-600"
          />
          <label
            htmlFor={`${id}_none`}
            className={darkMode ? "text-white" : "text-gray-900"}
          >
            គ្មាន
          </label>
        </div>
      </div>

      {/* Status Section (if applicable) */}
      {hasStatus && (
        <div
          className={`flex flex-wrap items-center gap-2 sm:gap-4 ${
            statusError ? "border border-red-500 rounded-md p-2" : ""
          }`}
          role="radiogroup"
          aria-labelledby={`${id}_status_label`}
          aria-invalid={statusError ? "true" : undefined}
          id={`${id}_status`}
        >
          <span
            id={`${id}_status_label`}
            className={`font-medium select-none ${getLabelColor(
              darkMode,
              isStatusDisabled
            )}`}
          >
            ស្ថានភាព៖
          </span>

          <div className="flex items-center gap-1">
            <input
              type="radio"
              id={`${id}_functional`}
              name={`${id}_status`}
              value="1"
              checked={itemData.status === 1}
              onChange={(e) =>
                handleChange(id, "status", parseInt(e.target.value))
              }
              disabled={isStatusDisabled}
              className={`form-radio h-5 w-5 text-green-600 ${
                isStatusDisabled ? "cursor-not-allowed bg-gray-200" : ""
              }`}
            />
            <label
              htmlFor={`${id}_functional`}
              className={
                isStatusDisabled
                  ? "text-gray-400"
                  : darkMode
                  ? "text-white"
                  : "text-gray-900"
              }
            >
              ដំណើរការ
            </label>
          </div>

          <div className="flex items-center gap-1">
            <input
              type="radio"
              id={`${id}_broken`}
              name={`${id}_status`}
              value="0"
              checked={itemData.status === 0}
              onChange={(e) =>
                handleChange(id, "status", parseInt(e.target.value))
              }
              disabled={isStatusDisabled}
              className={`form-radio h-5 w-5 text-red-600 ${
                isStatusDisabled ? "cursor-not-allowed bg-gray-200" : ""
              }`}
            />
            <label
              htmlFor={`${id}_broken`}
              className={
                isStatusDisabled
                  ? "text-gray-400"
                  : darkMode
                  ? "text-white"
                  : "text-gray-900"
              }
            >
              មិនដំណើរការ
            </label>
          </div>
        </div>
      )}
    </div>
  );
};

export default InfrastructureItemRow;
