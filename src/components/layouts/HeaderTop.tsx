import {
  Avatar,
  Badge,
  Button,
  Dropdown,
  Input,
  Popover,
  Segmented,
  Select,
  Space,
  Tooltip,
} from "antd";
import { Header } from "antd/es/layout/layout";
import React, { useEffect, useState } from "react";
import {
  DesktopOutlined,
  LogoutOutlined,
  MoonOutlined,
  ProfileOutlined,
  SunOutlined,
  UserOutlined,
  GlobalOutlined,
  SettingOutlined,
  QuestionCircleOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
} from "@ant-design/icons";
import type { MenuProps } from "antd/lib";
import { config } from "../../utils/config";
import { useAppSettings } from "../../contexts/useAppSettings";
import { getAuthInfo } from "../../api/authServices";
import { useAuth } from "../../contexts/AuthContext";
import { BellIcon, Cog6ToothIcon } from "@heroicons/react/24/outline";
import { t } from "i18next";
import { useLocation } from "react-router-dom";

const { Search } = Input;

interface HeaderTopProps {
  collapsed: boolean;
}

const getPageTitle = (pathname: string): string => {
  const pathMap: { [key: string]: string } = {
    "/": "ទំព័រដើម",
    "/general": "ទូទៅ",
    "/infrastructure": "ហេដ្ឋារចនាសម្ព័ន្ធ",
    "/evaluation": "ការវាយតម្លៃ",
    "/admin_panel": "បន្ទប់គ្រប់គ្រង",
    "/user_mgt/users": "អ្នកប្រើប្រាស់",
    "/user_mgt/roles": "តួនាទី",
    "/user_mgt/permissions": "សិទ្ធិអនុញ្ញាត",
    "/school_mgt/schools": "សាលា",
    "/school_mgt/regions": "តំបន់",
    "/school_mgt/provinces": "ខេត្ត",
    "/school_mgt/districts": "ស្រុក",
    "/school_mgt/communes": "ឃុំ",
    "/school_mgt/clusters": "ចង្អុល",
    "/school_mgt/project-types": "ប្រភេទគម្រោង",
  };

  return pathMap[pathname] || "ទំព័រដើម";
};

const HeaderTop: React.FC<HeaderTopProps> = ({ collapsed }) => {
  const { theme, resolvedTheme, lang, setTheme, setLang } = useAppSettings();
  const { auth, setAuth } = useAuth();
  const location = useLocation();
  const [searchValue, setSearchValue] = useState("");
  const [notificationCount] = useState(3);
  const currentPageTitle = getPageTitle(location.pathname);

  const handleSearch = (value: string) => {
    if (value.trim()) {
      console.log("Searching for:", value);
      // Implement search functionality here
    }
  };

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
      className="flex items-center justify-between px-4 lg:px-6 shadow-sm backdrop-blur-sm"
      style={{
        background:
          resolvedTheme === "dark"
            ? "rgba(31, 31, 31, 0.95)"
            : "rgba(255, 255, 255, 0.95)",
        borderBottom:
          resolvedTheme === "light"
            ? "1px solid rgba(0, 0, 0, 0.06)"
            : "1px solid rgba(255, 255, 255, 0.06)",
        backdropFilter: "blur(8px)",
        transition: "all 0.3s ease",
      }}
    >
      {/* Left section - Page info and search */}
      <div className="flex items-center gap-4 flex-1">
        {/* Page title */}
        <div className="flex items-center gap-3">
          <h1
            className={`text-lg lg:text-xl font-bold tracking-tight ${
              resolvedTheme === "dark" ? "text-white" : "text-slate-900"
            }`}
          >
            {currentPageTitle}
          </h1>
          {location.pathname !== "/" && (
            <div
              className={`hidden sm:flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium ${
                resolvedTheme === "dark"
                  ? "bg-slate-800 text-slate-300"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              <div
                className={`w-1.5 h-1.5 rounded-full ${
                  resolvedTheme === "dark" ? "bg-blue-400" : "bg-blue-500"
                }`}
              />
              ទំព័រសកម្ម
            </div>
          )}
        </div>

        {/* Ant Design Search - hidden on mobile */}
        <div className="hidden lg:flex flex-1 max-w-md ml-8">
          <Search
            size="large"
            placeholder="ស្វែងរក..."
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            onPressEnter={() => handleSearch(searchValue)}
            allowClear
            enterButton
          />
        </div>
      </div>

      {/* Right section - Actions */}
      <div className="flex items-center gap-2">
        {/* Help button */}
        <Tooltip title="ជំនួយ">
          <Button
            type="text"
            shape="circle"
            icon={<QuestionCircleOutlined style={{ fontSize: "18px" }} />}
            size="large"
            className={`hover:scale-110 transition-transform hidden sm:flex ${
              resolvedTheme === "dark"
                ? "text-slate-300 hover:bg-slate-800"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          />
        </Tooltip>

        {/* Quick settings */}
        <Tooltip title="ការកំណត់រហ័ស">
          <Button
            type="text"
            shape="circle"
            icon={<Cog6ToothIcon className="w-5 h-5" />}
            size="large"
            className={`hover:scale-110 transition-transform hidden md:flex ${
              resolvedTheme === "dark"
                ? "text-slate-300 hover:bg-slate-800"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          />
        </Tooltip>

        {/* Notifications */}
        <Tooltip title="ការជូនដំណឹង">
          <Popover
            content={
              <div className="w-80 max-h-96 overflow-y-auto">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold">ការជូនដំណឹង</h3>
                  <Button type="text" size="small">
                    សម្អាត
                  </Button>
                </div>
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className={`p-3 rounded-lg border ${
                        resolvedTheme === "dark"
                          ? "bg-slate-800 border-slate-700"
                          : "bg-slate-50 border-slate-200"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0" />
                        <div className="flex-1">
                          <p className="text-sm font-medium">
                            ការជូនដំណឹងថ្មី #{i}
                          </p>
                          <p className="text-xs text-slate-500 mt-1">
                            កាលពី {i} នាទីមុន
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 pt-3 border-t">
                  <Button type="link" size="small" className="w-full">
                    មើលការជូនដំណឹងទាំងអស់
                  </Button>
                </div>
              </div>
            }
            title={null}
            trigger="click"
            placement="bottomRight"
            overlayClassName="notification-popover"
          >
            <Button
              type="text"
              shape="circle"
              size="large"
              className={`hover:scale-110 transition-transform relative ${
                resolvedTheme === "dark"
                  ? "text-slate-300 hover:bg-slate-800"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Badge count={notificationCount} size="default" offset={[-2, 2]}>
                <BellIcon className="w-5 h-5" />
              </Badge>
            </Button>
          </Popover>
        </Tooltip>

        {/* Divider */}
        <div
          className={`w-px h-6 mx-2 ${
            resolvedTheme === "dark" ? "bg-slate-700" : "bg-slate-200"
          }`}
        />

        {/* User profile */}
        <Dropdown
          menu={{ items }}
          trigger={["click"]}
          placement="bottomRight"
          overlayClassName="user-dropdown min-w-80"
        >
          <div className="flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer transition-colors hover:bg-slate-100 dark:hover:bg-slate-800">
            <div className="flex items-center gap-3">
              {auth.avatar ? (
                <Avatar
                  src={config.avatar_path + auth.avatar}
                  size={40}
                  className="ring-2 ring-blue-500 ring-opacity-20 hover:scale-110 transition-transform"
                />
              ) : (
                <Avatar
                  size={40}
                  icon={<UserOutlined style={{ fontSize: "20px" }} />}
                  className="ring-2 ring-blue-500 ring-opacity-20"
                />
              )}
              <div className="hidden sm:block text-left">
                <div
                  className={`text-sm font-semibold ${
                    resolvedTheme === "dark" ? "text-white" : "text-slate-900"
                  }`}
                >
                  {auth.fullname || "អ្នកប្រើប្រាស់"}
                </div>
                <div
                  className={`text-xs ${
                    resolvedTheme === "dark"
                      ? "text-slate-400"
                      : "text-slate-500"
                  }`}
                >
                  {auth.role_name || "តួនាទី"}
                </div>
              </div>
            </div>
            <MenuUnfoldOutlined
              style={{ fontSize: "16px" }}
              className={`hidden sm:block ${
                resolvedTheme === "dark" ? "text-slate-400" : "text-slate-500"
              }`}
            />
          </div>
        </Dropdown>
      </div>
    </Header>
  );
};

export default HeaderTop;
