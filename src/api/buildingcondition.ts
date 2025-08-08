
import api from "./api";

interface BuildingConditionData {
  building_type_id: string;
  good: number;
  normal: number;
  bad: number;
  broken:number;
}

export const storeBuildingCondition = async (data: BuildingConditionData[]) => {
  const response = await api.post("/buildingcon", data);
  return response.data;
};

export const getBuildingCondition = async (
  page: number = 1,
  per_page: number = 90,
  search?: string
) => {
  let url = `/buildingcon?page=${page}&per_page=${per_page}`;
  if (search && search.trim()) {
    url += `&search=${encodeURIComponent(search.trim())}`;
  }
  const response = await api.get(url);
  return response.data;
};


export const updateBuildingCondition = async (id: number, data: BuildingConditionData) => {
  const response = await api.patch(`/buildingcon/${id}`, data);
  return response.data;
};