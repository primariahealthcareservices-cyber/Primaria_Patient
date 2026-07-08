import { useEffect, useState } from 'react';
import { getDietPlans } from '../../../services/patientService';

const DietPlanTab = () => {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDietPlans().then(setPlans).finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="state-text">Loading diet plan...</p>;

  return (
    <div className="card">
      <div className="card-header"><h2>Diet Plan</h2></div>
      {plans.length === 0 ? (
        <p className="state-text">No diet plan assigned yet.</p>
      ) : (
        <table className="table">
          <thead><tr><th>Time</th><th>Food Item</th><th>Quantity</th><th>Notes</th></tr></thead>
          <tbody>
            {plans.map((p) => (
              <tr key={p.id}>
                <td>{p.time_slot}</td>
                <td>{p.food_item}</td>
                <td>{p.quantity}</td>
                <td>{p.comments || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default DietPlanTab;

