import api from "./api";

interface StudentData {
  grade_id: number;
  total_classes: number;
  total_students: number;
  total_girls: number;
}

export const storeStudent = async (data: StudentData[]) => {
  const response = await api.post("/schoolgrade",  data ); 
  return response.data;
};

export const getStudent = async (
  page: number = 1,
  per_page: number = 90,
  search?: string
) => {
  let url = `/schoolgrade?page=${page}&per_page=${per_page}`;
  if (search && search.trim()) {
    url += `&search=${encodeURIComponent(search.trim())}`;
  }
  const response = await api.get(url);
  return response.data;
};


export const updateStudent = async (id: number, data: StudentData) => {
  const response = await api.patch(`/schoolgrade/${id}`, data);
  return response.data;
};
