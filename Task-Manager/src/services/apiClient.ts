import axios from 'axios';

// Create axios instance with base configuration
const apiClient = axios.create({
  baseURL: '/api', // Using Vite proxy instead of direct URL
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },    
});

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle common errors
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Handle 401 unauthorized errors by clearing stored auth data
    // But don't automatically redirect - let the components handle navigation
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('userInfo');
      // Don't redirect automatically - let the app handle this appropriately
    }
    return Promise.reject(error);
  }
);

export default apiClient;
