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

const downloadBlob = async (url, fallbackFilename) => {
  try {
    const response = await api.get(url, { responseType: 'blob' });
    const disposition = response.headers['content-disposition'];
    let filename = fallbackFilename;
    if (disposition) {
      const match = disposition.match(/filename="?([^"]+)"?/);
      if (match) filename = match[1];
    }
    const blobUrl = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(blobUrl);
  } catch (err) {
    if (err?.response?.data instanceof Blob) {
      const text = await err.response.data.text();
      try {
        const parsed = JSON.parse(text);
        throw new Error(parsed.msg || 'Download failed');
      } catch {
        throw new Error('Download failed');
      }
    }
    throw err;
  }
};

export const downloadPrescriptionPdf = (id) =>
  downloadBlob(`/patient/prescriptions/${id}/pdf`, `prescription_${id}.pdf`);

export const downloadLabReport = (id) =>
  downloadBlob(`/patient/lab-reports/${id}/download`, `lab_report_${id}.pdf`);

export const downloadRadiologyReport = (id) =>
  downloadBlob(`/patient/radiology-reports/${id}/download`, `radiology_report_${id}.pdf`);