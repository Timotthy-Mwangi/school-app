import { BrowserRouter as Router, Route, Routes, Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Login from './Pages/Login';
import Register from './Pages/Register';
import StudentDetails from './Pages/StudentDetails';
import FeeDetails from './Pages/FeeDetails';
import LibraryHistory from './Pages/LibraryHistory';
import AccountManagement from './Pages/AccountManagement';
import AttendancePage from './Pages/AttendancePage';
import GradesPage from './Pages/GradesPage';
import NoticesPage from './Pages/NoticesPage';
import ReportsPage from './Pages/ReportsPage';
import TimetablePage from './Pages/TimetablePage';
import StreamsPage from './Pages/StreamsPage';
// New pages
import InventoryPage from './Pages/InventoryPage';
import ExpensesPage from './Pages/ExpensesPage';
import EventsPage from './Pages/EventsPage';
// Dashboard components
import StaffDashoard from './Pages/Dashboard/StaffDashoard';
import LibrarianDashboard from './Pages/Dashboard/LibrarianDashboard';
import AdminDashboard from './Pages/Dashboard/AdminDashboard';
import Navbar from './components/Navbar';

const PrivateRoute = ({ children, rolesAllowed }) => {
  const user = useSelector(state => state.userAuth.userInfo);
  const location = useLocation();

  // If no user, redirect to login
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // If user exists but role is invalid or not allowed, render access denied
  if (!user.role || !rolesAllowed.includes(user.role)) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <h2>Access Denied</h2>
        <p>You don't have permission to access this page.</p>
      </div>
    );
  }

  return children;
};

// Helper to get redirect path based on user role (matching backend roles)
const getDashboardRedirect = (role) => {
  if (role === 'Admin' || role === 'Director/Principle') return '/admin-dashboard';
  if (role === 'Accountant' || role === 'Teacher' || role === 'Secretary') return '/staff-dashboard';
  if (role === 'Librarian') return '/librarian-dashboard';
  return null;
};

// Helper to check if role is valid
const isValidRole = (role) => {
  const validRoles = ['Admin', 'Director/Principle', 'Accountant', 'Teacher', 'Secretary', 'Librarian'];
  return validRoles.includes(role);
};

// Layout for dashboard pages - wraps with Navbar that has sidebar, header, cards
const DashboardLayout = ({ baseRoute, children }) => {
  return (
    <Navbar baseRoute={baseRoute}>
      {children}
    </Navbar>
  );
};

// Layout for regular pages - minimal header only (no sidebar, no cards)
const PageLayout = ({ children }) => {
  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
      {/* Simple top header for pages */}
      <header style={{
        position: 'sticky',
        top: 0,
        zIndex: 35,
        backgroundColor: 'white',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        padding: '1rem 2rem',
        maxWidth: '1920px',
        margin: '0 auto'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <a href="/" style={{ color: '#2563eb', textDecoration: 'none', fontWeight: 600 }}>← Back to Dashboard</a>
          </div>
        </div>
      </header>
      <main style={{ padding: '2rem', maxWidth: '1920px', margin: '0 auto' }}>
        {children}
      </main>
    </div>
  );
};

const App = () => {
  const user = useSelector(state => state.userAuth.userInfo);
  const redirectPath = user && isValidRole(user.role) ? getDashboardRedirect(user.role) : null;

  return (
    <Router>
      {user ? (
        <Routes>
          {/* Public Route - Login */}
          <Route
            path='/login'
            element={redirectPath ? <Navigate to={redirectPath} replace /> : <Login />}
          />

          {/* Public Route - Register */}
          <Route
            path='/register'
            element={redirectPath ? <Navigate to={redirectPath} replace /> : <Register />}
          />

          {/* Dashboard Routes - with full navbar layout */}
          <Route path="/staff-dashboard" element={
            <PrivateRoute rolesAllowed={['Admin', 'Director/Principle', 'Accountant', 'Teacher', 'Secretary']}>
              <DashboardLayout baseRoute="/staff-dashboard" />
            </PrivateRoute>
          } />
          <Route path="/librarian-dashboard" element={
            <PrivateRoute rolesAllowed={['Admin', 'Director/Principle', 'Librarian', 'Accountant', 'Teacher', 'Secretary']}>
              <DashboardLayout baseRoute="/librarian-dashboard" />
            </PrivateRoute>
          } />
          <Route path="/admin-dashboard" element={
            <PrivateRoute rolesAllowed={['Admin', 'Director/Principle']}>
              <DashboardLayout baseRoute="/admin-dashboard" />
            </PrivateRoute>
          } />

          {/* Page Routes - with minimal page layout */}
          <Route path="/students" element={
            <PrivateRoute rolesAllowed={['Admin', 'Director/Principle', 'Accountant', 'Teacher', 'Secretary']}>
              <PageLayout>
                <StudentDetails />
              </PageLayout>
            </PrivateRoute>
          } />
          <Route path="/fees" element={
            <PrivateRoute rolesAllowed={['Admin', 'Director/Principle', 'Accountant']}>
              <PageLayout>
                <FeeDetails />
              </PageLayout>
            </PrivateRoute>
          } />
          <Route path="/library" element={
            <PrivateRoute rolesAllowed={['Admin', 'Director/Principle', 'Librarian', 'Accountant', 'Teacher', 'Secretary']}>
              <PageLayout>
                <LibraryHistory />
              </PageLayout>
            </PrivateRoute>
          } />
          <Route path="/accounts" element={
            <PrivateRoute rolesAllowed={['Admin', 'Director/Principle']}>
              <PageLayout>
                <AccountManagement />
              </PageLayout>
            </PrivateRoute>
          } />
          <Route path="/streams" element={
            <PrivateRoute rolesAllowed={['Admin', 'Director/Principle']}>
              <PageLayout>
                <StreamsPage />
              </PageLayout>
            </PrivateRoute>
          } />
          <Route path="/attendance" element={
            <PrivateRoute rolesAllowed={['Admin', 'Director/Principle', 'Accountant', 'Teacher', 'Secretary']}>
              <PageLayout>
                <AttendancePage />
              </PageLayout>
            </PrivateRoute>
          } />
          <Route path="/grades" element={
            <PrivateRoute rolesAllowed={['Admin', 'Director/Principle', 'Accountant', 'Teacher', 'Secretary']}>
              <PageLayout>
                <GradesPage />
              </PageLayout>
            </PrivateRoute>
          } />
          <Route path="/notices" element={
            <PrivateRoute rolesAllowed={['Admin', 'Director/Principle', 'Accountant', 'Teacher', 'Secretary', 'Librarian']}>
              <PageLayout>
                <NoticesPage />
              </PageLayout>
            </PrivateRoute>
          } />
          <Route path="/reports" element={
            <PrivateRoute rolesAllowed={['Admin', 'Director/Principle', 'Accountant', 'Teacher', 'Secretary']}>
              <PageLayout>
                <ReportsPage />
              </PageLayout>
            </PrivateRoute>
          } />
          <Route path="/timetable" element={
            <PrivateRoute rolesAllowed={['Admin', 'Director/Principle', 'Accountant', 'Teacher', 'Secretary']}>
              <PageLayout>
                <TimetablePage />
              </PageLayout>
            </PrivateRoute>
          } />
          {/* New routes */}
          <Route path="/inventory" element={
            <PrivateRoute rolesAllowed={['Admin', 'Director/Principle', 'Accountant', 'Secretary']}>
              <PageLayout>
                <InventoryPage />
              </PageLayout>
            </PrivateRoute>
          } />
          <Route path="/expenses" element={
            <PrivateRoute rolesAllowed={['Admin', 'Director/Principle', 'Accountant', 'Secretary']}>
              <PageLayout>
                <ExpensesPage />
              </PageLayout>
            </PrivateRoute>
          } />
          <Route path="/events" element={
            <PrivateRoute rolesAllowed={['Admin', 'Director/Principle', 'Secretary']}>
              <PageLayout>
                <EventsPage />
              </PageLayout>
            </PrivateRoute>
          } />

          {/* Fallback Route */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      ) : (
        // No user yet - show login/register without navbar
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      )}
    </Router>
  );
};

export default App;