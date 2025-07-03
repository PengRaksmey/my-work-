import api from "./api";

export const getCommunes = async () => {
  const response = await api.get("/communes");
  return response.data;
};

export const storeCommune = async (data: {
  district_id: number;
  name: string;
  description: string;
}) => {
  const response = await api.post("/communes", data);
  return response.data;
};

export const showCommune = async (id: number) => {
  const response = await api.get(`/communes/${id}`);
  return response.data;
};

export const updateCommune = async (
  id: number,
  data: {
    district_id: number;
    name: string;
    description: string;
  }
) => {
  const response = await api.put(`/communes/${id}`, data);
  return response.data;
};

export const destroyCommune = async (id: number) => {
  const response = await api.delete(`/communes/${id}`);
  return response.data;
};
