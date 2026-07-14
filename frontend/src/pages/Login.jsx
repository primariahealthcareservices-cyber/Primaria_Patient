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

const TAGLINE_WORDS = ['Healthcare', 'Management', 'System'];
const SPLASH_DURATION = 3000; // ms

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);

  // Logo splash animation timing
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowForm(true);
    }, SPLASH_DURATION);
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
        {/* Logo Splash Section */}
        <div className={`logo-section ${showForm ? 'hidden' : ''}`}>
          <div className="logo-container">
            <span className="logo-ring ring1"></span>
            <span className="logo-ring ring2"></span>
            <span className="logo-ring ring3"></span>
            <div className="logo-glow"></div>
            <img
              src="/primaria.png"
              alt="Primaria Logo"
              className="primaria-logo"
            />
          </div>

          <p className="tagline">
            {TAGLINE_WORDS.map((word, i) => (
              <span
                key={word}
                className="tagline-word"
                style={{ animationDelay: `${1.5 + i * 0.18}s` }}
              >
                {word}
              </span>
            ))}
          </p>

          <div className="splash-progress">
            <span className="splash-progress-fill"></span>
          </div>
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