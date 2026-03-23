import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import useAuthStore from './store/useAuthStore';

// Auth pages
import UserLogin  from './pages/UserLogin';
import AdminLogin from './pages/AdminLogin';

// Role dashboards
import UserDashboard  from './pages/UserDashboard';
import AdminDashboard from './pages/AdminDashboard';

// Admin-only pages (existing)
import DashboardConfig     from './pages/DashboardConfig';
import UserDashboardConfig from './pages/UserDashboardConfig';
import NotFound            from './pages/NotFound';

// Guards
import ProtectedRoute from './components/ProtectedRoute';

function RootRedirect() {
  const { user } = useAuthStore();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'admin' ? '/admin/dashboard' : '/user/dashboard'} replace />;
}

export default function App() {
  const { verifyToken } = useAuthStore();

  useEffect(() => { verifyToken(); }, []);

  return (
    <BrowserRouter>
      <Routes>
        {/* Root → redirect based on role */}
        <Route path="/" element={<RootRedirect />} />

        {/* Auth */}
        <Route path="/login"       element={<UserLogin />} />
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* User routes */}
        <Route path="/user/dashboard" element={
          <ProtectedRoute role="user"><UserDashboard /></ProtectedRoute>
        } />
        <Route path="/user/configure" element={
          <ProtectedRoute role="user"><UserDashboardConfig /></ProtectedRoute>
        } />

        {/* Admin routes */}
        <Route path="/admin/dashboard" element={
          <ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>
        } />
        <Route path="/admin/configure" element={
          <ProtectedRoute role="admin"><DashboardConfig /></ProtectedRoute>
        } />
        <Route path="/orders" element={
          <ProtectedRoute role="admin"><Navigate to="/admin/dashboard" replace /></ProtectedRoute>
        } />

        {/* Fallback */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
