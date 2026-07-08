import { useEffect, useState } from 'react';
import { getInvoices, createInvoice, updateInvoiceStatus, getPatients } from '../../../services/adminService';

const InvoicesTab = () => {
  const [invoices, setInvoices] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ patient_id: '', description: '', amount: '' });

  const load = () => {
    setLoading(true);
    Promise.all([getInvoices(), getPatients()])
      .then(([inv, pts]) => { setInvoices(inv); setPatients(pts); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    await createInvoice({ ...form, patient_id: Number(form.patient_id), amount: Number(form.amount) });
    setForm({ patient_id: '', description: '', amount: '' });
    load();
  };

  const markPaid = async (id) => {
    await updateInvoiceStatus(id, 'paid');
    load();
  };

  return (
    <div>
      <div className="card">
        <div className="card-header"><h2>New Invoice</h2></div>
        <form onSubmit={submit}>
          <div className="form-grid">
            <select value={form.patient_id} onChange={(e) => setForm({ ...form, patient_id: e.target.value })} required>
              <option value="">Select patient</option>
              {patients.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <input placeholder="Description" value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })} />
            <input placeholder="Amount" type="number" value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
          </div>
          <button className="btn" type="submit">Create Invoice</button>
        </form>
      </div>

      <div className="card">
        <div className="card-header"><h2>Invoices</h2></div>
        {loading ? (
          <p className="state-text">Loading invoices...</p>
        ) : invoices.length === 0 ? (
          <p className="state-text">No invoices found.</p>
        ) : (
          <table className="table">
            <thead><tr><th>Description</th><th>Amount</th><th>Status</th><th>Date</th><th></th></tr></thead>
            <tbody>
              {invoices.map((i) => (
                <tr key={i.id}>
                  <td>{i.description || 'Consultation'}</td>
                  <td>₹{i.amount.toFixed(2)}</td>
                  <td><span className={`badge badge-${i.status}`}>{i.status}</span></td>
                  <td>{i.date}</td>
                  <td>
                    {i.status === 'pending' && (
                      <button className="btn btn-sm" onClick={() => markPaid(i.id)}>Mark Paid</button>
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

export default InvoicesTab;