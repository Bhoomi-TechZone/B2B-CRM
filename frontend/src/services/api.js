import axios from 'axios';

const API_BASE_URL = 'http://localhost:3005/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token'); // Changed from 'token' to 'access_token'
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Authentication
export const login = (credentials) => api.post('/login', credentials);

// Leads
export const getLeads = () => api.get('/leads');
export const getLead = (id) => api.get(`/leads/${id}`);
export const createLead = (data) => api.post('/leads', data);
export const updateLead = (id, data) => api.put(`/leads/${id}`, data);
export const deleteLead = (id) => api.delete(`/leads/${id}`);

// Follow-ups
export const getFollowUps = () => api.get('/followups');
export const createFollowUp = (data) => api.post('/followups', data);
export const updateFollowUp = (id, data) => api.put(`/followups/${id}`, data);

// Activities
export const getActivities = () => api.get('/activities');
export const createActivity = (data) => api.post('/activities', data);

// Notes
export const getNotes = (leadId) => api.get('/notes', { params: { leadId } });
export const createNote = (data) => api.post('/notes', data);
export const deleteNote = (id) => api.delete(`/notes/${id}`);

// Attendance
export const getAttendance = (userId) => api.get('/attendance', { params: { userId } });
export const createAttendance = (data) => api.post('/attendance', data);
export const updateAttendance = (id, data) => api.put(`/attendance/${id}`, data);
export const deleteAttendance = (id) => api.delete(`/attendance/${id}`);

// Employees
export const getEmployees = () => api.get('/employees');
export const getEmployee = (id) => api.get(`/employees/${id}`);
export const createEmployee = (data) => api.post('/employees', data);
export const updateEmployee = (id, data) => api.put(`/employees/${id}`, data);
export const deleteEmployee = (id) => api.delete(`/employees/${id}`);

// Roles
export const getRoles = () => api.get('/roles');
export const createRole = (data) => api.post('/roles', data);
export const updateRole = (id, data) => api.put(`/roles/${id}`, data);
export const deleteRole = (id) => api.delete(`/roles/${id}`);

// Role Permissions
export const getRolePermissions = () => api.get('/role-permissions');
export const updateRolePermissions = (data) => api.put('/role-permissions', data);

export default api;
