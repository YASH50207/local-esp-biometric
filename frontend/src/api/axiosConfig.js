import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:3000/api'; // Backend on port 3000

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Student endpoints
export const studentAPI = {
  register: (data) => api.post('/students/register', data),
  getAll: () => api.get('/students'),
  getById: (id) => api.get(`/students/${id}`),
  update: (id, data) => api.put(`/students/${id}`, data),
  delete: (id) => api.delete(`/students/${id}`),
};

// Attendance endpoints
export const attendanceAPI = {
  markAttendance: (fingerprintId) => api.post('/attendance/mark', { fingerprintId }),
  getToday: () => api.get('/attendance/today'),
  getHistory: (rollNumber) => api.get(`/attendance/history/${rollNumber}`),
  getStats: () => api.get('/attendance/stats'),
};

export default api;
