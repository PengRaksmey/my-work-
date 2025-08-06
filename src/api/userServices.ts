
import api from "./api";

export const getUsers = async () => {
  const response = await api.get("/users");
  return response.data;
};


// Assign user scope/permission
export const assignUserScope = async ({ user_id, school_id, role_context }: { 
  user_id: number; 
  school_id: number; 
  role_context: string }) => {
  const response = await api.post(`/userscope`, {
    user_id,
    school_id,
    role_context,
  });
  return response.data;
};


// export const storeUser = async (data: {
//   id: number;
//   fullname: string;
//   username: string;
//   email: string;
//   password: string;
//   phone: string;
//   avatar: string;
//   is_active: boolean;
//   roles: string;
// } ) => {
//   const response = await api.post("/users", data);
//   return response.data;
// };
export const storeUser = async (formData: FormData) => {
  // Do NOT manually set Content-Type if using FormData!
  const response = await api.post("/users", formData);
  return response.data;
};

export const showUser = async (id: number) => {
  const response = await api.get(`/users/${id}`);
  return response.data;
};

// export const updateUser = async (
//   id: number,
//   data: {
//     fullname: string;
//     username: string;
//     email: string;
//     password: string;
//     phone: string;
//     avatar: string;
//     is_active: boolean;
//     roles: string;
//   }
// ) => {
//   const response = await api.put(`/users/${id}`, data);
//   return response.data;
// };
export const updateUser = async (id: number, formData: FormData) => {
  const response = await api.post(`/users/${id}?_method=PUT`, formData); // for Laravel
  return response.data;
};

export const destroyUser = async (id: number) => {
  const response = await api.delete(`/users/${id}`);
  return response.data;
};

export const resetPassword = async (id: number, password: string) => {
  const response = await api.post(`/users/${id}/reset-password`, {
    password,
    password_confirmation: password,
  });
  return response.data;
};
