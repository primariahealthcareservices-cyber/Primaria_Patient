// frontend/src/pages/nutritionist/components/PatientsTab.jsx
import { useEffect, useState } from 'react';
import { getPatients, getDietPlans, createDietPlan, deleteDietPlan } from '../../../services/nutritionistService';

const PatientsTab = () => {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    disease: '', time_slot: '', food_item: '', quantity: '', comments: ''
  });

  useEffect(() => {
    getPatients().then(setPatients).finally(() => setLoading(false));
  }, []);

  const filteredPatients = patients.filter(p =>
    p.phone?.includes(search) || p.name?.toLowerCase().includes(search.toLowerCase())
  );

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

  if (loading) return <p>Loading patients...</p>;

  return (
    <div className="patients-tab">
      <div className="search-bar">
        <input
          type="text"
          placeholder="Search by name or mobile number..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="tab-content">
        <div className="patient-list">
          {filteredPatients.map(p => (
            <div
              key={p.id}
              className={`list-item ${selected?.id === p.id ? 'selected' : ''}`}
              onClick={() => selectPatient(p)}
            >
              <strong>{p.name}</strong>
              <p>{p.phone}</p>
            </div>
          ))}
        </div>

        <div className="diet-section">
          {!selected ? (
            <p>Select a patient to manage diet plan</p>
          ) : (
            <>
              <div className="card">
                <h3>New Diet Entry — {selected.name}</h3>
                <form onSubmit={submit}>
                  <input placeholder="Disease / Condition" value={form.disease} onChange={e => setForm({...form, disease: e.target.value})} />
                  <input placeholder="Meal Time (Breakfast, Lunch...)" value={form.time_slot} onChange={e => setForm({...form, time_slot: e.target.value})} />
                  <input placeholder="Food Item" value={form.food_item} onChange={e => setForm({...form, food_item: e.target.value})} />
                  <input placeholder="Quantity" value={form.quantity} onChange={e => setForm({...form, quantity: e.target.value})} />
                  <textarea placeholder="Additional Comments" value={form.comments} onChange={e => setForm({...form, comments: e.target.value})} />
                  <button type="submit">Add to Plan</button>
                </form>
              </div>

              <div className="card">
                <h3>Current Diet Plan</h3>
                {plans.length === 0 ? <p>No entries yet.</p> : (
                  <table>
                    <thead><tr><th>Time</th><th>Food</th><th>Qty</th><th>Notes</th><th></th></tr></thead>
                    <tbody>
                      {plans.map(p => (
                        <tr key={p.id}>
                          <td>{p.time_slot}</td>
                          <td>{p.food_item}</td>
                          <td>{p.quantity}</td>
                          <td>{p.comments}</td>
                          <td><button onClick={() => remove(p.id)}>Remove</button></td>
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
    </div>
  );
};

export default PatientsTab;