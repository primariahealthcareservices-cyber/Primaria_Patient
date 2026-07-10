// frontend/src/pages/nutritionist/components/PatientsTab.jsx
import { useEffect, useMemo, useState } from 'react';
import { getPatients, getDietPlans, createDietPlan, deleteDietPlan } from '../../../services/nutritionistService';
import './PatientsTab.css';

const FILTERS = [
  { key: 'all', label: 'All Patients' },
  { key: 'has_plan', label: 'Has Diet Plan' },
  { key: 'no_plan', label: 'Needs Plan' },
];

const PatientsTab = () => {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('name_asc');
  const [selected, setSelected] = useState(null);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    disease: '', time_slot: '', food_item: '', quantity: '', comments: ''
  });

  useEffect(() => {
    getPatients().then(setPatients).finally(() => setLoading(false));
  }, []);

  const visiblePatients = useMemo(() => {
    let list = patients.filter((p) =>
      p.phone?.includes(search) || p.name?.toLowerCase().includes(search.toLowerCase())
    );

    if (filter === 'has_plan') list = list.filter((p) => p.has_diet_plan === true);
    if (filter === 'no_plan') list = list.filter((p) => p.has_diet_plan === false);

    list = [...list].sort((a, b) => {
      if (sort === 'name_asc') return (a.name || '').localeCompare(b.name || '');
      if (sort === 'name_desc') return (b.name || '').localeCompare(a.name || '');
      return 0;
    });

    return list;
  }, [patients, search, filter, sort]);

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
    <div className="patients-tab">
      <div className="patients-tab-heading">
        <h2>Patients &amp; Diet Plans</h2>
        <p>Search your patient roster and build out personalized diet plans.</p>
      </div>

      <div className="toolbar">
        <div className="search-field">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="7" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            placeholder="Search by name or mobile number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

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

        <select className="filter-select" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="name_asc">Name: A → Z</option>
          <option value="name_desc">Name: Z → A</option>
        </select>
      </div>

      <p className="results-count">{visiblePatients.length} of {patients.length} patients</p>

      <div className="tab-content">
        <div className="patient-list-panel">
          <div className="patient-list">
            {visiblePatients.length === 0 ? (
              <p className="patient-list-empty">No patients match your search.</p>
            ) : (
              visiblePatients.map(p => (
                <div
                  key={p.id}
                  className={`list-item ${selected?.id === p.id ? 'selected' : ''}`}
                  onClick={() => selectPatient(p)}
                >
                  <strong>{p.name}</strong>
                  <p>{p.phone}</p>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="diet-section">
          {!selected ? (
            <div className="diet-section-empty">
              <div className="diet-section-empty-icon">🥗</div>
              <p>Select a patient from the list to manage their diet plan</p>
            </div>
          ) : (
            <>
              <div className="card">
                <div className="card-header"><h3>New Diet Entry — {selected.name}</h3></div>
                <form className="diet-form" onSubmit={submit}>
                  <div>
                    <label>Disease / Condition</label>
                    <input placeholder="e.g. Type 2 Diabetes" value={form.disease} onChange={e => setForm({...form, disease: e.target.value})} />
                  </div>
                  <div>
                    <label>Meal Time</label>
                    <input placeholder="Breakfast, Lunch..." value={form.time_slot} onChange={e => setForm({...form, time_slot: e.target.value})} />
                  </div>
                  <div>
                    <label>Food Item</label>
                    <input placeholder="e.g. Oatmeal" value={form.food_item} onChange={e => setForm({...form, food_item: e.target.value})} />
                  </div>
                  <div>
                    <label>Quantity</label>
                    <input placeholder="e.g. 1 bowl" value={form.quantity} onChange={e => setForm({...form, quantity: e.target.value})} />
                  </div>
                  <div className="field-full">
                    <label>Additional Comments</label>
                    <textarea placeholder="Notes for the patient..." value={form.comments} onChange={e => setForm({...form, comments: e.target.value})} />
                  </div>
                  <div className="diet-form-actions">
                    <button type="submit" className="btn btn-primary">Add to Plan</button>
                  </div>
                </form>
              </div>

              <div className="card">
                <div className="card-header">
                  <h3>Current Diet Plan</h3>
                  <span className="diet-plan-count">{plans.length} {plans.length === 1 ? 'entry' : 'entries'}</span>
                </div>
                {plans.length === 0 ? <p className="state-text">No entries yet.</p> : (
                  <table className="table">
                    <thead><tr><th>Time</th><th>Food</th><th>Qty</th><th>Notes</th><th></th></tr></thead>
                    <tbody>
                      {plans.map(p => (
                        <tr key={p.id}>
                          <td>{p.time_slot}</td>
                          <td>{p.food_item}</td>
                          <td>{p.quantity}</td>
                          <td className="muted">{p.comments}</td>
                          <td><button className="btn btn-danger-outline btn-sm" onClick={() => remove(p.id)}>Remove</button></td>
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