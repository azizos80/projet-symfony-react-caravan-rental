import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Header from './components/common/Header';
import Footer from './components/common/Footer';
import Home from './pages/Home';
import Search from './pages/Search';
import CaravanDetail from './pages/CaravanDetail';
import Login from './pages/Login';
import Register from './pages/Register';
import MyBookings from './pages/MyBookings';
import AdminDashboard from './pages/admin/AdminDashboard';
import './index.css';

// Protected Route wrapper
function ProtectedRoute({ children, requireAdmin, requireProprietaire }) {
  const { isAuthenticated, loading, isAdmin, isProprietaire } = useAuth();
  
  if (loading) return <div className="loading-screen">Chargement...</div>;
  if (!isAuthenticated) return <Navigate to="/login" />;
  if (requireAdmin && !isAdmin) return <Navigate to="/" />;
  // If a route requires either admin OR proprietaire (like the dashboard)
  if (requireProprietaire && !isAdmin && !isProprietaire) return <Navigate to="/" />;
  
  return children;
}

function AppContent() {
  return (
    <div className="app-container">
      <Header />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<Search />} />
          <Route path="/caravan/:id" element={<CaravanDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          <Route 
            path="/my-bookings" 
            element={
              <ProtectedRoute>
                <MyBookings />
              </ProtectedRoute>
            } 
          />
          
          {/* Admin / Proprietaire Dashboard */}
          <Route 
            path="/admin/*" 
            element={
              <ProtectedRoute requireProprietaire={true}>
                <AdminDashboard />
              </ProtectedRoute>
            } 
          />
        </Routes>
      </main>
      <Footer />
      <Toaster 
        position="top-center"
        toastOptions={{
          style: {
            background: 'rgba(28, 25, 23, 0.95)',
            color: '#fff',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(212, 165, 116, 0.3)',
          },
          success: { iconTheme: { primary: '#D4A574', secondary: '#1C1917' } }
        }} 
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}
