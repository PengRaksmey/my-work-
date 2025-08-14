import React from "react";

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  resolvedTheme: "light" | "dark" | "auto";
  titleSizePx?: string; // e.g., "32px"
  subtitleSizePx?: string; // e.g., "20px"
  fontFamily?: string;
}

const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  subtitle,
  resolvedTheme,
  titleSizePx = "32px",
  subtitleSizePx = "20px",
  fontFamily,
}) => {
  return (
    <div>
      <h2
        className="text-center font-bold bg-gradient-to-r from-indigo-500 to-purple-600 bg-clip-text text-transparent mb-2"
        style={{ fontFamily, fontSize: titleSizePx }}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className={`text-center mb-6 ${
            resolvedTheme === "dark" ? "text-gray-300" : "text-gray-500"
          }`}
          style={{ fontFamily, fontSize: subtitleSizePx }}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
};

export default SectionHeader;


