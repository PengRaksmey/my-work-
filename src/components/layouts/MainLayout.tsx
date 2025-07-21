import { Breadcrumb, Layout, Menu, type MenuProps } from "antd";
import {
  FormOutlined,
  HomeOutlined,
  SettingOutlined,
  UserOutlined,
  SafetyOutlined,
  BankOutlined,
  EnvironmentOutlined,
  BookOutlined,
} from "@ant-design/icons";
import { useEffect, useState, useMemo, useCallback } from "react";
import Sider from "antd/es/layout/Sider";
import logo from "../../assets/logo.png";
import { Content, Footer } from "antd/es/layout/layout";
import { Outlet, useLocation, useNavigate, Link } from "react-router-dom";
import { useAppSettings } from "../../contexts/useAppSettings";
import HeaderTop from "./HeaderTop";
import MenuItem from "antd/es/menu/MenuItem";
import { useAuth } from "../../contexts/AuthContext";
import { useTranslation } from "react-i18next";
import Title from "antd/es/typography/Title";
import "./sidebar.css";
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
  const largeFontSize = (themeConfig?.token?.fontSizeLG || 18) + 2;
  const xlFontSize = (themeConfig?.token?.fontSizeXL || 20) + 2;

  return [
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
      key: "admin_panel",
      label: t("menu.admin_panel"),
      icon: <Settings size={xlFontSize} />,
      className: "font-bold",
      style: { fontSize: `${largeFontSize}px` },
      children: [
        // User Management as group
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
        // School Management as group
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


const findBreadcrumbPath = (items: MenuItem[], targetPath: string): Array<{ key: string; label: string; clickable: boolean }> => {
  const path: Array<{ key: string; label: string; clickable: boolean }> = [];
  
  const findPath = (menuItems: MenuItem[], target: string, ancestors: Array<{ key: string; label: string }> = []): boolean => {
    for (const item of menuItems) {
      if (!item || !item.key || item.type === 'divider') continue;
      
      const itemKey = String(item.key);
      // Handle different label types properly
      let itemLabel = itemKey;
      if ('label' in item && item.label) {
        itemLabel = typeof item.label === 'string' ? item.label : String(item.label);
      }
      
      if (itemKey === target) {
        // Found the target - add all ancestors plus the target
        path.push(...ancestors.map(a => ({ ...a, clickable: true })));
        path.push({ key: itemKey, label: itemLabel, clickable: false }); // Current page is not clickable
        return true;
      }
      
      if (item.children && Array.isArray(item.children)) {
        const newAncestors = [...ancestors];
        // Always add to ancestors for breadcrumb path building
        // Groups will be shown in breadcrumbs but won't be clickable
        newAncestors.push({ key: itemKey, label: itemLabel });
        
        if (findPath(item.children, target, newAncestors)) {
          return true;
        }
      }
    }
    return false;
  };
  
  findPath(items, targetPath);
  return path;
};

const getOpenKeysForPath = (items: MenuItem[], targetPath: string): string[] => {
  const findParentKeys = (menuItems: MenuItem[], target: string): string[] => {
    for (const item of menuItems) {
      if (!item || !item.key || item.type === 'divider') continue;
      
      const itemKey = String(item.key);
      
      // Check if this is the target item
      if (itemKey === target) {
        return [];
      }
      
      // Check children
      if (item.children && Array.isArray(item.children)) {
        // Check if target is in direct children
        const directChild = item.children.find(child => 
          child && child.key && String(child.key) === target
        );
        
        if (directChild) {
          // For groups, we still want to open the parent menu
          return [itemKey];
        }
        
        // Check nested children (like items inside groups)
        const nestedKeys = findParentKeys(item.children, target);
        if (nestedKeys.length > 0) {
          // If we found the target in nested children, add this item's key
          return [itemKey, ...nestedKeys];
        }
      }
    }
    return [];
  };
  
  return findParentKeys(items, targetPath);
};

const isMenuItemGroup = (items: MenuItem[], targetKey: string): boolean => {
  for (const item of items) {
    if (!item || item.type === 'divider') continue;
    
    if (item.key === targetKey) {
      return item.type === 'group';
    }
    
    if (item.children && Array.isArray(item.children)) {
      if (isMenuItemGroup(item.children, targetKey)) {
        return true;
      }
    }
  }
  return false;
};

const buildBreadcrumbItems = (items: MenuItem[], currentPath: string) => {
  const breadcrumbItems: Array<{ title: React.ReactNode }> = [];
  
  // Always add home as the first item (unless we're on home page)
  if (currentPath !== "/") {
    const homeLabel = getLabelFromKey(items, "/") || "ទំព័រដើម";
    breadcrumbItems.push({
      title: <Link to="/">{homeLabel}</Link>,
    });
  }
  
  // Find the breadcrumb path for the current route
  const breadcrumbPath = findBreadcrumbPath(items, currentPath);
  
  // Build breadcrumb items from the path
  breadcrumbPath.forEach(({ key, label, clickable }) => {
    if (clickable && key !== "/") {
      // Check if this is a group by looking it up in items
      const isGroup = isMenuItemGroup(items, key);
      if (!isGroup) {
        breadcrumbItems.push({
          title: <Link to={`/${key}`}>{label}</Link>,
        });
      } else {
        // Groups are shown but not clickable
        breadcrumbItems.push({
          title: label,
        });
      }
    } else if (key !== "/") {
      breadcrumbItems.push({
        title: label,
      });
    }
  });
  
  return breadcrumbItems;
};

const MainLayout: React.FC = () => {
  const { resolvedTheme, themeConfig } = useAppSettings();
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const [keyPath, setKeyPath] = useState<string[]>([]);
  const { t } = useTranslation();

  const { auth } = useAuth();
  const permissions = useMemo(
    () => auth?.permissions || [],
    [auth?.permissions]
  );

  const items = useMemo(() => getMenuItems(t, themeConfig), [t, themeConfig]);

  const filteredItems = useMemo(() => {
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
            const filteredChildren = filterMenuItems(
              item.children,
              permissions
            );
            if (filteredChildren.length > 0 || !item.permission) {
              return { ...item, children: filteredChildren };
            }
            return null;
          }
          return item;
        })
        .filter((item): item is MenuItem => item !== null);
    };
    return filterMenuItems(items, permissions);
  }, [items, permissions]);

  const findParentKey = useCallback(
    (items: MenuItem[], targetKey: string): string | null => {
      for (const item of items) {
        if (
          !item ||
          item.type === "divider" ||
          !("children" in item) ||
          !item.children
        )
          continue;

        // Check direct children
        for (const child of item.children) {
          if (!child || child.type === "divider") continue;

          if (child.key === targetKey) {
            return typeof item.key === "string" ? item.key : null;
          }

          // Check nested children (like in admin_panel groups)
          if ("children" in child && child.children) {
            for (const grandChild of child.children) {
              if (grandChild && grandChild.key === targetKey) {
                return typeof item.key === "string" ? item.key : null;
              }
            }
          }
        }
      }
      return null;
    },
    []
  );

  const selectedKeys = useMemo(() => {
    const currentPath = location.pathname.replace("/", "") || "/";
    const parentKey = findParentKey(filteredItems, currentPath);

    // Always include parent key when a submenu is selected (both collapsed and expanded)
    if (parentKey) {
      return [currentPath, parentKey];
    }

    return [currentPath];
  }, [location.pathname, filteredItems, findParentKey]);

  // Unified menu state management following Ant Design patterns
  useEffect(() => {
    if (!localStorage.getItem("token")) {
      navigate("/login");
      return;
    }

    // Wait for items to be loaded before processing
    if (!items || items.length === 0) {
      return;
    }

    const currentPath = location.pathname.replace("/", "") || "/";
    const openKeys = getOpenKeysForPath(items, currentPath);
    
    // Only manage openKeys in expanded mode
    // In collapsed mode with inlineCollapsed=true, Ant Design handles everything automatically
    if (!collapsed) {
      setKeyPath(openKeys);
    }
  }, [location.pathname, navigate, items, collapsed]);

  const breadcrumbItems = useMemo(() => {
    const currentPath = location.pathname.replace("/", "") || "/";
    return buildBreadcrumbItems(items, currentPath);
  }, [items, location.pathname]);

  const handleMenuClick = useCallback(
    (e: { key: string; keyPath: string[] }) => {
      // Handle navigation - if key starts with '/', use as-is, otherwise prepend '/'
      const path = e.key.startsWith('/') ? e.key : `/${e.key}`;
      navigate(path);
      // Don't manually set keyPath here - let the useEffect handle it based on the new location
    },
    [navigate]
  );

  const handleOpenChange = useCallback((keys: string[]) => {
    // Only handle openChange in expanded mode
    // In collapsed mode, Ant Design handles popover behavior automatically
    if (!collapsed) {
      setKeyPath(keys);
    }
  }, [collapsed]);

  if (!localStorage.getItem("token")) {
    return null;
  }

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        breakpoint="lg"
        collapsedWidth={80}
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
          } px-6 mb-6 relative`}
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
          } pb-24 flex-1 overflow-y-auto max-h-[calc(100vh-160px)]`}
        >
          <Menu
            selectedKeys={selectedKeys}
            openKeys={collapsed ? undefined : keyPath}
            onOpenChange={handleOpenChange}
            mode="inline"
            inlineCollapsed={collapsed}
            items={filteredItems}
            theme={resolvedTheme === "dark" ? "dark" : "light"}
            className={`modern-sidebar-menu ${
              collapsed ? "collapsed" : "expanded"
            }`}
            style={
              {
                border: "none",
                background: "transparent",
                fontSize: `${(themeConfig?.token?.fontSize || 16) + 2}px`,
                "--menu-item-height": "48px",
                "--submenu-item-height": "40px",
                "--border-radius": "16px",
                "--sub-border-radius": "8px",
                "--transition": "all 0.3s ease-out",
                "--blue-gradient":
                  "linear-gradient(to right, #3b82f6, #2563eb)",
                "--blue-hover": "linear-gradient(to right, #3b82f6, #2563eb)",
                "--gray-hover": "linear-gradient(to right, #334155, #475569)",
              } as React.CSSProperties
            }
            onClick={handleMenuClick}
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
            style={{ 
              margin: "16px 0",
              color: resolvedTheme === "dark" ? "#ffffff" : "#000000"
            }}
            items={breadcrumbItems}
          />
          <div
            className={`p-2 md:p-6 min-h-[360px] rounded-lg ${
              resolvedTheme === "dark" ? "bg-[#1f1f1f]" : "bg-white"
            } transition-all`}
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
