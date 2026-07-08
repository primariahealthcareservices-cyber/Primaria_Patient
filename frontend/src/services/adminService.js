import api from '../api/axiosInstance';

export const getOverview = () =>
  api.get('/admin/overview').then((res) => res.data);

export const getUsers = () =>
  api.get('/admin/users').then((res) => res.data);

export const createUser = (payload) =>
  api.post('/admin/users', payload).then((res) => res.data);

export const deleteUser = (userId) =>
  api.delete(`/admin/users/${userId}`).then((res) => res.data);

export const getAppointments = () =>
  api.get('/admin/appointments').then((res) => res.data);

export const getInvoices = () =>
  api.get('/admin/invoices').then((res) => res.data);

export const createInvoice = (payload) =>
  api.post('/admin/invoices', payload).then((res) => res.data);

export const updateInvoiceStatus = (invoiceId, status) =>
  api.put(`/admin/invoices/${invoiceId}/status`, { status }).then((res) => res.data);

export const getDoctors = () =>
  api.get('/admin/doctors').then((res) => res.data);

export const getPatients = () =>
  api.get('/admin/patients').then((res) => res.data);