// Utility for getting page titles from menu items
import React from 'react';

type MenuItemType = {
  key?: string;
  label?: string | React.ReactNode;
  type?: string;
  children?: MenuItemType[];
};

const getLabelFromKey = (items: MenuItemType[], key: string): string | null => {
  for (const item of items) {
    if (!item || item.type === "divider") continue;

    if ("key" in item && item.key === key && "label" in item) {
      return typeof item.label === "string" ? item.label : String(item.label);
    }

    if ("children" in item && item.children) {
      const childLabel = getLabelFromKey(item.children as MenuItemType[], key);
      if (childLabel) return childLabel;
    }
  }
  return null;
};

export const getPageTitleFromMenu = (
  items: MenuItemType[], 
  pathname: string, 
  t: (key: string) => string
): string => {
  const currentPath = pathname.replace("/", "") || "/";
  const label = getLabelFromKey(items, currentPath);
  return label || t("menu.overview");
};