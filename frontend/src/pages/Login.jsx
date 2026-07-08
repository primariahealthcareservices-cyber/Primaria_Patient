// frontend/src/pages/Login.jsx
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { TextField, Button, Container, Typography, Box, Alert } from '@mui/material';

const ROLE_ROUTES = {
  patient: '/patient',
  doctor: '/doctor',
  staff: '/staff',
  nutritionist: '/nutritionist',
  admin: '/admin',
  superadmin: '/superadmin',
};

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loadingBtn, setLoadingBtn] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoadingBtn(true);

    try {
      const userData = await login(email, password);
      navigate(ROLE_ROUTES[userData.role] || '/unauthorized');
    } catch (err) {
      setError('Invalid credentials. Try patient@test.com / password123');
    } finally {
      setLoadingBtn(false);
    }
  };

  return (
    <Container maxWidth="xs">
      <Box sx={{ mt: 8, textAlign: 'center' }}>
        <Typography variant="h4" gutterBottom>Primaria Hospital</Typography>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <form onSubmit={handleSubmit}>
          <TextField
            fullWidth margin="normal" label="Email" type="email"
            value={email} onChange={(e) => setEmail(e.target.value)}
          />
          <TextField
            fullWidth margin="normal" label="Password" type="password"
            value={password} onChange={(e) => setPassword(e.target.value)}
          />
          <Button
            type="submit"
            fullWidth
            variant="contained"
            size="large"
            disabled={loadingBtn}
            sx={{ mt: 3 }}
          >
            {loadingBtn ? 'Logging in...' : 'Login'}
          </Button>
        </form>
      </Box>
    </Container>
  );
};

export default Login;