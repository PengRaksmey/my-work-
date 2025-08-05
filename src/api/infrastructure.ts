// src/api/infrastructure.ts
import axios from "axios";

const API_BASE = "http://localhost:8000/api";

const getAuthHeader = () => {
  const token = localStorage.getItem("token");
  if (!token) throw new Error("Token not found");
  return {
    Authorization: `Bearer ${token}`,
  };
};

export const fetchInfrastructures = async (schoolId: number) => {
  const response = await axios.get(`${API_BASE}/infra?school_id=${schoolId}`, {
    headers: getAuthHeader(),
  });
  return response.data.infrastructures || [];
};

export const updateInfrastructure = async (
  infraId: number,
  payload: { status: boolean; process: boolean }
) => {
  return axios.put(`${API_BASE}/infra/${infraId}`, payload, {
    headers: getAuthHeader(),
  });
};
