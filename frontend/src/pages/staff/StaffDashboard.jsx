import { useAuth } from '../../context/AuthContext';
import { Container, Typography, Button } from '@mui/material';

const StaffDashboard = () => {
  const { user, logout } = useAuth();
  return (
    <Container>
      <Typography variant="h4">Staff Dashboard</Typography>
      <Button onClick={logout}>Logout</Button>
      {/* Appointments, Patients, etc. */}
    </Container>
  );
};

export default StaffDashboard;