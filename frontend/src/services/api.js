import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
};

// Add to your existing authAPI and reportsAPI objects:

export const classesAPI = {
  getAll: () => api.get('/classes'),
};

export const coursesAPI = {
  getAll: () => api.get('/courses'),
};

// Add to your existing API exports:

export const ratingsAPI = {
  submit: (ratingData) => api.post('/ratings', ratingData),
  getByReport: (reportId) => api.get(`/ratings/report/${reportId}`),
  getByStudent: (studentId) => api.get(`/ratings/student/${studentId}`),
};

export const reportsAPI = {
  getAll: () => api.get('/reports'),
  getMyReports: (lecturerId) => api.get(`/reports/my-reports?lecturer_id=${lecturerId}`),
  getById: (id) => api.get(`/reports/${id}`),
  getStudentReports: (faculty) => api.get(`/reports/student-reports?faculty=${faculty}`),
  getStudentReport: (id) => api.get(`/reports/student/${id}`),
  create: (reportData) => api.post('/reports', reportData),
};

// Add to your existing API exports:

export const principalAPI = {
  getCourses: (faculty) => api.get(`/principal/courses?faculty=${faculty}`),
  getReports: (faculty) => api.get(`/principal/reports?faculty=${faculty}`),
  getStatistics: (faculty) => api.get(`/principal/statistics?faculty=${faculty}`),
  getLecturers: (faculty) => api.get(`/principal/lecturers?faculty=${faculty}`),
  addFeedback: (reportId, feedback) => api.post(`/principal/reports/${reportId}/feedback`, { feedback }),
};

// Add to your existing API exports:

export const programLeaderAPI = {
  getCourses: () => api.get('/program-leader/courses'),
  createCourse: (courseData) => api.post('/program-leader/courses', courseData),
  assignLecturer: (courseId, lecturerId) => api.put(`/program-leader/courses/${courseId}/assign-lecturer`, { lecturer_id: lecturerId }),
  getReports: () => api.get('/program-leader/reports'),
  getLecturers: () => api.get('/program-leader/lecturers'),
  getClasses: () => api.get('/program-leader/classes'),
  getStatistics: () => api.get('/program-leader/statistics'),
  // Use the general /courses/:id endpoint for deletion for reliability
  deleteCourse: (courseId) => api.delete(`/courses/${courseId}`),
};

// Search API
export const searchAPI = {
  global: (query, role, userId) => api.get(`/search/global?query=${encodeURIComponent(query)}&role=${role}&userId=${userId}`),
  reports: (query) => api.get(`/search/reports?query=${encodeURIComponent(query)}`),
  courses: (query) => api.get(`/search/courses?query=${encodeURIComponent(query)}`),
};

// Export API
export const exportAPI = {
  reports: (params = '') => {
    const url = `/export/reports${params ? `?${params}` : ''}`;
    return api.get(url, { responseType: 'blob' });
  },
  courses: () => api.get('/export/courses', { responseType: 'blob' }),
  ratings: (faculty = '') => {
    const url = `/export/ratings${faculty ? `?faculty=${faculty}` : ''}`;
    return api.get(url, { responseType: 'blob' });
  },
};

export default api;