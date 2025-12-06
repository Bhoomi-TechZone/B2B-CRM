import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Authentication/Login';
import DashboardLayout from './components/DashboardLayout';
import DashboardHome from './pages/DashboardHome';
import LeadsList from './pages/LeadsList';
import LeadDetails from './pages/LeadDetails';
import LeadAssign from './pages/LeadAssign';
import Attendance from './pages/Attendance';
import FollowUps from './pages/FollowUps';
import Activities from './pages/Activities';
import Notes from './pages/Notes';
import Employees from './pages/Employees';
import Roles from './components/Roles&Permission/Roles';
import RolePermissions from './components/Roles&Permission/RolePermissions';

// Protected Route Component  
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('access_token'); // Changed from 'token' to 'access_token'
  return token ? children : <Navigate to="/" />;
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardHome />} />
          <Route path="leads" element={<LeadsList />} />
          <Route path="leads/:id" element={<LeadDetails />} />
          <Route path="lead-assign" element={<LeadAssign />} />
          <Route path="attendance" element={<Attendance />} />
          <Route path="employees" element={<Employees />} />
          <Route path="roles" element={<Roles />} />
          <Route path="role-permissions" element={<RolePermissions />} />
          <Route path="followups" element={<FollowUps />} />
          <Route path="activities" element={<Activities />} />
          <Route path="notes" element={<Notes />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
