import { Breadcrumb, Layout, Menu, type MenuProps } from "antd";
import {
  FormOutlined,
  HomeOutlined,
  PicLeftOutlined,
  PieChartOutlined,
  SettingOutlined,
} from "@ant-design/icons";
import { useEffect, useState } from "react";
import Sider from "antd/es/layout/Sider";
import logo from "../../assets/logo.png";
import { Content, Footer } from "antd/es/layout/layout";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAppSettings } from "../../contexts/useAppSettings";
import HeaderTop from "./HeaderTop";
import MenuItem from "antd/es/menu/MenuItem";
import { useAuth } from "../../contexts/AuthContext";

type MenuItem = Required<MenuProps>["items"][number] & {
  permission?: string;
  children?: MenuItem[];
};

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
      {
        key: "classroom_management",
        label: "Classroom Management",
      },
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
    key: "admin_panel",
    label: "Admin Panel",
    icon: <SettingOutlined />,
    children: [
      // Evaluation Management as submenu
      // {
      //   key: "evaluation_management",
      //   label: "Evaluation Management",
      //   type: "group",
      //   children: [
      //     { key: "standard1", label: "Standard 1" },
      //     { key: "standard2", label: "Standard 2" },
      //     { key: "standard3", label: "Standard 3" },
      //     { key: "standard4", label: "Standard 4" },
      //     { key: "standard5", label: "Standard 5" },
      //   ],
      // },
      // User Management as submenu
      {
        key: "user_mgt",
        label: "User Management",
        type: "group",
        children: [
          {
            key: "user_mgt/users",
            label: "Users",
            permission: "access-users",
          },
          {
            key: "user_mgt/roles",
            label: "Roles",
            permission: "access-roles",
          },
          {
            key: "user_mgt/permissions",
            label: "Permissions",
            permission: "access-permissions",
          },
        ],
      },
      // School Management as submenu
      {
        key: "school_mgt",
        label: "School Management",
        type: "group",

        children: [
          {
            key: "school_mgt/schools",
            label: "Schools",
            permission: "access-schools",
          },
          {
            key: "school_mgt/regions",
            label: "Regions",
            permission: "access-regions",
          },
          {
            key: "school_mgt/provinces",
            label: "Provinces",
            permission: "access-provinces",
          },
          {
            key: "school_mgt/districts",
            label: "Districts",
            permission: "access-districts",
          },
          {
            key: "school_mgt/communes",
            label: "Communes",
            permission: "access-communes",
          },
          {
            key: "school_mgt/clusters",
            label: "Clusters",
            // permission: "access-clusters",
          },
          {
            key: "school_mgt/project-types",
            label: "Project Types",
            permission: "access-project-types",
          },
        ],
      },
      // Add more setting categories as needed...
    ],
  },
  // {
  //   key: "evaluation_management",
  //   label: "Evaluation Management",
  //   icon: <FormOutlined />,
  //   children: [
  //     { key: "standard1", label: "Standard 1" },
  //     { key: "standard2", label: "Standard 2" },
  //     { key: "standard3", label: "Standard 3" },
  //     { key: "standard4", label: "Standard 4" },
  //     { key: "standard5", label: "Standard 5" },
  //   ],
  // },
  // {
  //   key: "user_mgt",
  //   label: "Users",
  //   icon: <UsergroupAddOutlined />,
  //   //permission: "access-user-mgt",
  //   children: [
  //     {
  //       key: "user_mgt/users",
  //       label: "Users",
  //       //permission: "access-users",
  //     },
  //     {
  //       key: "user_mgt/roles",
  //       label: "Roles",
  //       //permission: "access-roles",
  //     },
  //     {
  //       key: "user_mgt/permissions",
  //       label: "Permissions",
  //       //permission: "access-permissions",
  //     },
  //   ],
  // },
  // {
  //   key: "school_mgt",
  //   label: "School Management",
  //   icon: <HomeOutlined />,
  //   children: [
  //     { key: "school_list", label: "School List" },
  //     {
  //       key: "school_mgt/regions",
  //       label: "Region Management",
  //       //permission: "access-regions",
  //     },
  //     { key: "school_mgt/provinces", label: "Province Management" },
  //     { key: "districts", label: "District Management" },
  //     { key: "clusters", label: "Cluster Management" },
  //   ],
  // },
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

  const { auth } = useAuth();
  const roles = auth?.roles || [];
  const permissions = auth?.permissions || [];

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
        collapsedWidth={60}
        onBreakpoint={(broken) => setCollapsed(broken)}
        theme={resolvedTheme === "dark" ? "dark" : "light"}
        width={250}
        style={{
          minHeight: "100vh",
          position: "sticky",
          top: 0,
          zIndex: 99,
          borderRight: resolvedTheme === "light" ? "1px solid #e0e0e0" : "none",
        }}
      >
        <div className="demo-logo-vertical flex flex-col items-center justify-center py-4">
          <img
            src={logo}
            alt="logo"
            className="w-32 h-32 object-contain mb-1"
          />
          {!collapsed && (
            <h2
              className={`text-base md:text-[1rem] font-bold text-center ${
                resolvedTheme === "dark" ? "text-white" : ""
              }`}
            >
              ប្រព័ន្ធគ្រប់គ្រងសាលាបឋមសិក្សាគំរូ
            </h2>
          )}
        </div>

        <Menu
          selectedKeys={[location.pathname.replace("/", "") || "/"]}
          // openKeys={keyPath}
          // onOpenChange={(keys) => setKeyPath(keys)}
          mode="inline"
          // items={items}
          items={filteredItems}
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
