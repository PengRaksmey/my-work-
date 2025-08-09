import api from "./api";

export const getSchools = async (
  page: number = 1,
  perPage: number = 10,
  search?: string
) => {
  let url = `/schools?page=${page}&per_page=${perPage}`;
  if (search && search.trim()) {
    url += `&search=${encodeURIComponent(search.trim())}`;
  }
  const response = await api.get(url);
  return response.data;
};

export const getAllSchool = async () => {
  const url = `/getschool`;
  const response = await api.get(url);
  return response.data;
};

export const storeSchool = async (data: {
  commune_id: number;
  school_id: string;
  name: string;
}) => {
  const response = await api.post("/schools", data);
  return response.data;
};

export const showSchool = async (id: number) => {
  const response = await api.get(`/schools/${id}`);
  return response.data;
};

// export const updateSchool = async (
//   id: number,
//   data: {
//     commune_id: number;
//     school_id: string;
//     name: string;
//   }
// ) => {
//   const response = await api.put(`/schools/${id}`, data);
//   return response.data;
// };

export const updateSchool = async (id: number, data: any) => {
  const response = await api.patch(`/schools/${id}`, data); // adjust backend endpoint
  return response.data;
};

export const destroySchool = async (id: number) => {
  const response = await api.delete(`/schools/${id}`);
  return response.data;
};
