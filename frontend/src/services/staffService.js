import api from '../api/axiosInstance';

// ---------- Dashboard ----------
export const getDashboardSummary = () => api.get('/staff/dashboard').then((r) => r.data);

// ---------- Patient Registration & Patients ----------
export const getPatients = (search = '') =>
  api.get('/staff/patients', { params: search ? { search } : {} }).then((r) => r.data);
export const registerPatient = (data) => api.post('/staff/patients', data).then((r) => r.data);
export const getPatientDetail = (patientId) =>
  api.get(`/staff/patients/${patientId}`).then((r) => r.data);

// ---------- Doctors / Doctor Schedule ----------
export const getDoctors = () => api.get('/staff/doctors').then((r) => r.data);
export const getDoctorSchedule = () => api.get('/staff/doctor-schedule').then((r) => r.data);

// ---------- Appointments / Check-In / Token ----------
export const getAppointments = (date, status) =>
  api.get('/staff/appointments', { params: { date, status } }).then((r) => r.data);
export const bookAppointment = (data) => api.post('/staff/appointments', data).then((r) => r.data);
export const updateAppointment = (id, data) =>
  api.put(`/staff/appointments/${id}`, data).then((r) => r.data);
export const checkInAppointment = (id) =>
  api.post(`/staff/appointments/${id}/check-in`).then((r) => r.data);
export const checkOutAppointment = (id) =>
  api.post(`/staff/appointments/${id}/check-out`).then((r) => r.data);

// ---------- Billing / Invoices ----------
export const getInvoices = (params = {}) =>
  api.get('/staff/invoices', { params }).then((r) => r.data);
export const createInvoice = (data) => api.post('/staff/invoices', data).then((r) => r.data);
export const updateInvoiceStatus = (id, status) =>
  api.put(`/staff/invoices/${id}/status`, { status }).then((r) => r.data);

// ---------- Lab & Radiology Reports ----------
export const getLabReports = (patientId) =>
  api.get('/staff/lab-reports', { params: patientId ? { patient_id: patientId } : {} }).then((r) => r.data);
export const createLabReport = (data) => api.post('/staff/lab-reports', data).then((r) => r.data);
export const updateLabReport = (id, data) =>
  api.put(`/staff/lab-reports/${id}`, data).then((r) => r.data);

export const getRadiologyReports = (patientId) =>
  api.get('/staff/radiology-reports', { params: patientId ? { patient_id: patientId } : {} }).then((r) => r.data);
export const createRadiologyReport = (data) =>
  api.post('/staff/radiology-reports', data).then((r) => r.data);
export const updateRadiologyReport = (id, data) =>
  api.put(`/staff/radiology-reports/${id}`, data).then((r) => r.data);

// ---------- Admissions & Discharge ----------
export const getAdmissions = (status) =>
  api.get('/staff/admissions', { params: status ? { status } : {} }).then((r) => r.data);
export const createAdmission = (data) => api.post('/staff/admissions', data).then((r) => r.data);
export const dischargeAdmission = (admissionId, data) =>
  api.post(`/staff/admissions/${admissionId}/discharge`, data).then((r) => r.data);

// ---------- Notifications ----------
export const getNotifications = () => api.get('/staff/notifications').then((r) => r.data);
export const markNotificationRead = (id) =>
  api.put(`/staff/notifications/${id}/read`).then((r) => r.data);

// ---------- Patient Communication ----------
export const sendCommunication = (data) => api.post('/staff/communications', data).then((r) => r.data);

// ---------- Profile ----------
export const getProfile = () => api.get('/staff/profile').then((r) => r.data);
export const updateProfile = (data) => api.put('/staff/profile', data).then((r) => r.data);