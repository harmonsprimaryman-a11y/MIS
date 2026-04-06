import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function DashboardLayout() {
  const { user, logout } = useAuth();

  const navItems = [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/students', label: user?.role === 'Admin' ? 'Students & Promotion' : 'Students' },
    { to: '/attendance', label: 'Attendance' },
    { to: '/reports', label: 'Reports' }
  ];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <h1>Harmons School MIS</h1>
        <p className="muted">Advanced starter</p>
        <div className="user-card">
          <strong>{user?.fullName}</strong>
          <span>{user?.role}</span>
        </div>
        <nav>
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <button className="secondary-btn" onClick={logout}>Logout</button>
      </aside>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
