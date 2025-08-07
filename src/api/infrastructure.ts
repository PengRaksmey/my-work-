import axios from "axios";

const API_BASE = "http://localhost:8000/api";

const getAuthHeader = () => {
  const token = localStorage.getItem("token");
  if (!token) throw new Error("Token not found");
  return {
    Authorization: `Bearer ${token}`,
  };
};

interface InfrastructureResponse {
  data: any[];
  current_page: number;
  last_page: number;
  total: number;
  per_page: number;
}

export const fetchInfrastructures = async (page: number = 1): Promise<InfrastructureResponse> => {
  try {
    const response = await axios.get(`${API_BASE}/infra`, {
      headers: getAuthHeader(),
      params: { page },
    });

    const infrastructures = response.data?.infrastructures;

    if (!infrastructures || !Array.isArray(infrastructures.data)) {
      console.warn("Invalid infrastructures format:", infrastructures);
      return {
        data: [],
        current_page: 1,
        last_page: 1,
        total: 0,
        per_page: 30,
      };
    }

    return {
      data: infrastructures.data,
      current_page: infrastructures.current_page || 1,
      last_page: infrastructures.last_page || 1,
      total: infrastructures.total || 0,
      per_page: infrastructures.per_page || 30,
    };
  } catch (error: any) {
    console.error("Failed to fetch infrastructures:", {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status,
    });
    throw error;
  }
};

export const fetchAllInfrastructures = async (): Promise<any[]> => {
  try {
    // First attempt: Try fetching all data with a high per_page
    const response = await axios.get(`${API_BASE}/infra`, {
      headers: getAuthHeader(),
      params: { per_page: 1000 }, // Large value to get all records
    });

    const infrastructures = response.data?.infrastructures;

    if (!infrastructures || !Array.isArray(infrastructures.data)) {
      console.warn("Invalid infrastructures format:", infrastructures);
      return [];
    }

    // If pagination is still enforced, fetch all pages
    if (infrastructures.last_page > 1) {
      const allData: any[] = [...infrastructures.data];
      for (let page = 2; page <= infrastructures.last_page; page++) {
        const pageResponse = await axios.get(`${API_BASE}/infra`, {
          headers: getAuthHeader(),
          params: { page, per_page: infrastructures.per_page || 30 },
        });
        const pageData = pageResponse.data?.infrastructures?.data;
        if (pageData && Array.isArray(pageData)) {
          allData.push(...pageData);
        }
      }
      return allData;
    }

    return infrastructures.data;
  } catch (error: any) {
    console.error("Failed to fetch all infrastructures:", {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status,
    });
    throw error;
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