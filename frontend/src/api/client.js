import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Auth endpoints
export const authAPI = {
    register: (data) => api.post('/auth/register', data),
    login: (data) => api.post('/auth/login', data),
    getMe: () => api.get('/auth/me'),
};

// Users endpoints
export const usersAPI = {
    getAll: () => api.get('/users'),
    getById: (id) => api.get(`/users/${id}`),
    toggleAdmin: (id, makeAdmin) => api.put(`/users/${id}/admin?make_admin=${makeAdmin}`),
    delete: (id) => api.delete(`/users/${id}`),
};

// Projects endpoints
export const projectsAPI = {
    getAll: () => api.get('/projects'),
    getById: (id) => api.get(`/projects/${id}`),
    create: (data) => api.post('/projects', data),
    update: (id, data) => api.put(`/projects/${id}`, data),
    delete: (id) => api.delete(`/projects/${id}`),
    getKPIs: (id) => api.get(`/projects/${id}/kpis`),
};

// Tasks endpoints
export const tasksAPI = {
    getByProject: (projectId) => api.get(`/projects/${projectId}/tasks`),
    create: (projectId, data) => api.post(`/projects/${projectId}/tasks`, data),
    update: (id, data) => api.put(`/tasks/${id}`, data),
    delete: (id) => api.delete(`/tasks/${id}`),
    createSubtask: (taskId, data) => api.post(`/tasks/${taskId}/subtasks`, data),
};

// Alerts endpoints
export const alertsAPI = {
    getAll: () => api.get('/alerts'),
};

export default api;
