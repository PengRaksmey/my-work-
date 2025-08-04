import api from "./api";

export const getProvinces = async () => {
  const response = await api.get("/provinces");
  return response.data;
};

export const storeProvince = async (data: {
  region_id: number;
  name: string;
  description: string;
}) => {
  const response = await api.post("/provinces", data);
  return response.data;
};

export const showProvince = async (id: number) => {
  const response = await api.get(`/provinces/${id}`);
  return response.data;
};

export const updateProvince = async (
  id: number,
  data: {
    region_id: number;
    name: string;
    description: string;
  }
) => {
  const response = await api.put(`/provinces/${id}`, data);
  return response.data;
};

export const destroyProvince = async (id: number) => {
  const response = await api.delete(`/provinces/${id}`);
  return response.data;
};
