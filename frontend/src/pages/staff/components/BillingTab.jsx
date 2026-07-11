// frontend/src/pages/staff/components/BillingTab.jsx
import { useEffect, useMemo, useState } from 'react';
import { getPatients, getInvoices, createInvoice, updateInvoiceStatus } from '../../../services/staffService';
import './BillingTab.css';

const fmtCurrency = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'paid', label: 'Paid' },
];

const emptyForm = { patient_id: '', description: '', amount: '' };

const BillingTab = () => {
  const [patients, setPatients] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const loadInvoices = () => {
    setLoading(true);
    getInvoices().then(setInvoices).finally(() => setLoading(false));
  };

  useEffect(() => {
    getPatients().then(setPatients);
    loadInvoices();
  }, []);

  const visibleInvoices = useMemo(() => {
    if (filter === 'all') return invoices;
    return invoices.filter((i) => i.status === filter);
  }, [invoices, filter]);

  const totals = useMemo(() => {
    const pending = invoices.filter((i) => i.status === 'pending').reduce((s, i) => s + Number(i.amount), 0);
    const paid = invoices.filter((i) => i.status === 'paid').reduce((s, i) => s + Number(i.amount), 0);
    return { pending, paid };
  }, [invoices]);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.patient_id || !form.description || !form.amount) return;
    setSaving(true);
    try {
      await createInvoice({
        patient_id: Number(form.patient_id),
        description: form.description,
        amount: Number(form.amount),
      });
      setForm(emptyForm);
      setShowForm(false);
      loadInvoices();
    } finally {
      setSaving(false);
    }
  };

  const markPaid = async (id) => {
    await updateInvoiceStatus(id, 'paid');
    loadInvoices();
  };

  return (
    <div className="billing-tab">
      <div className="billing-tab-heading">
        <h2>Billing &amp; Invoices</h2>
        <p>Generate invoices and track payment status.</p>
      </div>

      <div className="billing-summary">
        <div className="billing-summary-item">
          <span className="billing-summary-label">Total Invoices</span>
          <span className="billing-summary-value">{invoices.length}</span>
        </div>
        <div className="billing-summary-item">
          <span className="billing-summary-label">Pending Amount</span>
          <span className="billing-summary-value">{fmtCurrency(totals.pending)}</span>
        </div>
        <div className="billing-summary-item">
          <span className="billing-summary-label">Collected Amount</span>
          <span className="billing-summary-value">{fmtCurrency(totals.paid)}</span>
        </div>
      </div>

      <div className="toolbar">
        <div className="filter-chips">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              className={`filter-chip ${filter === f.key ? 'active' : ''}`}
              onClick={() => setFilter(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm((v) => !v)}>
          {showForm ? 'Close' : '+ Generate Invoice'}
        </button>
      </div>

      {showForm && (
        <div className="card">
          <div className="card-header"><h3>New Invoice</h3></div>
          <form onSubmit={submit}>
            <div className="field-grid">
              <div>
                <label>Patient</label>
                <select value={form.patient_id} onChange={(e) => setForm({ ...form, patient_id: e.target.value })}>
                  <option value="">Select patient</option>
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>{p.name} · {p.phone}</option>
                  ))}
                </select>
              </div>
              <div>
                <label>Amount (₹)</label>
                <input type="number" min="0" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
              </div>
              <div className="field-full">
                <label>Description</label>
                <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="e.g. Consultation Fee, Lab Charges..." />
              </div>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Creating...' : 'Create Invoice'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="card">
        <div className="card-header"><h3>Invoices</h3></div>
        {loading ? (
          <p className="state-text">Loading invoices...</p>
        ) : visibleInvoices.length === 0 ? (
          <p className="state-text">No invoices found.</p>
        ) : (
          <table className="table">
            <thead><tr><th>Patient</th><th>Description</th><th>Amount</th><th>Date</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {visibleInvoices.map((i) => (
                <tr key={i.id}>
                  <td>{i.patient_name}</td>
                  <td className="muted">{i.description}</td>
                  <td className="table-numeric">{fmtCurrency(i.amount)}</td>
                  <td className="table-numeric">{i.date}</td>
                  <td><span className={`badge ${i.status === 'paid' ? 'badge-completed' : 'badge-pending'}`}>{i.status}</span></td>
                  <td>
                    {i.status === 'pending' && (
                      <button className="btn btn-sm btn-success" onClick={() => markPaid(i.id)}>Mark Paid</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default BillingTab;