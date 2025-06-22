import { Breadcrumb, Layout, Menu, type MenuProps } from "antd";
import {
  FormOutlined,
  HomeOutlined,
  PicLeftOutlined,
  PieChartOutlined,
  UsergroupAddOutlined,
} from "@ant-design/icons";
import { useEffect, useState } from "react";
import Sider from "antd/es/layout/Sider";
import logo from "../../assets/logo.png";
import { Content, Footer } from "antd/es/layout/layout";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import HeaderTop from "./HeaderTop";
import { useAppSettings } from "../../contexts/useAppSettings";

// interface MainLayoutProps {
//   onThemeChange: (theme: string) => void;
//   currentTheme: string;
//   onLangChange: (lang: string) => void;
//   currentLang: string;
// }

// type MenuItem = Required<MenuProps>["items"][number];

// const items: MenuItem[] = [
//   {
//     key: "/",
//     label: "Overview",
//     icon: <PieChartOutlined />,
//   },
//   {
//     key: "general",
//     label: "General",
//     icon: <PicLeftOutlined />,
//     children: [
//       {
//         key: "school_information",
//         label: "School Information",
//       },
//       {
//         key: "student_information",
//         label: "Student Management",
//       },
//       { key: "teacher_information", label: "Teacher Management" },
//     ],
//   },
//   {
//     key: "infrastructure",
//     label: "Infrastructure",
//     icon: <HomeOutlined />,
//     children: [
//       { key: "classroom_management", label: "Classroom Management" },
//       { key: "equipment_management", label: "Equipment Management" },
//       { key: "library_management", label: "Library Management" },
//     ],
//   },
//   {
//     key: "evaluation",
//     label: "Evaluation",
//     icon: <FormOutlined />,
//     children: [
//       {
//         key: "evaluation_criteria",
//         label: "Evaluation Criteria",
//       },
//       {
//         key: "evaluation_results",
//         label: "Evaluation Results",
//       },
//     ],
//   },
//   {
//     type: "divider",
//   },
//   {
//     key: "evaluation_management",
//     label: "Evaluation Management",
//     icon: <FormOutlined />,
//     children: [
//       { key: "standard1", label: "Standard 1" },
//       { key: "standard2", label: "Standard 2" },
//       { key: "standard3", label: "Standard 3" },
//       { key: "standard4", label: "Standard 4" },
//       { key: "standard5", label: "Standard 5" },
//     ],
//   },
//   {
//     key: "user_management",
//     label: "User Management",
//     icon: <UsergroupAddOutlined />,
//     children: [
//       { key: "user_management/users", label: "User List" },
//       { key: "user_management/role_management", label: "Role Management" },
//     ],
//   },
//   {
//     key: "school_management",
//     label: "School Management",
//     icon: <HomeOutlined />,
//     children: [
//       { key: "school_list", label: "School List" },
//       { key: "school_management/regions", label: "Region Management" },
//       { key: "school_management/provinces", label: "Province Management" },
//       { key: "districts", label: "District Management" },
//       { key: "clusters", label: "Cluster Management" },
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

// const MainLayout: FC<MainLayoutProps> = ({
//   onThemeChange,
//   currentTheme,
//   onLangChange,
//   currentLang,
// }) => {
//   const [collapsed, setCollapsed] = useState(false);
//   const location = useLocation();
//   const navigate = useNavigate();
//   const [keyPath, setKeyPath] = useState<string[]>([]);

//   useEffect(() => {
//     if (!localStorage.getItem("token")) {
//       navigate("/login");
//     }
//     const pathKey = location.pathname.replace("/", "") || "/";
//     const matchedKeyPath = findKeyPath(items, pathKey);
//     if (matchedKeyPath) {
//       setKeyPath(matchedKeyPath);
//     }
//   }, [location.pathname, navigate]);
//   if (!localStorage.getItem("token")) {
//     return null; // or a loading spinner
//   }

//   return (
//     <Layout style={{ minHeight: "100vh" }}>
//       <Sider
//         collapsible
//         collapsed={collapsed}
//         onCollapse={setCollapsed}
//         theme={currentTheme as "light" | "dark"}
//         width={250}
//       >
//         <div className="demo-logo-vertical flex flex-col items-center justify-center py-4">
//           <img
//             src={logo}
//             alt="logo"
//             className="w-24 h-24 object-contain mb-2"
//           />
//           {!collapsed && (
//             <h2
//               className={`text-lg font-bold text-center ${
//                 currentTheme === "dark" ? "text-white" : ""
//               }`}
//             >
//               ប្រព័ន្ធគ្រប់គ្រង
//             </h2>
//           )}
//         </div>

//         <Menu
//           selectedKeys={[location.pathname.replace("/", "") || "/"]}
//           //openKeys={keyPath}
//           //onOpenChange={(keys) => setKeyPath(keys)}
//           mode="inline"
//           items={items}
//           theme={currentTheme as "light" | "dark"}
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
//             "--dot-color": currentTheme === "dark" ? "#444" : "#ddd",
//           } as React.CSSProperties
//         }
//       >
//         <HeaderTop
//           onThemeChange={onThemeChange}
//           currentTheme={currentTheme}
//           onLangChange={onLangChange}
//           currentLang={currentLang}
//           collapsed={collapsed}
//         />
//         <Content style={{ margin: "0 16px" }}>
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
//             style={{
//               padding: 24,
//               minHeight: 360,
//               background: currentTheme === "dark" ? "#1f1f1f" : "#fff",
//               borderRadius: 8,
//             }}
//           >
//             <Outlet />
//           </div>
//         </Content>
//         <Footer
//           className="dot-background"
//           style={
//             {
//               textAlign: "center",
//               "--dot-color": currentTheme === "dark" ? "#444" : "#ddd",
//             } as React.CSSProperties
//           }
//         >
//           ប្រព័ន្ធគ្រប់គ្រងស្ដង់ដាគំរូ ©{new Date().getFullYear()}{" "}
//           នាយកដ្ឋានបឋមសិក្សា
//         </Footer>
//       </Layout>
//     </Layout>
//   );
// };

// export default MainLayout;

type MenuItem = Required<MenuProps>["items"][number];

const items: MenuItem[] = [
  {
    key: "/",
    label: "Overview",
    icon: <PieChartOutlined />,
  },
  {
    key: "general",
    label: "General",
    icon: <PicLeftOutlined />,
    children: [
      {
        key: "school_information",
        label: "School Information",
      },
      {
        key: "student_information",
        label: "Student Management",
      },
      { key: "teacher_information", label: "Teacher Management" },
    ],
  },
  {
    key: "infrastructure",
    label: "Infrastructure",
    icon: <HomeOutlined />,
    children: [
      { key: "classroom_management", label: "Classroom Management" },
      { key: "equipment_management", label: "Equipment Management" },
      { key: "library_management", label: "Library Management" },
    ],
  },
  {
    key: "evaluation",
    label: "Evaluation",
    icon: <FormOutlined />,
    children: [
      {
        key: "evaluation_criteria",
        label: "Evaluation Criteria",
      },
      {
        key: "evaluation_results",
        label: "Evaluation Results",
      },
    ],
  },
  {
    type: "divider",
  },
  {
    key: "evaluation_management",
    label: "Evaluation Management",
    icon: <FormOutlined />,
    children: [
      { key: "standard1", label: "Standard 1" },
      { key: "standard2", label: "Standard 2" },
      { key: "standard3", label: "Standard 3" },
      { key: "standard4", label: "Standard 4" },
      { key: "standard5", label: "Standard 5" },
    ],
  },
  {
    key: "user_management",
    label: "User Management",
    icon: <UsergroupAddOutlined />,
    children: [
      { key: "user_management/users", label: "User List" },
      { key: "user_management/role_management", label: "Role Management" },
      {
        key: "user_management/permission_management",
        label: "Permission Management",
      },
    ],
  },
  {
    key: "school_management",
    label: "School Management",
    icon: <HomeOutlined />,
    children: [
      { key: "school_list", label: "School List" },
      { key: "school_management/regions", label: "Region Management" },
      { key: "school_management/provinces", label: "Province Management" },
      { key: "districts", label: "District Management" },
      { key: "clusters", label: "Cluster Management" },
    ],
  },
];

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
  const { resolvedTheme } = useAppSettings();
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const [keyPath, setKeyPath] = useState<string[]>([]);

  useEffect(() => {
    if (!localStorage.getItem("token")) {
      navigate("/login");
    }
    const pathKey = location.pathname.replace("/", "") || "/";
    const matchedKeyPath = findKeyPath(items, pathKey);
    if (matchedKeyPath) {
      setKeyPath(matchedKeyPath);
    }
  }, [location.pathname, navigate]);
  if (!localStorage.getItem("token")) {
    return null; // or a loading spinner
  }

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider
        // collapsible
        // collapsed={collapsed}
        // onCollapse={setCollapsed}
        // theme={resolvedTheme === "dark" ? "dark" : "light"}
        // width={250}
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        breakpoint="lg"
        collapsedWidth={60}
        onBreakpoint={(broken) => setCollapsed(broken)}
        theme={resolvedTheme === "dark" ? "dark" : "light"}
        width={250}
        style={{
          minHeight: "100vh",
          position: "sticky",
          top: 0,
          zIndex: 99,
        }}
      >
        {/* <div className="demo-logo-vertical flex flex-col items-center justify-center py-4">
          <img
            src={logo}
            alt="logo"
            className="w-32 h-32 object-contain mb-1"
          />
          {!collapsed && (
            <h2
              className={`text-lg font-bold text-center ${
                resolvedTheme === "dark" ? "text-white" : ""
              }`}
            >
              ប្រព័ន្ធគ្រប់គ្រង
            </h2>
          )}
        </div> */}
        <div className="demo-logo-vertical flex flex-col items-center justify-center py-4">
          <img
            src={logo}
            alt="logo"
            className="w-32 h-32 object-contain mb-1"
          />
          {!collapsed && (
            <h2
              className={`text-base md:text-lg font-bold text-center ${
                resolvedTheme === "dark" ? "text-white" : ""
              }`}
            >
              ប្រព័ន្ធគ្រប់គ្រង
            </h2>
          )}
        </div>

        <Menu
          selectedKeys={[location.pathname.replace("/", "") || "/"]}
          //openKeys={keyPath}
          //onOpenChange={(keys) => setKeyPath(keys)}
          mode="inline"
          items={items}
          theme={resolvedTheme === "dark" ? "dark" : "light"}
          onClick={(e) => {
            navigate(e.key);
            setKeyPath(e.keyPath);
          }}
        />
      </Sider>
      <Layout
        className="dot-background"
        style={
          {
            "--dot-color": resolvedTheme === "dark" ? "#444" : "#ddd",
          } as React.CSSProperties
        }
      >
        <HeaderTop
          // onThemeChange={onThemeChange}
          // currentTheme={currentTheme}
          // onLangChange={onLangChange}
          // currentLang={currentLang}
          collapsed={collapsed}
        />
        {/* <Content style={{ margin: "0 16px" }}>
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
            style={{
              padding: 24,
              minHeight: 360,
              background: resolvedTheme === "dark" ? "#1f1f1f" : "#fff",
              borderRadius: 8,
            }}
          >
            <Outlet />
          </div>
        </Content> */}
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
        {/* <Footer
          className="dot-background"
          style={
            {
              textAlign: "center",
              "--dot-color": resolvedTheme === "dark" ? "#444" : "#ddd",
            } as React.CSSProperties
          }
        >
          ប្រព័ន្ធគ្រប់គ្រង ©{new Date().getFullYear()} នាយកដ្ឋាន.....
        </Footer> */}
        <Footer
          className="dot-background text-center py-2 md:py-4"
          style={
            {
              "--dot-color": resolvedTheme === "dark" ? "#444" : "#ddd",
            } as React.CSSProperties
          }
        >
          ប្រព័ន្ធគ្រប់គ្រង ©{new Date().getFullYear()} នាយកដ្ឋាន.....
        </Footer>
      </Layout>
    </Layout>
  );
};

export default MainLayout;
