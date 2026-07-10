import api from '../api/axiosInstance';

export const getDashboardSummary = () => api.get('/nutritionist/dashboard').then((r) => r.data);
export const getPatients = () => api.get('/nutritionist/patients').then((r) => r.data);
export const getDietPlans = (patientId) =>
  api.get(`/nutritionist/patients/${patientId}/diet-plans`).then((r) => r.data);
export const createDietPlan = (patientId, data) =>
  api.post(`/nutritionist/patients/${patientId}/diet-plans`, data).then((r) => r.data);
export const deleteDietPlan = (planId) =>
  api.delete(`/nutritionist/diet-plans/${planId}`).then((r) => r.data);
export const getMedicalHistory = (patientId) =>
  api.get(`/nutritionist/patients/${patientId}/medical-history`).then((r) => r.data);
export const getVitals = (patientId) =>
  api.get(`/nutritionist/patients/${patientId}/vitals`).then((r) => r.data);
export const getNotifications = () => api.get('/nutritionist/notifications').then((r) => r.data);
export const markNotificationRead = (id) =>
  api.put(`/nutritionist/notifications/${id}/read`).then((r) => r.data);
export const getProfile = () => api.get('/nutritionist/profile').then((r) => r.data);
export const updateProfile = (data) => api.put('/nutritionist/profile', data).then((r) => r.data);