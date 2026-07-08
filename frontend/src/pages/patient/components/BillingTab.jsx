import { useEffect, useState } from 'react';
import { getInvoices } from '../../../services/patientService';

const BillingTab = () => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getInvoices().then(setInvoices).finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="state-text">Loading billing information...</p>;

  const total = invoices.reduce((sum, i) => sum + (i.status === 'pending' ? i.amount : 0), 0);

  return (
    <div className="card">
      <div className="card-header">
        <h2>Billing & Insurance</h2>
        <span className="muted">Outstanding: ₹{total.toFixed(2)}</span>
      </div>
      {invoices.length === 0 ? (
        <p className="state-text">No invoices found.</p>
      ) : (
        <table className="table">
          <thead><tr><th>Description</th><th>Amount</th><th>Status</th><th>Date</th></tr></thead>
          <tbody>
            {invoices.map((i) => (
              <tr key={i.id}>
                <td>{i.description || 'Consultation'}</td>
                <td>₹{i.amount.toFixed(2)}</td>
                <td><span className={`badge badge-${i.status}`}>{i.status}</span></td>
                <td>{i.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default BillingTab;
