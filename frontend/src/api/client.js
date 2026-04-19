import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const client = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor — attach JWT token
client.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — handle auth errors
client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ─── Auth API ───
export const authAPI = {
  register: (data) => client.post('/auth/register', data),
  login: (data) => client.post('/auth/login', data),
  getMe: () => client.get('/auth/me'),
  getUsers: () => client.get('/auth/users'),
  createUser: (data) => client.post('/auth/users', data),
  deleteUser: (id) => client.delete(`/auth/users/${id}`),
};

// ─── Documents API ───
export const documentsAPI = {
  upload: (formData) =>
    client.post('/documents/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 120000, // 2 minutes — PDF processing + embedding takes time
    }),
  getAll: () => client.get('/documents'),
  delete: (id) => client.delete(`/documents/${id}`),
};

// ─── Chat API ───
export const chatAPI = {
  query: (question) => client.post('/chat/query', { question }),
  getHistory: (page = 1, limit = 50) =>
    client.get(`/chat/history?page=${page}&limit=${limit}`),
};

// ─── Meetings API ───
export const meetingsAPI = {
  upload: (formData) =>
    client.post('/meetings/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  getAll: () => client.get('/meetings'),
  getById: (id) => client.get(`/meetings/${id}`),
  delete: (id) => client.delete(`/meetings/${id}`),
};

// ─── Expertise API ───
export const expertiseAPI = {
  search: (query) => client.post('/expertise/search', { query }),
  getMySkills: () => client.get('/expertise/me'),
};

export default client;
