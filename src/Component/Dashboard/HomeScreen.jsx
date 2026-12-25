import TransportDashboard from './TransportDashboard';
import bus from './bus/config';
import train from './train/config';
import flight from './flight/config';
import { Navigate } from 'react-router-dom';

const configs = { bus, train, flight };

// role must be 'bus', 'train' or 'flight'
export default function HomeScreen({ role = sessionStorage.getItem('role'), onLogout }) {
  const token = sessionStorage.getItem('admin-token');

  if (!token) return <Navigate to="/admin/login" replace />;
  if (!configs[role]) return <p role="alert">No dashboard for this account. Please log in again.</p>;

  return <TransportDashboard key={role} type={role} config={configs[role]} onLogout={onLogout} />;
}