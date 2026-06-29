import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';

// Components & Layout
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';

// Public Page
import Login from './pages/Login';

// Employee Pages
import EmployeeDashboard from './pages/employee/EmployeeDashboard';
import MyTasks from './pages/employee/MyTasks';
import TaskDetails from './pages/employee/TaskDetails';
import Profile from './pages/employee/Profile';
import ProfileUpdate from './pages/employee/ProfileUpdate';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import EmployeeList from './pages/admin/EmployeeList';
import EmployeeCreate from './pages/admin/EmployeeCreate';
import EmployeeUpdate from './pages/admin/EmployeeUpdate';
import TaskList from './pages/admin/TaskList';
import TaskCreate from './pages/admin/TaskCreate';
import TaskUpdate from './pages/admin/TaskUpdate';

// Layout Route Wrapper
const MainLayoutWrapper = ({ allowedRoles }) => {
  return (
    <ProtectedRoute allowedRoles={allowedRoles}>
      <Layout>
        <Outlet />
      </Layout>
    </ProtectedRoute>
  );
};

// Catchall/Fallback route component
const FallbackRoute = () => {
  const token = localStorage.getItem('token');
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  // If we have a token, we let ProtectedRoute handle redirection to the appropriate role-based dashboard
  return <ProtectedRoute children={<div />} />;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Route */}
          <Route path="/login" element={<Login />} />

          {/* Employee Secured Workspace */}
          <Route element={<MainLayoutWrapper allowedRoles={['employee']} />}>
            <Route path="/employee/dashboard" element={<EmployeeDashboard />} />
            <Route path="/employee/tasks" element={<MyTasks />} />
            <Route path="/employee/tasks/:id" element={<TaskDetails />} />
            <Route path="/employee/profile" element={<Profile />} />
            <Route path="/employee/profile/update" element={<ProfileUpdate />} />
          </Route>

          {/* Admin Secured Workspace */}
          <Route element={<MainLayoutWrapper allowedRoles={['admin']} />}>
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/employees" element={<EmployeeList />} />
            <Route path="/admin/employees/create" element={<EmployeeCreate />} />
            <Route path="/admin/employees/update/:id" element={<EmployeeUpdate />} />
            <Route path="/admin/tasks" element={<TaskList />} />
            <Route path="/admin/tasks/create" element={<TaskCreate />} />
            <Route path="/admin/tasks/update/:id" element={<TaskUpdate />} />
          </Route>

          {/* Catch-all Fallbacks */}
          <Route path="/" element={<FallbackRoute />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
