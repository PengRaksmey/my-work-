import api from "./api";

export const getDistricts = async () => {
  const response = await api.get("/districts");
  return response.data;
};

export const storeDistrict = async (data: {
  province_id: number;
  name: string;
  description: string;
}) => {
  const response = await api.post("/districts", data);
  return response.data;
};

export const showDistrict = async (id: number) => {
  const response = await api.get(`/districts/${id}`);
  return response.data;
};

export const updateDistrict = async (
  id: number,
  data: {
    province_id: number;
    name: string;
    description: string;
  }
) => {
  const response = await api.put(`/districts/${id}`, data);
  return response.data;
};

export const destroyDistrict = async (id: number) => {
  const response = await api.delete(`/districts/${id}`);
  return response.data;
};
