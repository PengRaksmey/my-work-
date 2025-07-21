// import { Breadcrumb, Layout, Menu, type MenuProps } from "antd";
// import {
//   FormOutlined,
//   HomeOutlined,
//   PicLeftOutlined,
//   SettingOutlined,
// } from "@ant-design/icons";
// import { useEffect, useState, useMemo } from "react";
// import Sider from "antd/es/layout/Sider";
// import logo from "../../assets/logo.png";
// import { Content, Footer } from "antd/es/layout/layout";
// import { Outlet, useLocation, useNavigate } from "react-router-dom";
// import { useAppSettings } from "../../contexts/useAppSettings";
// import HeaderTop from "./HeaderTop";
// import MenuItem from "antd/es/menu/MenuItem";
// import { useAuth } from "../../contexts/AuthContext";
// import { useTranslation } from "react-i18next";
// import Title from "antd/es/typography/Title";
// import { LayoutDashboard } from "lucide-react";

// type MenuItem = Required<MenuProps>["items"][number] & {
//   permission?: string;
//   children?: MenuItem[];
// };

// const getMenuItems = (t: (key: string) => string): MenuItem[] => [
//   {
//     type: "divider",
//   },
//   {
//     key: "/",
//     label: t("menu.overview"),
//     icon: <LayoutDashboard />,
//     className: "font-bold",
//   },
//   {
//     key: "general",
//     label: t("menu.general"),
//     icon: <PicLeftOutlined />,
//     className: "font-bold",
//     children: [
//       {
//         key: "school_information",
//         label: t("menu.school_information"),
//         className: "font-normal",
//       },
//       {
//         key: "student_information",
//         label: t("menu.student_information"),
//         className: "font-normal",
//       },
//       {
//         key: "teacher_information",
//         label: t("menu.teacher_information"),
//         className: "font-normal",
//       },
//     ],
//   },
//   {
//     key: "infrastructure",
//     label: t("menu.infrastructure"),
//     icon: <HomeOutlined />,
//     className: "font-bold",
//     children: [
//       {
//         key: "classroom_management",
//         label: t("menu.classroom_management"),
//         className: "font-normal",
//       },
//       {
//         key: "equipment_management",
//         label: t("menu.equipment_management"),
//         className: "font-normal",
//       },
//       {
//         key: "library_management",
//         label: t("menu.library_management"),
//         className: "font-normal",
//       },
//     ],
//   },
//   {
//     key: "evaluation",
//     label: t("menu.evaluation"),
//     icon: <FormOutlined />,
//     className: "font-bold",
//     children: [
//       {
//         key: "evaluation_criteria",
//         label: t("menu.evaluation_criteria"),
//         className: "font-normal",
//       },
//       {
//         key: "evaluation_results",
//         label: t("menu.evaluation_results"),
//         className: "font-normal",
//       },
//     ],
//   },
//   {
//     type: "divider",
//   },
//   {
//     key: "admin_panel",
//     label: t("menu.admin_panel"),
//     icon: <SettingOutlined />,
//     className: "font-bold",
//     children: [
//       // User Management as submenu
//       {
//         key: "user_mgt",
//         label: t("menu.user_management"),
//         type: "group",
//         children: [
//           {
//             key: "user_mgt/users",
//             label: t("menu.users"),
//             permission: "access-users",
//             className: "font-normal",
//           },
//           {
//             key: "user_mgt/roles",
//             label: t("menu.roles"),
//             permission: "access-roles",
//             className: "font-normal",
//           },
//           {
//             key: "user_mgt/permissions",
//             label: t("menu.permissions"),
//             permission: "access-permissions",
//             className: "font-normal",
//           },
//         ],
//       },
//       // School Management as submenu
//       {
//         key: "school_mgt",
//         label: t("menu.school_management"),
//         type: "group",
//         children: [
//           {
//             key: "school_mgt/schools",
//             label: t("menu.schools"),
//             permission: "access-schools",
//             className: "font-normal",
//           },
//           {
//             key: "school_mgt/regions",
//             label: t("menu.regions"),
//             permission: "access-regions",
//             className: "font-normal",
//           },
//           {
//             key: "school_mgt/provinces",
//             label: t("menu.provinces"),
//             permission: "access-provinces",
//             className: "font-normal",
//           },
//           {
//             key: "school_mgt/districts",
//             label: t("menu.districts"),
//             permission: "access-districts",
//             className: "font-normal",
//           },
//           {
//             key: "school_mgt/communes",
//             label: t("menu.communes"),
//             permission: "access-communes",
//             className: "font-normal",
//           },
//           {
//             key: "school_mgt/clusters",
//             label: t("menu.clusters"),
//             // permission: "access-clusters",
//             className: "font-normal",
//           },
//           {
//             key: "school_mgt/project-types",
//             label: t("menu.project_types"),
//             permission: "access-project-types",
//             className: "font-normal",
//           },
//         ],
//       },
//     ],
//   },
// ];

// const getLabelFromKey = (items: MenuItem[], key: string): string | null => {
//   for (const item of items) {
//     if (!item || item.type === "divider") continue;

//     if ("key" in item && item.key === key && "label" in item) {
//       return typeof item.label === "string" ? item.label : String(item.label);
//     }

//     if ("children" in item && item.children) {
//       const childLabel = getLabelFromKey(item.children as MenuItem[], key);
//       if (childLabel) return childLabel;
//     }
//   }
//   return null;
// };

// const findKeyPath = (items: MenuItem[], targetKey: string): string[] | null => {
//   for (const item of items) {
//     if (!item) continue;

//     if (item.key === targetKey) return [item.key];

//     if ("children" in item && item.children) {
//       const childPath = findKeyPath(item.children as MenuItem[], targetKey);
//       if (childPath && typeof item.key === "string")
//         return [...childPath, item.key];
//     }
//   }
//   return null;
// };

// const MainLayout: React.FC = () => {
//   const { resolvedTheme } = useAppSettings();
//   const [collapsed, setCollapsed] = useState(false);
//   const location = useLocation();
//   const navigate = useNavigate();
//   const [keyPath, setKeyPath] = useState<string[]>([]);
//   const { t } = useTranslation();

//   const { auth } = useAuth();
//   const permissions = auth?.permissions || [];

//   const items = useMemo(() => getMenuItems(t), [t]);

//   useEffect(() => {
//     if (!localStorage.getItem("token")) {
//       navigate("/login");
//     }
//     const pathKey = location.pathname.replace("/", "") || "/";
//     const matchedKeyPath = findKeyPath(items, pathKey);
//     if (matchedKeyPath) {
//       setKeyPath(matchedKeyPath);
//     }
//   }, [location.pathname, navigate, items]);
//   if (!localStorage.getItem("token")) {
//     return null; // or a loading spinner
//   }

//   const filterMenuItems = (
//     items: MenuItem[],
//     permissions: string[] | undefined
//   ): MenuItem[] => {
//     return items
//       .filter(
//         (item) => !item.permission || permissions?.includes(item.permission)
//       )
//       .map((item) => {
//         if (item.children) {
//           // Recursively filter children
//           const filteredChildren = filterMenuItems(item.children, permissions);
//           // Only keep the parent if it has children or no permission requirement
//           if (filteredChildren.length > 0 || !item.permission) {
//             return { ...item, children: filteredChildren };
//           }
//           return null;
//         }
//         return item;
//       })
//       .filter((item): item is MenuItem => item !== null); // Type guard to filter out nulls
//   };

//   // Usage:
//   const filteredItems = filterMenuItems(items, permissions);

//   return (
//     <Layout style={{ minHeight: "100vh" }}>
//       <Sider
//         collapsible
//         collapsed={collapsed}
//         onCollapse={setCollapsed}
//         breakpoint="lg"
//         collapsedWidth={60}
//         onBreakpoint={(broken) => setCollapsed(broken)}
//         theme={resolvedTheme === "dark" ? "dark" : "light"}
//         width={300}
//         style={{
//           minHeight: "100vh",
//           position: "sticky",
//           top: 0,
//           zIndex: 99,
//           borderRight: resolvedTheme === "light" ? "1px solid #e0e0e0" : "none",
//         }}
//       >
//         <div className="demo-logo-vertical flex flex-col items-center justify-center py-4">
//           <img
//             src={logo}
//             alt="logo"
//             className="w-42 h-auto object-contain mb-1"
//           />
//           {!collapsed && (
//             <Title
//               level={3}
//               className={`font-bold text-center ${
//                 resolvedTheme === "dark" ? "text-white" : ""
//               }`}
//             >
//               ប្រព័ន្ធគ្រប់គ្រង <br />
//               សាលាបឋមសិក្សាគំរូ
//             </Title>
//           )}
//         </div>

//         <Menu
//           selectedKeys={[location.pathname.replace("/", "") || "/"]}
//           openKeys={keyPath}
//           onOpenChange={(keys) => setKeyPath(keys)}
//           mode="inline"
//           // items={items}
//           items={filteredItems}
//           theme={resolvedTheme === "dark" ? "dark" : "light"}
//           onClick={(e) => {
//             navigate(e.key);
//             setKeyPath(e.keyPath);
//           }}
//         />
//       </Sider>
//       <Layout
//         className="dot-background"
//         style={
//           {
//             "--dot-color": resolvedTheme === "dark" ? "#444" : "#ddd",
//           } as React.CSSProperties
//         }
//       >
//         <HeaderTop collapsed={collapsed} />
//         <Content className="px-2 md:px-4">
//           <Breadcrumb
//             style={{ margin: "16px 0" }}
//             items={keyPath
//               .slice()
//               .reverse()
//               .map((k) => ({
//                 title: getLabelFromKey(items, k) || k,
//               }))}
//           />
//           <div
//             className={`
//       p-2 md:p-6
//       min-h-[360px]
//       rounded-lg
//       ${resolvedTheme === "dark" ? "bg-[#1f1f1f]" : "bg-white"}
//       transition-all
//     `}
//           >
//             <Outlet />
//           </div>
//         </Content>

//         <Footer
//           className="dot-background text-center py-2 md:py-4"
//           style={
//             {
//               "--dot-color": resolvedTheme === "dark" ? "#444" : "#ddd",
//             } as React.CSSProperties
//           }
//         >
//           ប្រព័ន្ធគ្រប់គ្រងសាលាបឋមសិក្សាគំរូ ©{new Date().getFullYear()}{" "}
//           នាយកដ្ឋានបឋមសិក្សា
//         </Footer>
//       </Layout>
//     </Layout>
//   );
// };

// export default MainLayout;

import { Breadcrumb, Layout, Menu, type MenuProps } from "antd";
import {
  FormOutlined,
  HomeOutlined,
  PicLeftOutlined,
  SettingOutlined,
  UserOutlined,
  SafetyOutlined,
  BankOutlined,
  EnvironmentOutlined,
  BookOutlined,
} from "@ant-design/icons";
import { useEffect, useState, useMemo } from "react";
import Sider from "antd/es/layout/Sider";
import logo from "../../assets/logo.png";
import { Content, Footer } from "antd/es/layout/layout";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAppSettings } from "../../contexts/useAppSettings";
import HeaderTop from "./HeaderTop";
import MenuItem from "antd/es/menu/MenuItem";
import { useAuth } from "../../contexts/AuthContext";
import { useTranslation } from "react-i18next";
import Title from "antd/es/typography/Title";
import {
  LayoutDashboard,
  Users,
  School,
  BookOpen,
  BarChart3,
  Settings,
  Building2,
  GraduationCap,
  ShieldCheck,
  MapPin,
  FolderOpen,
} from "lucide-react";

type MenuItem = Required<MenuProps>["items"][number] & {
  permission?: string;
  children?: MenuItem[];
};

const getMenuItems = (
  t: (key: string) => string,
  themeConfig: {
    token?: { fontSize?: number; fontSizeLG?: number; fontSizeXL?: number };
  }
): MenuItem[] => {
  // Get font sizes from themeConfig and increase them
  const baseFontSize = themeConfig?.token?.fontSize || 16;
  const largeFontSize = (themeConfig?.token?.fontSizeLG || 18) + 2;
  const xlFontSize = (themeConfig?.token?.fontSizeXL || 20) + 2;

  return [
    {
      type: "divider",
    },
    {
      key: "/",
      label: t("menu.overview"),
      icon: <LayoutDashboard size={xlFontSize} />,
      className: "font-bold",
      style: { fontSize: `${largeFontSize}px` },
    },
    {
      key: "general",
      label: t("menu.general"),
      icon: <School size={xlFontSize} />,
      className: "font-bold",
      style: { fontSize: `${largeFontSize}px` },
      children: [
        {
          key: "school_information",
          label: t("menu.school_information"),
          icon: <Building2 size={largeFontSize} />,
          className: "font-normal",
          style: { fontSize: `${largeFontSize}px` },
        },
        {
          key: "student_information",
          label: t("menu.student_information"),
          icon: <GraduationCap size={largeFontSize} />,
          className: "font-normal",
          style: { fontSize: `${largeFontSize}px` },
        },
        {
          key: "teacher_information",
          label: t("menu.teacher_information"),
          icon: <Users size={largeFontSize} />,
          className: "font-normal",
          style: { fontSize: `${largeFontSize}px` },
        },
      ],
    },
    {
      key: "infrastructure",
      label: t("menu.infrastructure"),
      icon: <Building2 size={xlFontSize} />,
      className: "font-bold",
      style: { fontSize: `${largeFontSize}px` },
      children: [
        {
          key: "classroom_management",
          label: t("menu.classroom_management"),
          icon: <HomeOutlined style={{ fontSize: `${largeFontSize}px` }} />,
          className: "font-normal",
          style: { fontSize: `${largeFontSize}px` },
        },
        {
          key: "equipment_management",
          label: t("menu.equipment_management"),
          icon: <SettingOutlined style={{ fontSize: `${largeFontSize}px` }} />,
          className: "font-normal",
          style: { fontSize: `${largeFontSize}px` },
        },
        {
          key: "library_management",
          label: t("menu.library_management"),
          icon: <BookOpen size={largeFontSize} />,
          className: "font-normal",
          style: { fontSize: `${largeFontSize}px` },
        },
      ],
    },
    {
      key: "evaluation",
      label: t("menu.evaluation"),
      icon: <BarChart3 size={xlFontSize} />,
      className: "font-bold",
      style: { fontSize: `${largeFontSize}px` },
      children: [
        {
          key: "evaluation_criteria",
          label: t("menu.evaluation_criteria"),
          icon: <FormOutlined style={{ fontSize: `${largeFontSize}px` }} />,
          className: "font-normal",
          style: { fontSize: `${largeFontSize}px` },
        },
        {
          key: "evaluation_results",
          label: t("menu.evaluation_results"),
          icon: <BarChart3 size={largeFontSize} />,
          className: "font-normal",
          style: { fontSize: `${largeFontSize}px` },
        },
      ],
    },
    {
      type: "divider",
    },
    {
      key: "admin_panel",
      label: t("menu.admin_panel"),
      icon: <Settings size={xlFontSize} />,
      className: "font-bold",
      style: { fontSize: `${largeFontSize}px` },
      children: [
        // User Management as submenu
        {
          key: "user_mgt",
          label: t("menu.user_management"),
          type: "group",
          style: { fontSize: `${largeFontSize}px` },
          children: [
            {
              key: "user_mgt/users",
              label: t("menu.users"),
              icon: <UserOutlined style={{ fontSize: `${largeFontSize}px` }} />,
              permission: "access-users",
              className: "font-normal",
              style: { fontSize: `${largeFontSize}px` },
            },
            {
              key: "user_mgt/roles",
              label: t("menu.roles"),
              icon: <ShieldCheck size={largeFontSize} />,
              permission: "access-roles",
              className: "font-normal",
              style: { fontSize: `${largeFontSize}px` },
            },
            {
              key: "user_mgt/permissions",
              label: t("menu.permissions"),
              icon: (
                <SafetyOutlined style={{ fontSize: `${largeFontSize}px` }} />
              ),
              permission: "access-permissions",
              className: "font-normal",
              style: { fontSize: `${largeFontSize}px` },
            },
          ],
        },
        // School Management as submenu
        {
          key: "school_mgt",
          label: t("menu.school_management"),
          type: "group",
          style: { fontSize: `${largeFontSize}px` },
          children: [
            {
              key: "school_mgt/schools",
              label: t("menu.schools"),
              icon: <Building2 size={largeFontSize} />,
              permission: "access-schools",
              className: "font-normal",
              style: { fontSize: `${largeFontSize}px` },
            },
            {
              key: "school_mgt/regions",
              label: t("menu.regions"),
              icon: <MapPin size={largeFontSize} />,
              permission: "access-regions",
              className: "font-normal",
              style: { fontSize: `${largeFontSize}px` },
            },
            {
              key: "school_mgt/provinces",
              label: t("menu.provinces"),
              icon: (
                <EnvironmentOutlined
                  style={{ fontSize: `${largeFontSize}px` }}
                />
              ),
              permission: "access-provinces",
              className: "font-normal",
              style: { fontSize: `${largeFontSize}px` },
            },
            {
              key: "school_mgt/districts",
              label: t("menu.districts"),
              icon: <MapPin size={largeFontSize} />,
              permission: "access-districts",
              className: "font-normal",
              style: { fontSize: `${largeFontSize}px` },
            },
            {
              key: "school_mgt/communes",
              label: t("menu.communes"),
              icon: <BankOutlined style={{ fontSize: `${largeFontSize}px` }} />,
              permission: "access-communes",
              className: "font-normal",
              style: { fontSize: `${largeFontSize}px` },
            },
            {
              key: "school_mgt/clusters",
              label: t("menu.clusters"),
              icon: <FolderOpen size={largeFontSize} />,
              // permission: "access-clusters",
              className: "font-normal",
              style: { fontSize: `${largeFontSize}px` },
            },
            {
              key: "school_mgt/project-types",
              label: t("menu.project_types"),
              icon: <BookOutlined style={{ fontSize: `${largeFontSize}px` }} />,
              permission: "access-project-types",
              className: "font-normal",
              style: { fontSize: `${largeFontSize}px` },
            },
          ],
        },
      ],
    },
  ];
};

const getLabelFromKey = (items: MenuItem[], key: string): string | null => {
  for (const item of items) {
    if (!item || item.type === "divider") continue;

    if ("key" in item && item.key === key && "label" in item) {
      return typeof item.label === "string" ? item.label : String(item.label);
    }

    if ("children" in item && item.children) {
      const childLabel = getLabelFromKey(item.children as MenuItem[], key);
      if (childLabel) return childLabel;
    }
  }
  return null;
};

const findKeyPath = (items: MenuItem[], targetKey: string): string[] | null => {
  for (const item of items) {
    if (!item) continue;

    if (item.key === targetKey) return [item.key];

    if ("children" in item && item.children) {
      const childPath = findKeyPath(item.children as MenuItem[], targetKey);
      if (childPath && typeof item.key === "string")
        return [...childPath, item.key];
    }
  }
  return null;
};

const MainLayout: React.FC = () => {
  const { resolvedTheme, themeConfig } = useAppSettings();
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const [keyPath, setKeyPath] = useState<string[]>([]);
  const { t } = useTranslation();

  const { auth } = useAuth();
  const permissions = auth?.permissions || [];

  const items = useMemo(() => getMenuItems(t, themeConfig), [t, themeConfig]);

  useEffect(() => {
    if (!localStorage.getItem("token")) {
      navigate("/login");
    }
    const pathKey = location.pathname.replace("/", "") || "/";
    const matchedKeyPath = findKeyPath(items, pathKey);
    if (matchedKeyPath) {
      setKeyPath(matchedKeyPath);
    }
  }, [location.pathname, navigate, items]);
  if (!localStorage.getItem("token")) {
    return null; // or a loading spinner
  }

  const filterMenuItems = (
    items: MenuItem[],
    permissions: string[] | undefined
  ): MenuItem[] => {
    return items
      .filter(
        (item) => !item.permission || permissions?.includes(item.permission)
      )
      .map((item) => {
        if (item.children) {
          // Recursively filter children
          const filteredChildren = filterMenuItems(item.children, permissions);
          // Only keep the parent if it has children or no permission requirement
          if (filteredChildren.length > 0 || !item.permission) {
            return { ...item, children: filteredChildren };
          }
          return null;
        }
        return item;
      })
      .filter((item): item is MenuItem => item !== null); // Type guard to filter out nulls
  };

  // Usage:
  const filteredItems = filterMenuItems(items, permissions);

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        breakpoint="lg"
        collapsedWidth={72}
        onBreakpoint={(broken) => setCollapsed(broken)}
        theme={resolvedTheme === "dark" ? "dark" : "light"}
        width={300}
        style={{
          height: "100vh",
          position: "fixed",
          top: 0,
          left: 0,
          zIndex: 100,
          borderRight: resolvedTheme === "light" ? "1px solid #e0e0e0" : "none",
          overflow: "hidden",
        }}
      >
        <div
          className={`flex flex-col items-center justify-center ${
            collapsed ? "py-6" : "py-8"
          } px-4 mb-6 relative`}
        >
          {/* Background decoration */}
          <div
            className={`absolute inset-0 ${
              resolvedTheme === "light"
                ? "bg-gradient-to-br from-blue-50/50 to-purple-50/30"
                : "bg-gradient-to-br from-blue-900/20 to-purple-900/10"
            } rounded-b-3xl`}
          ></div>

          <div className="relative z-10 flex flex-col items-center">
            <div
              className={`transition-all duration-300 ease-out ${
                collapsed ? "w-10 h-10 mb-0" : "w-16 h-16 mb-4"
              } relative`}
            >
              <div
                className={`absolute inset-0 rounded-2xl ${
                  resolvedTheme === "light"
                    ? "bg-gradient-to-br from-blue-100 to-purple-100"
                    : "bg-gradient-to-br from-blue-800/50 to-purple-800/30"
                } shadow-lg`}
              ></div>
              <img
                src={logo}
                alt="logo"
                className="w-full h-full object-contain relative z-10 p-1"
              />
            </div>

            {!collapsed && (
              <div className="text-center animate-in fade-in duration-200">
                <Title
                  level={5}
                  className={`!font-bold !mb-0 !leading-tight !text-sm ${
                    resolvedTheme === "dark" ? "!text-white" : "!text-gray-800"
                  }`}
                >
                  ប្រព័ន្ធគ្រប់គ្រង
                  <br />
                  សាលាបឋមសិក្សាគំរូ
                </Title>
              </div>
            )}
          </div>
        </div>

        <div
          className={`${
            collapsed ? "px-2" : "px-4"
          } pb-6 flex-1 overflow-y-auto max-h-[calc(100vh-160px)]`}
        >
          <Menu
            selectedKeys={[location.pathname.replace("/", "") || "/"]}
            openKeys={keyPath}
            onOpenChange={(keys) => setKeyPath(keys)}
            mode="inline"
            items={filteredItems}
            theme={resolvedTheme === "dark" ? "dark" : "light"}
            style={{
              border: "none",
              background: "transparent",
              fontSize: `${(themeConfig?.token?.fontSize || 16) + 2}px`,
            }}
            className={`
              modern-sidebar-menu
              
              /* Base menu item styles */
              [&_.ant-menu-item]:!rounded-2xl
              [&_.ant-menu-item]:!mx-0
              [&_.ant-menu-item]:!mb-3
              [&_.ant-menu-item]:!h-12
              [&_.ant-menu-item]:!leading-[48px]
              [&_.ant-menu-item]:!transition-all
              [&_.ant-menu-item]:!duration-300
              [&_.ant-menu-item]:!ease-out
              [&_.ant-menu-item]:!border-0
              [&_.ant-menu-item]:!relative
              [&_.ant-menu-item]:!overflow-hidden
              
              /* Submenu title styles */
              [&_.ant-menu-submenu-title]:!rounded-2xl
              [&_.ant-menu-submenu-title]:!mx-0
              [&_.ant-menu-submenu-title]:!mb-3
              [&_.ant-menu-submenu-title]:!h-12
              [&_.ant-menu-submenu-title]:!leading-[48px]
              [&_.ant-menu-submenu-title]:!transition-all
              [&_.ant-menu-submenu-title]:!duration-300
              [&_.ant-menu-submenu-title]:!ease-out
              [&_.ant-menu-submenu-title]:!border-0
              [&_.ant-menu-submenu-title]:!relative
              [&_.ant-menu-submenu-title]:!overflow-hidden
              
              ${
                collapsed
                  ? `
                /* Collapsed state - perfect center H & V */
                [&_.ant-menu-item]:!flex
                [&_.ant-menu-item]:!items-center
                [&_.ant-menu-item]:!justify-center
                [&_.ant-menu-item]:!px-0
                [&_.ant-menu-item]:!mx-1
                [&_.ant-menu-item]:!w-auto
                [&_.ant-menu-item]:!text-center
                [&_.ant-menu-item-icon]:!text-xl
                [&_.ant-menu-item-icon]:!mr-0
                [&_.ant-menu-item-icon]:!leading-none
                [&_.ant-menu-submenu-title]:!flex
                [&_.ant-menu-submenu-title]:!items-center
                [&_.ant-menu-submenu-title]:!justify-center
                [&_.ant-menu-submenu-title]:!px-0
                [&_.ant-menu-submenu-title]:!mx-1
                [&_.ant-menu-submenu-title]:!w-auto
                [&_.ant-menu-submenu-title]:!text-center
                [&_.ant-menu-submenu-title_.ant-menu-item-icon]:!text-xl
                [&_.ant-menu-submenu-title_.ant-menu-item-icon]:!mr-0
                [&_.ant-menu-submenu-title_.ant-menu-item-icon]:!leading-none
                /* Hide text in collapsed mode */
                [&_.ant-menu-title-content]:!hidden
                [&_.ant-menu-submenu-arrow]:!hidden
              `
                  : `
                /* Expanded state - normal padding */
                [&_.ant-menu-item]:!px-4
                [&_.ant-menu-submenu-title]:!px-4
                [&_.ant-menu-title-content]:!inline
                [&_.ant-menu-submenu-arrow]:!inline
              `
              }
              
              /* Selected state - modern gradient */
              [&_.ant-menu-item-selected]:!bg-gradient-to-r
              [&_.ant-menu-item-selected]:!from-blue-500
              [&_.ant-menu-item-selected]:!to-blue-600
              [&_.ant-menu-item-selected]:!text-white
              [&_.ant-menu-item-selected]:!shadow-lg
              [&_.ant-menu-item-selected]:!shadow-blue-500/30
              [&_.ant-menu-item-selected]:!transform
              [&_.ant-menu-item-selected]:!scale-[1.02]
              
              /* Dark mode selected */
              dark:[&_.ant-menu-item-selected]:!from-blue-600
              dark:[&_.ant-menu-item-selected]:!to-blue-700
              dark:[&_.ant-menu-item-selected]:!shadow-blue-600/40
              
              /* Hover states - subtle and smooth */
              [&_.ant-menu-item:hover]:!bg-gradient-to-r
              [&_.ant-menu-item:hover]:!from-blue-50
              [&_.ant-menu-item:hover]:!to-blue-100/50
              [&_.ant-menu-item:hover]:!text-blue-700
              [&_.ant-menu-item:hover]:!transform
              [&_.ant-menu-item:hover]:!scale-[1.01]
              [&_.ant-menu-item:hover]:!shadow-md
              [&_.ant-menu-item:hover]:!shadow-blue-200/50
              
              /* Dark mode hover */
              dark:[&_.ant-menu-item:hover]:!from-gray-700
              dark:[&_.ant-menu-item:hover]:!to-gray-600
              dark:[&_.ant-menu-item:hover]:!text-white
              dark:[&_.ant-menu-item:hover]:!shadow-gray-700/30
              
              /* Submenu hover */
              [&_.ant-menu-submenu-title:hover]:!bg-gradient-to-r
              [&_.ant-menu-submenu-title:hover]:!from-blue-50
              [&_.ant-menu-submenu-title:hover]:!to-blue-100/50
              [&_.ant-menu-submenu-title:hover]:!text-blue-700
              [&_.ant-menu-submenu-title:hover]:!transform
              [&_.ant-menu-submenu-title:hover]:!scale-[1.01]
              [&_.ant-menu-submenu-title:hover]:!shadow-md
              
              dark:[&_.ant-menu-submenu-title:hover]:!from-gray-700
              dark:[&_.ant-menu-submenu-title:hover]:!to-gray-600
              dark:[&_.ant-menu-submenu-title:hover]:!text-white
              
              /* Submenu container with vertical line */
              [&_.ant-menu-sub]:!relative
              [&_.ant-menu-sub]:!ml-6
              [&_.ant-menu-sub]:!mt-1
              [&_.ant-menu-sub]:!mb-2
              [&_.ant-menu-sub]:!border-l-2
              [&_.ant-menu-sub]:!border-[#FF9C3F]/80
              dark:[&_.ant-menu-sub]:!border-[#FF9C3F]/80
              [&_.ant-menu-sub]:!bg-inherit
              
              /* Submenu items */
              [&_.ant-menu-sub_.ant-menu-item]:!rounded-lg
              [&_.ant-menu-sub_.ant-menu-item]:!pl-4
              [&_.ant-menu-sub_.ant-menu-item]:!ml-3
              [&_.ant-menu-sub_.ant-menu-item]:!mr-1
              [&_.ant-menu-sub_.ant-menu-item]:!border-0
              [&_.ant-menu-sub_.ant-menu-item]:!mb-1.5
              [&_.ant-menu-sub_.ant-menu-item]:!h-10
              [&_.ant-menu-sub_.ant-menu-item]:!leading-[40px]
              [&_.ant-menu-sub_.ant-menu-item]:transition-all
              [&_.ant-menu-sub_.ant-menu-item]:duration-200
              
              [&_.ant-menu-sub_.ant-menu-item-selected]:!bg-gradient-to-r
              [&_.ant-menu-sub_.ant-menu-item-selected]:!from-blue-400
              [&_.ant-menu-sub_.ant-menu-item-selected]:!to-blue-500
              [&_.ant-menu-sub_.ant-menu-item-selected]:!text-white
              [&_.ant-menu-sub_.ant-menu-item-selected]:!shadow-md
              [&_.ant-menu-sub_.ant-menu-item-selected]:!shadow-blue-400/30
              
              [&_.ant-menu-sub_.ant-menu-item:hover]:!bg-gradient-to-r
              [&_.ant-menu-sub_.ant-menu-item:hover]:!from-blue-50
              [&_.ant-menu-sub_.ant-menu-item:hover]:!to-blue-100/50
              [&_.ant-menu-sub_.ant-menu-item:hover]:!text-blue-700
              [&_.ant-menu-sub_.ant-menu-item:hover]:!shadow-sm
              
              dark:[&_.ant-menu-sub_.ant-menu-item:hover]:!from-gray-700/50
              dark:[&_.ant-menu-sub_.ant-menu-item:hover]:!to-gray-600/50
              dark:[&_.ant-menu-sub_.ant-menu-item:hover]:!text-white
              
              /* Group titles */
              [&_.ant-menu-item-group-title]:!text-base
              [&_.ant-menu-item-group-title]:!font-normal
              [&_.ant-menu-item-group-title]:!uppercase
              [&_.ant-menu-item-group-title]:!tracking-wider
              [&_.ant-menu-item-group-title]:!px-4
              [&_.ant-menu-item-group-title]:!mb-3
              [&_.ant-menu-item-group-title]:!mt-4
              [&_.ant-menu-item-group-title]:!ml-3
              [&_.ant-menu-item-group-title]:!border-0
              
              /* Dividers */
              [&_.ant-menu-divider]:!bg-gradient-to-r
              [&_.ant-menu-divider]:!from-transparent
              [&_.ant-menu-divider]:!via-gray-200
              [&_.ant-menu-divider]:!to-transparent
              [&_.ant-menu-divider]:!mx-4
              [&_.ant-menu-divider]:!my-6
              [&_.ant-menu-divider]:!h-px
              dark:[&_.ant-menu-divider]:!via-gray-600
            `}
            onClick={(e) => {
              navigate(e.key);
              setKeyPath(e.keyPath);
            }}
          />
        </div>
      </Sider>
      <Layout
        className="dot-background"
        style={
          {
            "--dot-color": resolvedTheme === "dark" ? "#444" : "#ddd",
            marginLeft: collapsed ? "72px" : "300px",
            transition: "margin-left 0.2s ease",
          } as React.CSSProperties
        }
      >
        <HeaderTop collapsed={collapsed} />
        <Content className="px-2 md:px-4">
          <Breadcrumb
            style={{ margin: "16px 0" }}
            items={keyPath
              .slice()
              .reverse()
              .map((k) => ({
                title: getLabelFromKey(items, k) || k,
              }))}
          />
          <div
            className={`
      p-2 md:p-6
      min-h-[360px]
      rounded-lg
      ${resolvedTheme === "dark" ? "bg-[#1f1f1f]" : "bg-white"}
      transition-all
    `}
          >
            <Outlet />
          </div>
        </Content>

        <Footer
          className="dot-background text-center py-2 md:py-4"
          style={
            {
              "--dot-color": resolvedTheme === "dark" ? "#444" : "#ddd",
            } as React.CSSProperties
          }
        >
          ប្រព័ន្ធគ្រប់គ្រងសាលាបឋមសិក្សាគំរូ ©{new Date().getFullYear()}{" "}
          នាយកដ្ឋានបឋមសិក្សា
        </Footer>
      </Layout>
    </Layout>
  );
};

export default MainLayout;
