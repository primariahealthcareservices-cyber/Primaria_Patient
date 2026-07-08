    import api from '../api/axiosInstance';

    export const getOverview = () => api.get('/doctor/overview').then((r) => r.data);
    export const getAppointments = (status) =>
    api.get('/doctor/appointments', { params: status ? { status } : {} }).then((r) => r.data);
    export const setAppointmentStatus = (id, status) =>
    api.put(`/doctor/appointments/${id}/status`, { status }).then((r) => r.data);
    export const getPatientProfile = (patientId) =>
    api.get(`/doctor/patients/${patientId}`).then((r) => r.data);
    export const createConsultation = (data) => api.post('/doctor/consultations', data).then((r) => r.data);
    export const createPrescription = (data) => api.post('/doctor/prescriptions', data).then((r) => r.data);
    export const createLabRequest = (data) => api.post('/doctor/lab-requests', data).then((r) => r.data);
    export const createRadiologyRequest = (data) => api.post('/doctor/radiology-requests', data).then((r) => r.data);
    export const addVitals = (data) => api.post('/doctor/vitals', data).then((r) => r.data);
    export const getNotifications = () => api.get('/doctor/notifications').then((r) => r.data);