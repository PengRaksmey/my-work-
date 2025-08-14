import React from "react";
import { Space, Button } from "antd";

interface Props {
  isFormComplete: boolean;
  onSubmit: () => void;
  onReset: () => void;
  darkMode?: boolean;
}

const ButtonsPanel: React.FC<Props> = ({ isFormComplete, onSubmit, onReset, darkMode }) => {
  return (
    <Space style={{ width: "100%", justifyContent: "flex-end" }}>
      <Button onClick={onReset}>កែសម្រួលឡើងវិញ</Button>
      <Button type="primary" onClick={onSubmit} disabled={!isFormComplete}>
        បញ្ជូន
      </Button>
    </Space>
  );
};

export default ButtonsPanel;
