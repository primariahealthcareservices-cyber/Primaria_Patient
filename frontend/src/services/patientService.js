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
export const getDashboardSummary = () => api.get('/patient/dashboard').then((r) => r.data);
export const getDoctors = (department) =>
  api.get('/patient/doctors', { params: department ? { department } : {} }).then((r) => r.data);
export const getDepartments = () => api.get('/patient/departments').then((r) => r.data);
export const bookAppointment = (data) => api.post('/patient/appointments', data).then((r) => r.data);
export const rescheduleAppointment = (id, date) =>
  api.put(`/patient/appointments/${id}/reschedule`, { date }).then((r) => r.data);
export const cancelAppointment = (id) =>
  api.put(`/patient/appointments/${id}/cancel`).then((r) => r.data);
export const updateProfilePhoto = (file_url) =>
  api.put('/patient/profile/photo', { file_url }).then((r) => r.data);

export const getEmergencyContacts = () => api.get('/patient/emergency-contacts').then((r) => r.data);
export const addEmergencyContact = (data) => api.post('/patient/emergency-contacts', data).then((r) => r.data);
export const deleteEmergencyContact = (id) => api.delete(`/patient/emergency-contacts/${id}`).then((r) => r.data);

export const getAllergies = () => api.get('/patient/allergies').then((r) => r.data);
export const addAllergy = (data) => api.post('/patient/allergies', data).then((r) => r.data);
export const deleteAllergy = (id) => api.delete(`/patient/allergies/${id}`).then((r) => r.data);

export const getMedicalHistoryEntries = () => api.get('/patient/medical-history').then((r) => r.data);
export const addMedicalHistoryEntry = (data) => api.post('/patient/medical-history', data).then((r) => r.data);
export const deleteMedicalHistoryEntry = (id) => api.delete(`/patient/medical-history/${id}`).then((r) => r.data);

export const getFamilyMembers = () => api.get('/patient/family-members').then((r) => r.data);
export const addFamilyMember = (data) => api.post('/patient/family-members', data).then((r) => r.data);
export const deleteFamilyMember = (id) => api.delete(`/patient/family-members/${id}`).then((r) => r.data);