import api from "./api";

export const getProjectTypes = async () => {
  const response = await api.get("/project-types");
  return response.data;
};

export const storeProjectType = async (data: {
  name: string;
  description: string;
}) => {
  const response = await api.post("/project-types", data);
  return response.data;
};

export const showProjectType = async (id: number) => {
  const response = await api.get(`/project-types/${id}`);
  return response.data;
};

export const updateProjectType = async (
  id: number,
  data: {
    name: string;
    description: string;
  }
) => {
  const response = await api.put(`/project-types/${id}`, data);
  return response.data;
};

export const destroyProjectType = async (id: number) => {
  const response = await api.delete(`/project-types/${id}`);
  return response.data;
};
