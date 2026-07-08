import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Login.css';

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
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);

  // Logo animation timing (3 seconds)
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowForm(true);
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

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
    <div className="login-container">
      {/* Background subtle elements */}
      <div className="bg-shapes">
        <div className="shape shape1"></div>
        <div className="shape shape2"></div>
        <div className="shape shape3"></div>
      </div>

      <div className="login-wrapper">
        {/* Logo Animation Section */}
        <div className={`logo-section ${showForm ? 'hidden' : ''}`}>
          <div className="logo-container">
            <img 
              src="/primaria.png" 
              alt="Primaria Logo" 
              className="primaria-logo"
            />
            <div className="logo-glow"></div>
          </div>
          <p className="tagline">Healthcare Management System</p>
        </div>

        {/* Login Form */}
        <div className={`login-card ${showForm ? 'visible' : ''}`}>
          <div className="login-header">
            <img 
              src="/Primaria_LOGO.png" 
              alt="Primaria" 
              className="small-logo"
            />
            <h1>Welcome Back</h1>
            <p>Sign in to continue to Primaria</p>
          </div>

          <form onSubmit={handleSubmit} className="login-form">
            <div className="input-group">
              <label>Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
              />
            </div>

            <div className="input-group">
              <label>Password</label>
              <div className="password-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  className="toggle-password"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            {error && <div className="error-message">{error}</div>}

            <button
              type="submit"
              disabled={submitting}
              className="login-button"
            >
              {submitting ? 'Signing In...' : 'Sign In'}
            </button>

            <div className="form-footer">
              <a href="/forgot-password" className="forgot-link">
                Forgot Password?
              </a>
            </div>
          </form>

          <div className="login-footer">
            <p>© 2026 Primaria Healthcare. All rights reserved.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;