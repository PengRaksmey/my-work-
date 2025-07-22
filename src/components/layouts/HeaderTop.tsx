import {
  Avatar,
  Badge,
  Button,
  Dropdown,
  Input,
  Popover,
  Segmented,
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
  QuestionCircleOutlined,
  MenuUnfoldOutlined,
} from "@ant-design/icons";
import type { MenuProps } from "antd/lib";
import { config } from "../../utils/config";
import { useAppSettings } from "../../contexts/useAppSettings";
import { getAuthInfo } from "../../api/authServices";
import { useAuth } from "../../contexts/AuthContext";
import { BellIcon, Cog6ToothIcon } from "@heroicons/react/24/outline";
import { Languages, Palette } from "lucide-react";

const { Search } = Input;

interface HeaderTopProps {
  collapsed: boolean;
  pageTitle?: string;
}

const HeaderTop: React.FC<HeaderTopProps> = ({ pageTitle }) => {
  const { theme, resolvedTheme, lang, setTheme, setLang } = useAppSettings();
  const { auth, setAuth } = useAuth();
  const [searchValue, setSearchValue] = useState("");
  const [notificationCount] = useState(3);
  const currentPageTitle = pageTitle || "ទំព័រដើម";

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
      className="flex items-center justify-between px-2 sm:px-4 lg:px-6 shadow-sm backdrop-blur-md"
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
      <div className="flex items-center gap-2 sm:gap-4 flex-1">
        {/* Page title */}
        <div className="flex items-center gap-2 sm:gap-3">
          <h1
            className={`text-sm sm:text-base lg:text-lg xl:text-xl font-bold tracking-tight truncate max-w-[100px] sm:max-w-[200px] lg:max-w-none ${
              resolvedTheme === "dark" ? "text-white" : "text-slate-900"
            }`}
            title={currentPageTitle}
          >
            {currentPageTitle}
          </h1>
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
        </div>

        {/* Ant Design Search - responsive */}
        <div className="hidden md:flex flex-1 max-w-xs lg:max-w-md ml-2 sm:ml-4 lg:ml-8">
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
      <div className="flex items-center gap-1 sm:gap-2">
        {/* Help button */}
        <Tooltip title="ជំនួយ">
          <Button
            type="text"
            shape="circle"
            icon={<QuestionCircleOutlined style={{ fontSize: "18px" }} />}
            size="large"
            className={`hover:scale-110 transition-transform hidden xl:flex ${
              resolvedTheme === "dark"
                ? "text-slate-300 hover:bg-slate-800"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          />
        </Tooltip>

        {/* Quick settings */}
        <Tooltip title="ការកំណត់រហ័ស">
          <Popover
            content={
              <div className="p-3 sm:p-4 space-y-3 sm:space-y-4 w-64 sm:w-72 lg:w-70">
                {/* Language Settings */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm sm:text-base font-medium">
                    <Languages className="w-4 h-4" />
                    <span>Language</span>
                  </div>
                  <Segmented
                    //className="w-full"
                    block
                    size="middle"
                    onChange={(value) => {
                      setLang(value as typeof lang);
                    }}
                    value={lang}
                    options={[
                      { value: "km", label: "🇰🇭 ខ្មែរ" },
                      { value: "en", label: "🇺🇸 Eng" },
                    ]}
                  />
                </div>

                {/* Theme Settings */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm sm:text-base font-medium">
                    <Palette className="w-4 h-4" />
                    <span>Theme</span>
                  </div>
                  <Segmented
                    block
                    size="middle"
                    onChange={(value) => {
                      setTheme(value as typeof theme);
                    }}
                    value={theme}
                    options={[
                      {
                        label: "Light",
                        value: "light",
                        icon: <SunOutlined />,
                      },
                      {
                        label: "Dark",
                        value: "dark",
                        icon: <MoonOutlined />,
                      },
                      {
                        label: "Auto",
                        value: "auto",
                        icon: <DesktopOutlined />,
                      },
                    ]}
                    onClick={(e) => e.stopPropagation()}
                  />
                </div>
              </div>
            }
            title="ការកំណត់រហ័ស"
            trigger="click"
            placement="bottom"
          >
            <Button
              type="text"
              shape="circle"
              icon={<Cog6ToothIcon className="w-5 h-5" />}
              size="large"
              className="hover:scale-110 transition-transform flex"
            />
          </Popover>
        </Tooltip>

        {/* Notifications */}
        <Tooltip title="ការជូនដំណឹង">
          <Popover
            content={
              <div className="w-72 sm:w-80 lg:w-96 max-h-80 sm:max-h-96 overflow-y-auto">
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
              className={`hover:scale-110 transition-transform relative flex ${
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
          className={`w-px h-6 mx-1 sm:mx-2 hidden sm:block ${
            resolvedTheme === "dark" ? "bg-slate-700" : "bg-slate-200"
          }`}
        />

        {/* User profile */}
        <Dropdown
          menu={{ items }}
          trigger={["click"]}
          placement="bottom"
          overlayClassName="user-dropdown min-w-80"
          arrow={{ pointAtCenter: true }}
        >
          <div
            className={`flex items-center gap-2 sm:gap-3 px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg cursor-pointer transition-colors ${
              resolvedTheme === "dark"
                ? "text-white hover:bg-slate-700/80"
                : "text-black hover:bg-slate-200/80"
            }`}
          >
            <div className="flex items-center gap-2 sm:gap-3">
              {auth.avatar ? (
                <Avatar
                  src={config.avatar_path + auth.avatar}
                  size={32}
                  className="sm:!w-10 sm:!h-10 ring-2 ring-blue-500 ring-opacity-20 hover:scale-110 transition-transform"
                />
              ) : (
                <Avatar
                  size={32}
                  icon={<UserOutlined style={{ fontSize: "16px" }} />}
                  className="sm:!w-10 sm:!h-10 ring-2 ring-blue-500 ring-opacity-20"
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
                  {auth.roles || "តួនាទី"}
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
