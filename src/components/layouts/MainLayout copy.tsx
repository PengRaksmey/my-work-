import { Breadcrumb, Layout, Menu, type MenuProps } from "antd";
import {
  FormOutlined,
  HomeOutlined,
  PicLeftOutlined,
  SettingOutlined,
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
import { LayoutDashboard } from "lucide-react";

type MenuItem = Required<MenuProps>["items"][number] & {
  permission?: string;
  children?: MenuItem[];
};

const getMenuItems = (t: (key: string) => string): MenuItem[] => [
  {
    type: "divider",
  },
  {
    key: "/",
    label: t("menu.overview"),
    icon: <LayoutDashboard />,
    className: "font-bold",
  },
  {
    key: "general",
    label: t("menu.general"),
    icon: <PicLeftOutlined />,
    className: "font-bold",
    children: [
      {
        key: "school_information",
        label: t("menu.school_information"),
        className: "font-normal",
      },
      {
        key: "student_information",
        label: t("menu.student_information"),
        className: "font-normal",
      },
      {
        key: "teacher_information",
        label: t("menu.teacher_information"),
        className: "font-normal",
      },
    ],
  },
  {
    key: "infrastructure",
    label: t("menu.infrastructure"),
    icon: <HomeOutlined />,
    className: "font-bold",
    children: [
      {
        key: "classroom_management",
        label: t("menu.classroom_management"),
        className: "font-normal",
      },
      {
        key: "equipment_management",
        label: t("menu.equipment_management"),
        className: "font-normal",
      },
      {
        key: "library_management",
        label: t("menu.library_management"),
        className: "font-normal",
      },
    ],
  },
  {
    key: "evaluation",
    label: t("menu.evaluation"),
    icon: <FormOutlined />,
    className: "font-bold",
    children: [
      {
        key: "evaluation_criteria",
        label: t("menu.evaluation_criteria"),
        className: "font-normal",
      },
      {
        key: "evaluation_results",
        label: t("menu.evaluation_results"),
        className: "font-normal",
      },
    ],
  },
  {
    type: "divider",
  },
  {
    key: "admin_panel",
    label: t("menu.admin_panel"),
    icon: <SettingOutlined />,
    className: "font-bold",
    children: [
      // User Management as submenu
      {
        key: "user_mgt",
        label: t("menu.user_management"),
        type: "group",
        children: [
          {
            key: "user_mgt/users",
            label: t("menu.users"),
            permission: "access-users",
            className: "font-normal",
          },
          {
            key: "user_mgt/roles",
            label: t("menu.roles"),
            permission: "access-roles",
            className: "font-normal",
          },
          {
            key: "user_mgt/permissions",
            label: t("menu.permissions"),
            permission: "access-permissions",
            className: "font-normal",
          },
        ],
      },
      // School Management as submenu
      {
        key: "school_mgt",
        label: t("menu.school_management"),
        type: "group",
        children: [
          {
            key: "school_mgt/schools",
            label: t("menu.schools"),
            permission: "access-schools",
            className: "font-normal",
          },
          {
            key: "school_mgt/regions",
            label: t("menu.regions"),
            permission: "access-regions",
            className: "font-normal",
          },
          {
            key: "school_mgt/provinces",
            label: t("menu.provinces"),
            permission: "access-provinces",
            className: "font-normal",
          },
          {
            key: "school_mgt/districts",
            label: t("menu.districts"),
            permission: "access-districts",
            className: "font-normal",
          },
          {
            key: "school_mgt/communes",
            label: t("menu.communes"),
            permission: "access-communes",
            className: "font-normal",
          },
          {
            key: "school_mgt/clusters",
            label: t("menu.clusters"),
            // permission: "access-clusters",
            className: "font-normal",
          },
          {
            key: "school_mgt/project-types",
            label: t("menu.project_types"),
            permission: "access-project-types",
            className: "font-normal",
          },
        ],
      },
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
  const { t } = useTranslation();

  const { auth } = useAuth();
  const permissions = auth?.permissions || [];

  const items = useMemo(() => getMenuItems(t), [t]);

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
        collapsedWidth={60}
        onBreakpoint={(broken) => setCollapsed(broken)}
        theme={resolvedTheme === "dark" ? "dark" : "light"}
        width={300}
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
            className="w-42 h-auto object-contain mb-1"
          />
          {!collapsed && (
            <Title
              level={3}
              className={`font-bold text-center ${
                resolvedTheme === "dark" ? "text-white" : ""
              }`}
            >
              ប្រព័ន្ធគ្រប់គ្រង <br />
              សាលាបឋមសិក្សាគំរូ
            </Title>
          )}
        </div>

        <Menu
          selectedKeys={[location.pathname.replace("/", "") || "/"]}
          openKeys={keyPath}
          onOpenChange={(keys) => setKeyPath(keys)}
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
