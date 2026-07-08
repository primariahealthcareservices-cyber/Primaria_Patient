import { useAuth } from '../../context/AuthContext';
import { Container, Typography, Button } from '@mui/material';

const NutritionistDashboard = () => {
  const { user, logout } = useAuth();
  return (
    <Container>
      <Typography variant="h4">Nutritionist Dashboard</Typography>
      <Button onClick={logout}>Logout</Button>
      {/* Appointments, Patients, etc. */}
    </Container>
  );
};

export default NutritionistDashboard;