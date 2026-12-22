import TransportDashboard from './TransportDashboard';
import bus from './bus/config';
import train from './train/config';
import flight from './flight/config';

const configs = { bus, train, flight };

// role must be 'bus', 'train' or 'flight'
export default function HomeScreen({ role = sessionStorage.getItem('role'), onLogout }) {
  if (!configs[role]) return <p role="alert">No dashboard for this account. Please log in again.</p>;
  return <TransportDashboard key={role} type={role} config={configs[role]} onLogout={onLogout} />;
}
