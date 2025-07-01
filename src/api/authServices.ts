import api from "./api";

export const getAuthInfo = async () => {
  const response = await api.get("/auth_info");
  return response.data;
};

export const registerUser = async (data: {
  username: string;
  email: string;
  password: string;
}) => {
  const response = await api.post("/register", data);
  return response.data;
};

export const loginUser = async (data: {
  login: string; // email or username
  password: string;
}) => {
  const response = await api.post("/login", data);
  const token = response.data.token;
  if (token) {
    localStorage.setItem("token", token);
  }
  return response.data;
};
