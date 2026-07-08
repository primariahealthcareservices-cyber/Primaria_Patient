import api from '../api/axiosInstance';

export const getPatients = () =>
  api.get('/nutritionist/patients').then((res) => res.data);

export const getDietPlans = (patientId) =>
  api.get(`/nutritionist/patients/${patientId}/diet-plans`).then((res) => res.data);

export const createDietPlan = (patientId, payload) =>
  api.post(`/nutritionist/patients/${patientId}/diet-plans`, payload).then((res) => res.data);

export const deleteDietPlan = (planId) =>
  api.delete(`/nutritionist/diet-plans/${planId}`).then((res) => res.data);

export const getNotifications = () =>
  api.get('/nutritionist/notifications').then((res) => res.data);