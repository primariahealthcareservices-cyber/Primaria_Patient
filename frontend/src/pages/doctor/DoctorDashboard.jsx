import { useAuth } from '../../context/AuthContext';
import { Container, Typography, Button } from '@mui/material';

const DoctorDashboard = () => {
  const { user, logout } = useAuth();
  return (
    <Container>
      <Typography variant="h4">Doctor Dashboard</Typography>
      <h1>Welcome, {user.name}</h1>
      <Button onClick={logout}>Logout</Button>
      {/* Appointments, Patients, etc. */}
    </Container>
  );
};

export default DoctorDashboard;