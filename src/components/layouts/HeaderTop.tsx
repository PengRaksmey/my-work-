import { Avatar, Dropdown, Popover, Segmented, Select, Space } from "antd";
import { Header } from "antd/es/layout/layout";
import React, { useEffect } from "react";
import {
  DesktopOutlined,
  LogoutOutlined,
  MoonOutlined,
  ProfileOutlined,
  SunOutlined,
  UserOutlined,
  GlobalOutlined,
  SettingOutlined,
} from "@ant-design/icons";
import type { MenuProps } from "antd/lib";
import { config } from "../../utils/config";
import { useAppSettings } from "../../contexts/useAppSettings";
import { getAuthInfo } from "../../api/authServices";
import { useAuth } from "../../contexts/AuthContext";
import { BellAlertIcon } from "@heroicons/react/24/outline";
import { t } from "i18next";

interface HeaderTopProps {
  collapsed: boolean;
}

const HeaderTop: React.FC<HeaderTopProps> = ({ collapsed }) => {
  const { theme, resolvedTheme, lang, setTheme, setLang } = useAppSettings();
  const { auth, setAuth } = useAuth();

  useEffect(() => {
    const fetchAuth = async () => {
      const response = await getAuthInfo();
      setAuth(response);
    };
    fetchAuth();
  }, [setAuth]);

  const items: MenuProps["items"] = [
    {
      key: "username",
      label: auth.username ? `username: ${auth.username}` : "",
      disabled: true,
    },
    {
      type: "divider",
    },
    {
      key: "profile",
      label: (
        <div className="flex items-center justify-between py-2 px-1">
          <div className="flex items-center gap-2">
            <ProfileOutlined className="text-gray-500" />
            <span className="text-sm font-medium">Profile</span>
          </div>
        </div>
      ),
      extra: "⌘P",
      onClick: () => {
        window.location.href = "/profile";
      },
    },
    {
      type: "divider",
    },
    {
      key: "language",
      label: (
        <div className="flex items-center justify-between py-2 px-1">
          <div className="flex items-center gap-2">
            <GlobalOutlined className="text-gray-500" />
            <span className="text-sm font-medium">Language</span>
          </div>
          <div className="ml-4">
            <Select
              value={lang}
              className="w-32"
              size="small"
              variant="filled"
              onChange={(value) => {
                setLang(value);
              }}
              options={[
                { value: "km", label: "🇰🇭 ខ្មែរ" },
                { value: "en", label: "🇺🇸 English" },
              ]}
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      ),
    },
    {
      key: "theme",
      label: (
        <div className="flex items-center justify-between py-2 px-1">
          <div className="flex items-center gap-2">
            <SettingOutlined className="text-gray-500" />
            <span className="text-sm font-medium">Theme</span>
          </div>
          <div className="ml-4">
            <Segmented
              size="small"
              onChange={(value) => {
                setTheme(value as typeof theme);
              }}
              value={theme}
              options={[
                {
                  value: "light",
                  icon: <SunOutlined />,
                  title: "Light",
                },
                {
                  value: "dark",
                  icon: <MoonOutlined />,
                  title: "Dark",
                },
                {
                  value: "auto",
                  icon: <DesktopOutlined />,
                  title: "Auto",
                },
              ]}
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      ),
    },
    {
      type: "divider",
    },
    {
      key: "logout",
      danger: true,
      label: "Logout",
      icon: <LogoutOutlined />,
      onClick: (e) => {
        if (e.key === "logout") {
          localStorage.removeItem("token");
          window.location.href = "/login";
        }
      },
      extra: "⌘L",
    },
  ];

  return (
    <Header
      className="flex items-center justify-between px-4"
      style={{
        background: resolvedTheme === "dark" ? "#1f1f1f" : "#fff",
        borderBottom: resolvedTheme === "light" ? "1px solid #e0e0e0" : "none",
      }}
    >
      {/* Left section - Title */}
      <div className="flex items-center gap-4">
        {collapsed ? (
          <h2 className="hidden sm:block text-base md:text-lg font-bold whitespace-nowrap">
            ប្រព័ន្ធគ្រប់គ្រងសាលាបឋមសិក្សាគំរូ
          </h2>
        ) : (
          <h2 className="text-base md:text-lg font-bold whitespace-nowrap">
            {t("auth.login.title")}, {auth.fullname}! ✨
          </h2>
        )}
      </div>

      {/* Right section */}
      <div className="flex items-center gap-2 sm:gap-4">
        {/* Notification icon */}
        <Popover
          content={
            <div>
              <p>Notification 1</p>
              <p>Notification 2</p>
            </div>
          }
          title="Notifications"
          trigger="click"
        >
          <BellAlertIcon
            className="w-6 h-6 cursor-pointer hover:scale-110 transition-transform"
            style={{
              color: resolvedTheme === "dark" ? "#fff" : "#000",
            }}
          />
        </Popover>

        {/* User dropdown */}
        <Dropdown
          menu={{ items }}
          arrow
          trigger={["click"]}
          overlayClassName="min-w-72"
          placement="bottomRight"
          className="cursor-pointer hover:scale-110 transition-transform"
        >
          <a onClick={(e) => e.preventDefault()}>
            <Space>
              {auth.avatar ? (
                <Avatar src={config.avatar_path + auth.avatar} size={32} />
              ) : (
                <Avatar size={32} icon={<UserOutlined />} />
              )}
            </Space>
          </a>
        </Dropdown>
      </div>
    </Header>
  );
};

export default HeaderTop;
