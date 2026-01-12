import axios from "axios";

export const api = axios.create({
  baseURL: "http://localhost:4000/api",
  timeout: 30000, // 30 seconds timeout for large file uploads
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // Server responded with error status
      return Promise.reject(error);
    } else if (error.request) {
      // Request made but no response received
      error.message = "Network error. Please check your connection.";
      return Promise.reject(error);
    } else {
      // Something else happened
      return Promise.reject(error);
    }
  }
);

// API methods
export const assetsApi = {
  getAll: (filters = {}) => {
    const params = new URLSearchParams();
    Object.keys(filters).forEach(key => {
      if (filters[key]) {
        params.append(key, filters[key]);
      }
    });
    return api.get(`/assets?${params.toString()}`);
  },
  
  getById: (id) => api.get(`/assets/${id}`),
  
  delete: (id) => api.delete(`/assets/${id}`),
  
  deleteMultiple: (ids) => api.post("/assets/delete-multiple", { ids }),
};
