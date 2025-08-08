import api from "./api";



interface InfrastructureData {
  infra_id: number;
  school_id: number;
  status: boolean;
  process: boolean;
}
  
export const storeInfrastructure = async (data: InfrastructureData[]) => {
  const response = await api.post("/infra", data);
  return response.data;
};

export const getInfrastructure = async (
  page: number = 1,
  per_page: number = 10,
  search?: string
) => {
  let url = `/infra?page=${page}&per_page=${per_page}`;
  if (search && search.trim()) {
    url += `&search=${encodeURIComponent(search.trim())}`;
  }
  const response = await api.get(url);
  return response.data;
};



export const updateInfrastructure = async (id: number, data: InfrastructureData) => {
  const response = await api.put(`/infra/${id}`, data);
  return response.data;
};