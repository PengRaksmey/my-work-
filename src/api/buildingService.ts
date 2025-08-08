

import api  from "./api";

interface BuildingData {
    building_type_id: string;
    floor_type: string;  
    number_of_building: number;
    number_of_class: number;
    total_room: number;
}

export const storeBuilding = async (data: BuildingData[]) => {
    const response = await api.post("/building", data);
    return response.data;
};

export const getBuilding = async (
  page: number = 1,
  per_page: number = 90,
  search?: string
) => {
  let url = `/building?page=${page}&per_page=${per_page}`;
  if (search && search.trim()) {
    url += `&search=${encodeURIComponent(search.trim())}`;
  }
  const response = await api.get(url);
  return response.data;
};


export const updateBuilding = async (id: number, data: BuildingData) => {
    const response = await api.patch(`/building/${id}`, data);
    return response.data;
}