const API_BASE_URL = "/api";

const apiRequest = async (endpoint, options = {}) => {
  const token = localStorage.getItem("eventsphere_token");

  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
};

// ==================== AUTH ====================

export const registerUser = (userData) => {
  return apiRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify(userData),
  });
};

export const loginUser = (userData) => {
  return apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify(userData),
  });
};

export const getCurrentUser = () => {
  return apiRequest("/auth/me");
};

export const logoutUser = () => {
  localStorage.removeItem("eventsphere_token");
  localStorage.removeItem("eventsphere_user");
};