import api from '../api/axiosInstance';

export const getOverview = () =>
  api.get('/doctor/overview').then((res) => res.data);

export const getAppointments = (status) =>
  api.get('/doctor/appointments', { params: status ? { status } : {} }).then((res) => res.data);

export const updateAppointmentStatus = (appointmentId, status) =>
  api.put(`/doctor/appointments/${appointmentId}/status`, { status }).then((res) => res.data);

export const getMyPatients = (search) =>
  api.get('/doctor/patients', { params: search ? { search } : {} }).then((res) => res.data);

export const getPatientProfile = (patientId) =>
  api.get(`/doctor/patients/${patientId}`).then((res) => res.data);

export const createConsultation = (payload) =>
  api.post('/doctor/consultations', payload).then((res) => res.data);

export const createPrescription = (payload) =>
  api.post('/doctor/prescriptions', payload).then((res) => res.data);

export const createLabRequest = (payload) =>
  api.post('/doctor/lab-requests', payload).then((res) => res.data);

export const createRadiologyRequest = (payload) =>
  api.post('/doctor/radiology-requests', payload).then((res) => res.data);

export const addVitals = (payload) =>
  api.post('/doctor/vitals', payload).then((res) => res.data);

export const getNotifications = () =>
  api.get('/doctor/notifications').then((res) => res.data);

export const getProfile = () =>
  api.get('/doctor/profile').then((res) => res.data);

export const updateProfile = (data) =>
  api.put('/doctor/profile', data).then((res) => res.data);