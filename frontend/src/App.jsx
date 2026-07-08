  // frontend/src/App.jsx
  import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
  import { AuthProvider } from "./context/AuthContext";
  import ProtectedRoute from "./components/ProtectedRoute";
  import Login from "./pages/Login";

  import PatientDashboard from "./pages/patient/PatientDashboard";
  import DoctorDashboard from "./pages/doctor/DoctorDashboard";
  import StaffDashboard from "./pages/staff/StaffDashboard";
  import NutritionistDashboard from "./pages/nutritionist/NutritionistDashboard";
  import AdminDashboard from "./pages/admin/AdminDashboard";
  import SuperAdminDashboard from "./pages/superadmin/SuperAdminDashboard";

  function Unauthorized() {
    return <h2 style={{ textAlign: 'center', marginTop: '4rem' }}>Unauthorized</h2>;
  }

  function App() {
    return (
      <Router>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<Login />} />
            <Route path="/unauthorized" element={<Unauthorized />} />

            <Route path="/patient" element={
              <ProtectedRoute allowedRoles={['patient']}><PatientDashboard /></ProtectedRoute>
            } />
            <Route path="/doctor" element={
              <ProtectedRoute allowedRoles={['doctor']}><DoctorDashboard /></ProtectedRoute>
            } />
            <Route path="/staff" element={
              <ProtectedRoute allowedRoles={['staff']}><StaffDashboard /></ProtectedRoute>
            } />
            <Route path="/nutritionist" element={
              <ProtectedRoute allowedRoles={['nutritionist']}><NutritionistDashboard /></ProtectedRoute>
            } />
            <Route path="/admin" element={
              <ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>
            } />
            <Route path="/superadmin" element={
              <ProtectedRoute allowedRoles={['superadmin']}><SuperAdminDashboard /></ProtectedRoute>
            } />

            <Route path="*" element={<Login />} />
          </Routes>
        </AuthProvider>
      </Router>
    );
  }

  export default App;