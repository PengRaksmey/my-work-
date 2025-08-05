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

// Accepts schoolId and page number
export const fetchInfrastructures = async (
  schoolId: number,
  page: number = 1
) => {
  try {
    const response = await axios.get(`${API_BASE}/infra`, {
      headers: getAuthHeader(),
      params: {
        school_id: schoolId,
        page,
      },
    });

    const infrastructures = response.data?.infrastructures;

    if (!infrastructures || !Array.isArray(infrastructures.data)) {
      console.warn("Invalid infrastructures format:", infrastructures);
      return {
        data: [],
        current_page: 1,
        last_page: 1,
        total: 0,
      };
    }

    return {
      data: infrastructures.data,
      current_page: infrastructures.current_page,
      last_page: infrastructures.last_page,
      total: infrastructures.total,
    };
  } catch (error) {
    console.error("Failed to fetch infrastructures:", error);
    return {
      data: [],
      current_page: 1,
      last_page: 1,
      total: 0,
    };
  }
};

export const updateInfrastructure = async (
  infraId: number,
  payload: { status: boolean; process: boolean }
) => {
  return axios.put(`${API_BASE}/infra/${infraId}`, payload, {
    headers: getAuthHeader(),
  });
};
