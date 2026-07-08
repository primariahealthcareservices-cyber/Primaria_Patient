import api from '../api/axiosInstance';

export const getPatients = (search = '') =>
  api.get(`/nutritionist/patients${search ? `?search=${search}` : ''}`)
     .then((res) => res.data);

export const getPatientDetail = (patientId) =>
  api.get(`/nutritionist/patients/${patientId}`).then((res) => res.data);

export const getDietPlans = (patientId) =>
  api.get(`/nutritionist/patients/${patientId}/diet-plans`).then((res) => res.data);

export const createDietPlan = (patientId, payload) =>
  api.post(`/nutritionist/patients/${patientId}/diet-plans`, payload).then((res) => res.data);

export const deleteDietPlan = (planId) =>
  api.delete(`/nutritionist/diet-plans/${planId}`).then((res) => res.data);

export const getMedicalHistory = (patientId) =>
  api.get(`/nutritionist/patients/${patientId}/history`).then((res) => res.data);

export const getVitals = (patientId) =>
  api.get(`/nutritionist/patients/${patientId}/vitals`).then((res) => res.data);

export const getNotifications = () =>
  api.get('/nutritionist/notifications').then((res) => res.data);

export const markNotificationRead = (notificationId) =>
  api.post(`/nutritionist/notifications/${notificationId}/read`).then((res) => res.data);