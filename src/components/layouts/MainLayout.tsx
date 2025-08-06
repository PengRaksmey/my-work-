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
import { getPageTitleFromMenu } from "../../utils/pageTitle";
import { motion } from "framer-motion";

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
          key: "general/schoolinfo",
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
          key: "school_infrastructure",
          label: t("menu.school_infrastructure"),
          icon: <BookOpen size={largeFontSize} />,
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
        {
          key: "buildinginfo",
          label: t("menu.building_information"),
          icon: <BookOpen size={largeFontSize} />,
          className: "font-normal",
          style: { fontSize: `${largeFontSize}px` },
        },
        {
          key: "form_school_infra",
          label: t("menu.form_school_infra"),
          icon: <FormOutlined style={{ fontSize: `${largeFontSize}px` }} />,
          className: "font-normal",
          style: { fontSize: `${largeFontSize}px` },
        }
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
      style: { margin: "8px 0" },
    },
    {
      key: "admin_panel",
      label: t("menu.admin_panel"),
      icon: <Settings size={xlFontSize} />,
      className: "font-bold",
      style: { fontSize: `${largeFontSize}px` },
      children: [
        //Form Management as group
        {
          key: "forms",
          label: t("menu.form_management"),
          type: "group",
          style: { fontSize: `${largeFontSize}px` },
          children: [
            {
              key: "forms/list",
              label: t("menu.form_list"),
              icon: <FormOutlined style={{ fontSize: `${largeFontSize}px` }} />,
              //permission: "manage-forms",
              className: "font-normal",
              style: { fontSize: `${largeFontSize}px` },
            },
            {
              key: "forms/list/create",
              label: "Create Form",
              icon: <FormOutlined style={{ fontSize: `${largeFontSize}px` }} />,
              //permission: "manage-forms",
              className: "font-normal",
              style: { fontSize: `${largeFontSize}px` },
            },
            {
              key: "forms/create",
              label: t("menu.form_builder"),
              icon: <FormOutlined style={{ fontSize: `${largeFontSize}px` }} />,
              //permission: "manage-forms",
              className: "font-normal",
              style: { fontSize: `${largeFontSize}px` },
            },
          ],
        },
        // Survey Management as group
        {
          key: "surveys",
          label: t("menu.survey_management"),
          type: "group",
          style: { fontSize: `${largeFontSize}px` },
          children: [
            {
              key: "surveys",
              label: t("menu.surveys"),
              icon: <FormOutlined style={{ fontSize: `${largeFontSize}px` }} />,
              //permission: "manage-surveys",
              className: "font-normal",
              style: { fontSize: `${largeFontSize}px` },
            },
            {
              key: "surveys/create",
              label: t("menu.create_survey"),
              icon: <FormOutlined style={{ fontSize: `${largeFontSize}px` }} />,
              //permission: "manage-surveys",
              className: "font-normal",
              style: { fontSize: `${largeFontSize}px` },
            },
          ],
        },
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
              key: "school_mgt/sort",
              label: "Sort",
              icon: (
                <EnvironmentOutlined
                  style={{ fontSize: `${largeFontSize}px` }}
                />
              ),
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

const findBreadcrumbPath = (
  items: MenuItem[],
  targetPath: string
): Array<{ key: string; label: string; clickable: boolean }> => {
  const path: Array<{ key: string; label: string; clickable: boolean }> = [];

  const findPath = (
    menuItems: MenuItem[],
    target: string,
    ancestors: Array<{ key: string; label: string }> = []
  ): boolean => {
    for (const item of menuItems) {
      if (!item || !item.key || item.type === "divider") continue;

      const itemKey = String(item.key);
      // Handle different label types properly
      let itemLabel = itemKey;
      if ("label" in item && item.label) {
        itemLabel =
          typeof item.label === "string" ? item.label : String(item.label);
      }

      if (itemKey === target) {
        // Found the target - add all ancestors plus the target
        path.push(...ancestors.map((a) => ({ ...a, clickable: true })));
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

const getOpenKeysForPath = (
  items: MenuItem[],
  targetPath: string
): string[] => {
  const findParentKeys = (menuItems: MenuItem[], target: string): string[] => {
    for (const item of menuItems) {
      if (!item || !item.key || item.type === "divider") continue;

      const itemKey = String(item.key);

      // Check if this is the target item
      if (itemKey === target) {
        return [];
      }

      // Check children
      if (item.children && Array.isArray(item.children)) {
        // Check if target is in direct children
        const directChild = item.children.find(
          (child) => child && child.key && String(child.key) === target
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
    if (!item || item.type === "divider") continue;

    if (item.key === targetKey) {
      return item.type === "group";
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
      const path = e.key.startsWith("/") ? e.key : `/${e.key}`;
      navigate(path);
      // Don't manually set keyPath here - let the useEffect handle it based on the new location
    },
    [navigate]
  );

  const handleOpenChange = useCallback(
    (keys: string[]) => {
      // Only handle openChange in expanded mode
      // In collapsed mode, Ant Design handles popover behavior automatically
      if (!collapsed) {
        setKeyPath(keys);
      }
    },
    [collapsed]
  );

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
        collapsedWidth={70}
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
          className={`relative ${
            collapsed
              ? "flex flex-col items-center justify-center py-4"
              : "flex items-center justify-start py-6"
          } px-4 mb-3`}
        >
          <div
            className={`relative transition-all duration-300 ease-out ${
              collapsed ? "w-12 h-12 mb-2" : "w-16 h-16 mr-3 flex-shrink-0"
            } flex items-center justify-center`}
          >
            <img
              src={logo}
              alt="Model School Logo"
              className="w-full h-full object-contain drop-shadow-lg"
            />
          </div>
          {!collapsed && (
            <div className="relative flex flex-col justify-center">
              <h2
                className={`font-semibold tracking-tight leading-tight transition-all duration-300 text-sm lg:text-base mb-1 ${
                  resolvedTheme === "dark" ? "text-white" : "text-slate-800"
                }`}
              >
                {t("menu.subtitle")}
              </h2>
              <h1
                className={`font-bold tracking-tight leading-tight transition-all duration-300 text-base lg:text-xl ${
                  resolvedTheme === "dark" ? "text-white" : "text-slate-800"
                }`}
              >
                {t("menu.title")}
              </h1>
            </div>
          )}
        </div>

        <div
          className={`${
            collapsed ? "px-1" : "px-3"
          } pb-15 flex-1 overflow-y-auto max-h-[calc(100vh-140px)]`}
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
            marginLeft: collapsed ? "70px" : "300px",
            transition: "margin-left 0.2s ease",
            height: "auto",
            minHeight: "100vh",
          } as React.CSSProperties
        }
      >
        <div className="sticky top-0 z-10">
          <HeaderTop
            collapsed={collapsed}
            pageTitle={getPageTitleFromMenu(items as any, location.pathname, t)}
          />
        </div>
        <Content className="px-2 sm:px-4 lg:px-6">
          <Breadcrumb
            style={{
              margin: "16px 0",
            }}
            items={breadcrumbItems}
          />
          <div
            className={`p-3 sm:p-4 lg:p-6 min-h-[300px] sm:min-h-[360px] rounded-lg shadow-lg shadow-xl/30 ${
              resolvedTheme === "dark" ? "bg-[#141414]" : "bg-white"
            } transition-all`}
          >
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{
                duration: 0.5,
                delay: 0.1,
                ease: "easeOut",
              }}
              className="w-full"
            >
              <Outlet />
            </motion.div>
          </div>
        </Content>

        <Footer
          className="dot-background text-center py-2 sm:py-3 lg:py-4 text-xs sm:text-sm flex-shrink-0"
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
