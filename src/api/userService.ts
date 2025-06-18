import api from "./api";

export const getUsers = async () => {
  const response = await api.get("/users"); // Adjust to your Laravel route
  return response.data;
};

export const getUserInfo = async () => {
  const response = await api.get("/user_info");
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
