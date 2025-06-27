import api from "./api";

export const getPermissions = async () => {
  const response = await api.get("/permissions");
  return response.data;
};

export const storePermission = async (data: {
  module: string;
  name: string;
  label: string;
  description: string;
  is_active: boolean;
  guard_name: string;
}) => {
  const response = await api.post("/permissions", data);
  return response.data;
};

export const showPermission = async (id: number) => {
  const response = await api.get(`/permissions/${id}`);
  return response.data;
};

export const updatePermission = async (
  id: number,
  data: {
    module: string;
    name: string;
    label: string;
    description: string;
    is_active: boolean;
    guard_name: string;
  }
) => {
  const response = await api.put(`/permissions/${id}`, data);
  return response.data;
};

export const destroyPermission = async (id: number) => {
  const response = await api.delete(`/permissions/${id}`);
  return response.data;
};
