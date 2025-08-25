import axios from 'axios';


const API_BASE_URL = "/";
const AUTH_TOKEN = "eyJhbGciOiJIUzI1NiJ9.eyJ1c2VyX2lkIjoiMjgyMDUiLCJtb2JpbGUiOiI3MzU4MjIxMzU0IiwiYXBwX2lkIjoiNjAiLCJtaWQiOiIzNDgiLCJ0b2tlbiI6IjZjZjFhMzNhZDJkOGQyNjFkMWYwNDBiMWIwZGViMjc1IiwiZ3JvdXBJZCI6IjIxMDYxIiwiaXNzIjoiMjgyMDUifQ.ADopz72M1Z-eKpFXJd04RZvLxXHyJ8fFaT4HnzxxQCk";

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

axiosInstance.interceptors.request.use(
  (config) => {
    if (AUTH_TOKEN) {
      config.headers.Authorization = AUTH_TOKEN;
      
      
    }
    
    // You can add any request logging or modification here
    if (typeof window !== 'undefined') {
      console.log('API baseURL:', axiosInstance.defaults.baseURL);
    }
    console.log('Making API request to:', config.url);
    console.log('Auth header:', config.headers.Authorization);
    return config;
  },
  (error) => {
    console.error('Request error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor
axiosInstance.interceptors.response.use(
  (response) => {
    // You can add any response logging or modification here
    console.log('API response received:', response.status);
    return response;
  },
  (error) => {
    console.error('Response error:', error);
    return Promise.reject(error);
  }
);

export default axiosInstance;

// // Convenience API wrappers
// export const getTransactionHistory = async (page = 0, serviceId = 111) => {
//   return axiosInstance.get(`/transaction_history?service_id=${serviceId}&page=${page}`);
// };
export const getTransactionHistory = async (page = 0, serviceId = 111) => {
  const headers = {
    Authorization: 'Bearer eyJhbGciOiJIUzI1NiJ9.eyJ1c2VyX2lkIjoiMjgyMDUiLCJtb2JpbGUiOiI3MzU4MjIxMzU0IiwiYXBwX2lkIjoiNjAiLCJtaWQiOiIzNDgiLCJ0b2tlbiI6IjZjZjFhMzNhZDJkOGQyNjFkMWYwNDBiMWIwZGViMjc1IiwiZ3JvdXBJZCI6IjIxMDYxIiwiaXNzIjoiMjgyMDUifQ.ADopz72M1Z-eKpFXJd04RZvLxXHyJ8fFaT4HnzxxQCk',
    "Content-Type": "application/json",
  };

  return axios.get(
    `https://dev.expressfintech.in/transaction_history/?service_id=${serviceId}&page=${page}`,
    { headers }
  );
};