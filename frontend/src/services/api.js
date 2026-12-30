import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

export const TOKEN_STORAGE_KEY = 'interntrack_admin_token';
export const ADMIN_STORAGE_KEY = 'interntrack_admin_user';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.message) {
    return error.message;
  }
  return fallback;
}

export async function registerApplication(formData) {
  const response = await api.post('/applications', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
}

export async function trackApplication(applicationId) {
  const response = await api.get(
    `/applications/track/${encodeURIComponent(applicationId.trim())}`
  );
  return response.data;
}

export async function adminLogin(credentials) {
  const response = await api.post('/admin/login', credentials);
  return response.data;
}

export async function fetchAdminStats() {
  const response = await api.get('/admin/stats');
  return response.data;
}

export async function fetchAdminApplications(filters = {}) {
  const params = {};
  if (filters.search?.trim()) params.search = filters.search.trim();
  if (filters.domain) params.domain = filters.domain;
  if (filters.status) params.status = filters.status;

  const response = await api.get('/admin/applications', { params });
  return response.data;
}

export async function fetchApplicationDetails(id) {
  const response = await api.get(`/admin/applications/${id}`);
  return response.data;
}

export async function updateApplicationStatus(id, status) {
  const response = await api.patch(`/admin/applications/${id}/status`, { status });
  return response.data;
}

export async function fetchApplicationResumeBlob(id, download = false) {
  const response = await api.get(`/admin/applications/${id}/resume`, {
    params: download ? { download: 'true' } : {},
    responseType: 'blob',
  });
  return response.data;
}

export default api;
