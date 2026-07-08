import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ROLE_HOME = {
  patient: '/patient',
  doctor: '/doctor',
  staff: '/staff',
  nutritionist: '/nutritionist',
  admin: '/admin',
  superadmin: '/superadmin',
};

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const userData = await login(email, password);
      navigate(ROLE_HOME[userData.role] || '/unauthorized', { replace: true });
    } catch (err) {
      setError(err?.response?.data?.msg || 'Login failed. Check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: '#f6f7fb',
    }}>
      <form
        onSubmit={handleSubmit}
        style={{
          background: '#fff', padding: '2rem', borderRadius: '12px',
          boxShadow: '0 1px 4px rgba(0,0,0,0.08)', width: '320px',
        }}
      >
        <h2 style={{ marginTop: 0, marginBottom: '1.25rem' }}>Primaria Login</h2>

        <div style={{ marginBottom: '0.9rem' }}>
          <label style={{ display: 'block', marginBottom: '0.3rem', fontSize: '0.85rem' }}>Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{ width: '100%', padding: '0.55rem 0.6rem', border: '1px solid #d1d5db', borderRadius: '6px' }}
          />
        </div>

        <div style={{ marginBottom: '1.1rem' }}>
          <label style={{ display: 'block', marginBottom: '0.3rem', fontSize: '0.85rem' }}>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{ width: '100%', padding: '0.55rem 0.6rem', border: '1px solid #d1d5db', borderRadius: '6px' }}
          />
        </div>

        {error && <p style={{ color: '#b91c1c', fontSize: '0.85rem', marginBottom: '0.9rem' }}>{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          style={{
            width: '100%', padding: '0.6rem', border: 'none', borderRadius: '6px',
            background: '#4f46e5', color: '#fff', fontWeight: 600, cursor: 'pointer',
          }}
        >
          {submitting ? 'Logging in...' : 'Log In'}
        </button>
      </form>
    </div>
  );
};

export default Login;