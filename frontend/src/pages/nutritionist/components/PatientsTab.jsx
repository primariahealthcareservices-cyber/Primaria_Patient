import { useEffect, useState } from 'react';
import { getPatients, getDietPlans, createDietPlan, deleteDietPlan } from '../../../services/nutritionistService';

const PatientsTab = () => {
  const [patients, setPatients] = useState([]);
  const [selected, setSelected] = useState(null);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ disease: '', time_slot: '', food_item: '', quantity: '', comments: '' });

  useEffect(() => {
    getPatients().then(setPatients).finally(() => setLoading(false));
  }, []);

  const selectPatient = async (patient) => {
    setSelected(patient);
    const data = await getDietPlans(patient.id);
    setPlans(data);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!selected) return;
    await createDietPlan(selected.id, form);
    setForm({ disease: '', time_slot: '', food_item: '', quantity: '', comments: '' });
    const data = await getDietPlans(selected.id);
    setPlans(data);
  };

  const remove = async (planId) => {
    await deleteDietPlan(planId);
    const data = await getDietPlans(selected.id);
    setPlans(data);
  };

  if (loading) return <p className="state-text">Loading patients...</p>;

  return (
    <div style={{ display: 'flex', gap: '1.25rem' }}>
      <div className="card" style={{ flex: '0 0 260px' }}>
        <div className="card-header"><h2>Patients</h2></div>
        <div className="stacked-list">
          {patients.map((p) => (
            <div
              key={p.id}
              className={`list-item ${selected?.id === p.id ? 'unread' : ''}`}
              style={{ cursor: 'pointer' }}
              onClick={() => selectPatient(p)}
            >
              <strong>{p.name}</strong>
              <p className="muted">{p.email}</p>
            </div>
          ))}
        </div>
      </div>

      <div style={{ flex: 1 }}>
        {!selected ? (
          <p className="state-text">Select a patient to manage their diet plan.</p>
        ) : (
          <>
            <div className="card">
              <div className="card-header"><h2>New Diet Entry — {selected.name}</h2></div>
              <form onSubmit={submit}>
                <div className="form-grid">
                  <input placeholder="Disease / condition" value={form.disease}
                    onChange={(e) => setForm({ ...form, disease: e.target.value })} />
                  <input placeholder="Time slot (e.g. Breakfast)" value={form.time_slot}
                    onChange={(e) => setForm({ ...form, time_slot: e.target.value })} />
                  <input placeholder="Food item" value={form.food_item}
                    onChange={(e) => setForm({ ...form, food_item: e.target.value })} />
                  <input placeholder="Quantity" value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
                  <textarea placeholder="Comments" value={form.comments}
                    onChange={(e) => setForm({ ...form, comments: e.target.value })} />
                </div>
                <button className="btn" type="submit">Add Entry</button>
              </form>
            </div>

            <div className="card">
              <div className="card-header"><h2>Current Diet Plan</h2></div>
              {plans.length === 0 ? (
                <p className="state-text">No diet plan entries yet.</p>
              ) : (
                <table className="table">
                  <thead><tr><th>Time</th><th>Food</th><th>Quantity</th><th>Notes</th><th></th></tr></thead>
                  <tbody>
                    {plans.map((p) => (
                      <tr key={p.id}>
                        <td>{p.time_slot}</td>
                        <td>{p.food_item}</td>
                        <td>{p.quantity}</td>
                        <td>{p.comments || '—'}</td>
                        <td><button className="btn btn-outline btn-sm" onClick={() => remove(p.id)}>Remove</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default PatientsTab;