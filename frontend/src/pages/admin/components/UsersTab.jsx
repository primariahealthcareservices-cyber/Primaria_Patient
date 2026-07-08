import { useEffect, useState } from 'react';
import { getUsers, createUser, deleteUser } from '../../../services/adminService';

const ROLES = ['patient', 'doctor', 'nutritionist', 'admin'];

const UsersTab = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ email: '', password: '', role: 'patient', full_name: '', phone: '' });
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    getUsers().then(setUsers).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await createUser(form);
      setForm({ email: '', password: '', role: 'patient', full_name: '', phone: '' });
      load();
    } catch (err) {
      setError(err?.response?.data?.msg || 'Could not create user.');
    }
  };

  const remove = async (id) => {
    await deleteUser(id);
    load();
  };

  return (
    <div>
      <div className="card">
        <div className="card-header"><h2>Add User</h2></div>
        <form onSubmit={submit}>
          <div className="form-grid">
            <input placeholder="Full name" value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })} required />
            <input placeholder="Email" type="email" value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            <input placeholder="Password" type="password" value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })} required />
            <input placeholder="Phone" value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          {error && <p className="state-text">{error}</p>}
          <button className="btn" type="submit">Create User</button>
        </form>
      </div>

      <div className="card">
        <div className="card-header"><h2>All Users</h2></div>
        {loading ? (
          <p className="state-text">Loading users...</p>
        ) : (
          <table className="table">
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Phone</th><th></th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.full_name}</td>
                  <td>{u.email}</td>
                  <td className="capitalize">{u.role}</td>
                  <td>{u.phone || '—'}</td>
                  <td><button className="btn btn-outline btn-sm" onClick={() => remove(u.id)}>Remove</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default UsersTab;