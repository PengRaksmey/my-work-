import api from "./api";

export const getRoles = async () => {
  const response = await api.get("/roles");
  return response.data;
};

export const storeRole = async (data: {
  name: string;
  label: string;
  description: string;
  is_active: boolean;
  guard_name: string;
}) => {
  const response = await api.post("/roles", data);
  return response.data;
};

export const showRole = async (id: number) => {
  const response = await api.get(`/roles/${id}`);
  return response.data;
};

export const updateRole = async (
  id: number,
  data: {
    name: string;
    label: string;
    description: string;
    is_active: boolean;
    guard_name: string;
  }
) => {
  const response = await api.put(`/roles/${id}`, data);
  return response.data;
};

export const destroyRole = async (id: number) => {
  const response = await api.delete(`/roles/${id}`);
  return response.data;
};
