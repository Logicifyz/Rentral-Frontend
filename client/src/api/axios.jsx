// src/utils/axiosInstance.js
import axios from 'axios';

const axiosInstance = axios.create({
  baseURL: 'https://your-api-base-url.com', // replace with your API base URL
  timeout: 10000, // optional, specify request timeout in milliseconds
  headers: {
    'Content-Type': 'application/json',
    // other custom headers
  },
});

axiosInstance.interceptors.request.use(
  (config) => {
    // Do something before the request is sent, like adding authentication tokens
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

axiosInstance.interceptors.response.use(
  (response) => {
    // Do something with the response data
    return response;
  },
  (error) => {
    // Handle errors
    return Promise.reject(error);
  }
);

export default axiosInstance;
