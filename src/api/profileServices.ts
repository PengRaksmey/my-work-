import api from "./api";

export const getProfile = async () => {
  const response = await api.get("/auth_info");
  return response.data;
};

export const updateProfile = async (formData: FormData) => {
  const response = await api.post(`/users/${formData.get('id')}?_method=PUT`, formData);
  return response.data;
};

export const deleteProfile = async (userId: number) => {
  const response = await api.delete(`/users/${userId}`);
  return response.data;
};

export const resetProfilePassword = async (userId: number, password: string) => {
  const response = await api.post(`/users/${userId}/reset-password`, {
    password,
    password_confirmation: password,
  });
  return response.data;
};