
import axios from "axios";

// API Gateway URL
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8080",
  headers: {
    "Content-Type": "application/json"
  }
});

// Automatically attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("food_token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Common error message handler
export const getErrorMessage = (error) => {
  return (
    error.response?.data?.message ||
    (typeof error.response?.data === "string"
      ? error.response.data
      : null) ||
    error.message ||
    "Something went wrong"
  );
};

// AUTHENTICATION API
export const authApi = {
  register: (data) => api.post("/api/users/register", data),
  login: (data) => api.post("/api/users/login", data),
  me: () => api.get("/api/users/me")
};

// RESTAURANT API
export const restaurantApi = {
  list: () => api.get("/api/restaurants"),
  getById: (id) => api.get(`/api/restaurants/${id}`),
  create: (data) => api.post("/api/restaurants", data),
  update: (id, data) => api.put(`/api/restaurants/${id}`, data),
  delete: (id) => api.delete(`/api/restaurants/${id}`)
};

// FOOD API
export const foodApi = {
  list: () => api.get("/api/foods"),
  getById: (id) => api.get(`/api/foods/${id}`),
  create: (data) => api.post("/api/foods", data),
  update: (id, data) => api.put(`/api/foods/${id}`, data),
  delete: (id) => api.delete(`/api/foods/${id}`),

  getByRestaurant: (restaurantId) =>
    api.get(`/api/foods/restaurant/${restaurantId}`),

  search: (name) =>
    api.get("/api/foods/search", {
      params: { name }
    }),

  uploadImage: (formData) =>
    api.post("/api/foods/upload", formData, {
      headers: {
        "Content-Type": "multipart/form-data"
      }
    })
};

// ORDER API
export const orderApi = {
  create: (data) => api.post("/api/orders", data),
  list: () => api.get("/api/orders"),
  getById: (id) => api.get(`/api/orders/${id}`),
  listMine: (userId) => api.get(`/api/orders/user/${userId}`),

  updateStatus: (id, status) =>
    api.put(`/api/orders/${id}/status`, null, {
      params: { status }
    }),

  delete: (id) => api.delete(`/api/orders/${id}`)
};

// PAYMENT API
export const paymentApi = {
  pay: (data) => api.post("/api/payments", data)
};

export default api;
