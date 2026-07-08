import api from '../api/axiosInstance';

export const getProfile = () => api.get('/patient/profile').then((r) => r.data);
export const updateProfile = (data) => api.put('/patient/profile', data).then((r) => r.data);
export const getAppointments = () => api.get('/patient/appointments').then((r) => r.data);
export const getPrescriptions = () => api.get('/patient/prescriptions').then((r) => r.data);
export const getLabReports = () => api.get('/patient/lab-reports').then((r) => r.data);
export const getRadiologyReports = () => api.get('/patient/radiology-reports').then((r) => r.data);
export const getDietPlans = () => api.get('/patient/diet-plans').then((r) => r.data);
export const getVitals = () => api.get('/patient/vitals').then((r) => r.data);
export const getInvoices = () => api.get('/patient/invoices').then((r) => r.data);
export const getNotifications = () => api.get('/patient/notifications').then((r) => r.data);