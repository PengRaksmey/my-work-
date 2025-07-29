import React from "react";

interface ButtonsPanelProps {
  isFormComplete: boolean;
  onSubmit: () => void;
  onReset: () => void;
  darkMode: boolean;
}

const buttonBaseClasses =
  "py-2 px-6 rounded-lg transition-colors font-normal w-full sm:w-auto";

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

const ButtonsPanel: React.FC<ButtonsPanelProps> = ({
  isFormComplete,
  onSubmit,
  onReset,
  darkMode,
}) => {
  return (
    <div className="mt-8 flex flex-col sm:flex-row justify-center gap-4">
      <button
        onClick={onSubmit}
        disabled={!isFormComplete}
        className={`${buttonBaseClasses} ${submitButtonClass(
          isFormComplete,
          darkMode
        )}`}
      >
        បញ្ជូនទិន្នន័យ
      </button>

      <button
        onClick={onReset}
        className={`${buttonBaseClasses} ${resetButtonClass(darkMode)}`}
      >
        សម្អាតទិន្នន័យ
      </button>
    </div>
  );
};

export default ButtonsPanel;
