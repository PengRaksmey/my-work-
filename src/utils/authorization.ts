// export const hasRole = (role: string, userRoles: string[] = []) =>
//   userRoles.includes(role);

// export const hasPermission = (permission: string[], userPermissions: string) =>
//   permission.includes(userPermissions);

export const hasPermission = (
  permissionList: string[] | undefined,
  targetPermission: string
) => {
  return (
    Array.isArray(permissionList) && permissionList.includes(targetPermission)
  );
};
