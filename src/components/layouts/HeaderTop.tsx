// import {
//   Avatar,
//   Dropdown,
//   Input,
//   Popover,
//   Segmented,
//   Select,
//   Space,
// } from "antd";
// import { Header } from "antd/es/layout/layout";
// import React, { useEffect, useState } from "react";
// import {
//   AlertOutlined,
//   DesktopOutlined,
//   LogoutOutlined,
//   MoonOutlined,
//   ProfileOutlined,
//   SunOutlined,
//   UserOutlined,
// } from "@ant-design/icons";
// import type { MenuProps } from "antd/lib";
// import { getUserInfo } from "../../api/userService";
// import { config } from "../../utils/config";
// import { useAppSettings } from "../../contexts/useAppSettings";

// // interface HeaderTopProps {
// //   onThemeChange: (theme: string) => void;
// //   currentTheme: string;
// //   onLangChange: (lang: string) => void;
// //   currentLang: string;
// //   collapsed: boolean;
// // }

// // const HeaderTop: React.FC<HeaderTopProps> = ({
// //   onThemeChange,
// //   currentTheme,
// //   onLangChange,
// //   currentLang,
// //   collapsed,
// // }) => {
// //   const [user, setUser] = useState<{
// //     id?: number;
// //     fullname?: string;
// //     username?: string;
// //     email?: string;
// //     phone?: string;
// //     gender?: boolean;
// //     avatar?: string | null;
// //     is_active?: boolean;
// //     roles?: string[];
// //     permissions?: string[];
// //   }>({});

// //   const fetchUser = async () => {
// //     const response = await getUserInfo();
// //     setUser(response);
// //   };
// //   useEffect(() => {
// //     fetchUser();
// //   }, []);

// //   const items: MenuProps["items"] = [
// //     {
// //       key: "username",
// //       label: user.username ? `username: ${user.username}` : "",
// //       disabled: true,
// //     },
// //     {
// //       type: "divider",
// //     },
// //     {
// //       key: "2",
// //       label: "Profile",
// //       icon: <ProfileOutlined />,
// //       extra: "⌘P",
// //     },
// //     {
// //       key: "logout",
// //       danger: true,
// //       label: "Logout",
// //       icon: <LogoutOutlined />,
// //       onClick: (e) => {
// //         if (e.key === "logout") {
// //           localStorage.removeItem("token");
// //           window.location.href = "/login";
// //         }
// //       },
// //       extra: "⌘L",
// //     },
// //   ];
// //   return (
// //     <div>
// //       <Header
// //         className="flex justify-between"
// //         style={{ background: currentTheme === "dark" ? "#1f1f1f" : "#fff" }}
// //       >
// //         <Space>
// //           {collapsed && (
// //             <h2 className="text-lg font-bold">ប្រព័ន្ធគ្រប់គ្រង</h2>
// //           )}
// //         </Space>
// //         <div className="w-1/3 flex justify-center items-center">
// //           <Input.Search
// //             placeholder="Search"
// //             size="large"
// //             className="text-center"
// //           />
// //         </div>
// //         <div className="flex gap-x-4 justify-between items-center">
// //           <Select
// //             value={currentLang}
// //             className="w-28"
// //             onChange={(value) => {
// //               onLangChange(value);
// //               localStorage.setItem("appLang", value);
// //             }}
// //             options={[
// //               { value: "kmKH", label: "🇰🇭 ខ្មែរ" },
// //               { value: "enUS", label: "🇺🇸 English" },
// //             ]}
// //           />
// //           <Segmented
// //             onChange={(value) => {
// //               onThemeChange(value);
// //               localStorage.setItem("appThemeMode", value);
// //             }}
// //             defaultValue={currentTheme}
// //             options={[
// //               { value: "light", icon: <SunOutlined /> },
// //               { value: "dark", icon: <MoonOutlined /> },
// //             ]}
// //           />
// //           <Popover
// //             content={
// //               <div>
// //                 <p>Content</p>
// //                 <p>Content</p>
// //               </div>
// //             }
// //             title="Notifications"
// //             trigger="click"
// //           >
// //             <AlertOutlined className="text-2xl" />
// //           </Popover>

// //           <Dropdown
// //             menu={{ items }}
// //             //placement="bottom"
// //             arrow
// //             trigger={["click"]}
// //           >
// //             <a onClick={(e) => e.preventDefault()}>
// //               <Space>
// //                 {user.avatar ? (
// //                   <Avatar src={config.avatar_path + user.avatar} size={35} />
// //                 ) : (
// //                   <Avatar size={35} icon={<UserOutlined />} />
// //                 )}
// //               </Space>
// //             </a>
// //           </Dropdown>
// //         </div>
// //       </Header>
// //     </div>
// //   );
// // };

// // export default HeaderTop;

// interface HeaderTopProps {
//   collapsed: boolean;
// }
// const HeaderTop: React.FC<HeaderTopProps> = ({ collapsed }) => {
//   const { theme, resolvedTheme, lang, setTheme, setLang } = useAppSettings();

//   const [user, setUser] = useState<{
//     id?: number;
//     fullname?: string;
//     username?: string;
//     email?: string;
//     phone?: string;
//     gender?: boolean;
//     avatar?: string | null;
//     is_active?: boolean;
//     roles?: string[];
//     permissions?: string[];
//   }>({});

//   const fetchUser = async () => {
//     const response = await getUserInfo();
//     setUser(response);
//   };
//   useEffect(() => {
//     fetchUser();
//   }, []);

//   const items: MenuProps["items"] = [
//     {
//       key: "username",
//       label: user.username ? `username: ${user.username}` : "",
//       disabled: true,
//     },
//     {
//       type: "divider",
//     },
//     {
//       key: "2",
//       label: "Profile",
//       icon: <ProfileOutlined />,
//       extra: "⌘P",
//     },
//     {
//       key: "logout",
//       danger: true,
//       label: "Logout",
//       icon: <LogoutOutlined />,
//       onClick: (e) => {
//         if (e.key === "logout") {
//           localStorage.removeItem("token");
//           window.location.href = "/login";
//         }
//       },
//       extra: "⌘L",
//     },
//   ];
//   return (
//     <div>
//       <Header
//         className="flex justify-between"
//         style={{ background: resolvedTheme === "dark" ? "#1f1f1f" : "#fff" }}
//       >
//         <Space>
//           {collapsed && (
//             <h2 className="text-base md:text-lg font-bold text-center">
//               ប្រព័ន្ធគ្រប់គ្រង
//             </h2>
//           )}
//         </Space>
//         <div className="w-1/3 flex justify-center items-center">
//           <Input.Search
//             placeholder="Search"
//             size="large"
//             className="text-center"
//           />
//         </div>
//         <div className="flex gap-x-4 justify-between items-center">
//           <Select
//             value={lang}
//             className="w-28"
//             onChange={(value) => {
//               setLang(value);
//             }}
//             options={[
//               { value: "km", label: "🇰🇭 ខ្មែរ" },
//               { value: "en", label: "🇺🇸 English" },
//             ]}
//           />
//           <Segmented
//             onChange={(value) => {
//               setTheme(value as typeof theme);
//             }}
//             defaultValue={theme}
//             options={[
//               { value: "light", icon: <SunOutlined /> },
//               { value: "dark", icon: <MoonOutlined /> },
//               { value: "auto", icon: <DesktopOutlined /> },
//             ]}
//           />
//           <Popover
//             content={
//               <div>
//                 <p>Content</p>
//                 <p>Content</p>
//               </div>
//             }
//             title="Notifications"
//             trigger="click"
//           >
//             <AlertOutlined className="text-2xl" />
//           </Popover>

//           <Dropdown
//             menu={{ items }}
//             //placement="bottom"
//             arrow
//             trigger={["click"]}
//           >
//             <a onClick={(e) => e.preventDefault()}>
//               <Space>
//                 {user.avatar ? (
//                   <Avatar src={config.avatar_path + user.avatar} size={35} />
//                 ) : (
//                   <Avatar size={35} icon={<UserOutlined />} />
//                 )}
//               </Space>
//             </a>
//           </Dropdown>
//         </div>
//       </Header>
//     </div>
//   );
// };

// export default HeaderTop;

import {
  Avatar,
  Dropdown,
  Input,
  Popover,
  Segmented,
  Select,
  Space,
  Grid,
} from "antd";
import { Header } from "antd/es/layout/layout";
import React, { useEffect, useState } from "react";
import {
  AlertOutlined,
  DesktopOutlined,
  LogoutOutlined,
  MoonOutlined,
  ProfileOutlined,
  SunOutlined,
  UserOutlined,
  SettingOutlined,
} from "@ant-design/icons";
import type { MenuProps } from "antd/lib";
import { config } from "../../utils/config";
import { useAppSettings } from "../../contexts/useAppSettings";
import { getAuthInfo } from "../../api/authServices";
import { useAuth } from "../../contexts/AuthContext";

const { useBreakpoint } = Grid;

interface AuthInfo {
  id?: number;
  fullname?: string;
  username?: string;
  email?: string;
  phone?: string;
  gender?: boolean;
  avatar?: string | null;
  is_active?: boolean;
  roles?: string[];
  permissions?: string[];
}

interface HeaderTopProps {
  collapsed: boolean;
  //auth: AuthInfo;
}

const HeaderTop: React.FC<HeaderTopProps> = ({ collapsed }) => {
  const { theme, resolvedTheme, lang, setTheme, setLang } = useAppSettings();
  const screens = useBreakpoint();
  const [settingsVisible, setSettingsVisible] = useState(false);
  //const [auth, setAuth] = useState<AuthInfo>({});
  const { auth, setAuth } = useAuth();

  useEffect(() => {
    const fetchAuth = async () => {
      const response = await getAuthInfo();
      setAuth(response);
    };
    fetchAuth();
  }, []);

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
      key: "2",
      label: "Profile",
      icon: <ProfileOutlined />,
      extra: "⌘P",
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

  const settingsContent = (
    <div className="flex flex-col gap-4 p-2">
      <Select
        value={lang}
        className="w-full"
        onChange={(value) => {
          setLang(value);
        }}
        options={[
          { value: "km", label: "🇰🇭 ខ្មែរ" },
          { value: "en", label: "🇺🇸 English" },
        ]}
      />

      <Segmented
        onChange={(value) => {
          setTheme(value as typeof theme);
        }}
        defaultValue={theme}
        options={[
          { value: "light", icon: <SunOutlined /> },
          { value: "dark", icon: <MoonOutlined /> },
          { value: "auto", icon: <DesktopOutlined /> },
        ]}
        block
      />
    </div>
  );

  return (
    <Header
      className="flex items-center justify-between px-4"
      style={{ background: resolvedTheme === "dark" ? "#1f1f1f" : "#fff" }}
    >
      {/* Left section - Title */}
      <div className="flex items-center gap-4">
        {collapsed && (
          <h2 className="hidden sm:block text-base md:text-lg font-bold whitespace-nowrap">
            ប្រព័ន្ធគ្រប់គ្រងសាលាបឋមសិក្សាគំរូ
          </h2>
        )}
      </div>

      {/* Middle section */}
      <div className="flex mx-4 max-w-2xl items-center w-1/3">
        <Input.Search
          placeholder="Search"
          size="large"
          className="w-full"
          name="search"
        />
      </div>

      {/* Right section */}
      <div className="flex items-center gap-2 sm:gap-4">
        {/* Settings popover (mobile only) */}
        {!screens.md ? (
          <Popover
            open={settingsVisible}
            onOpenChange={setSettingsVisible}
            content={settingsContent}
            trigger="click"
            title="Settings"
          >
            <SettingOutlined className="text-xl cursor-pointer" />
          </Popover>
        ) : (
          <>
            {/* Desktop language selector */}
            <Select
              value={lang}
              className="w-28"
              onChange={(value) => {
                setLang(value);
              }}
              options={[
                { value: "km", label: "🇰🇭 ខ្មែរ" },
                { value: "en", label: "🇺🇸 English" },
              ]}
            />

            {/* Desktop theme switcher */}
            <Segmented
              onChange={(value) => {
                setTheme(value as typeof theme);
              }}
              defaultValue={theme}
              options={[
                { value: "light", icon: <SunOutlined /> },
                { value: "dark", icon: <MoonOutlined /> },
                { value: "auto", icon: <DesktopOutlined /> },
              ]}
            />
          </>
        )}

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
          <AlertOutlined className="text-xl cursor-pointer" />
        </Popover>

        {/* User dropdown */}
        <Dropdown menu={{ items }} arrow trigger={["click"]}>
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
