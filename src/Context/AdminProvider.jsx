import { useCallback, useEffect, useMemo, useState } from 'react';
import apiCall from '../API/AdminAPI';
import { AdminContext } from './AdminContext';

// Turns the API response into the names the dashboard uses.
const normalize = (d) => ({
  id: d._id,
  name: d.name,
  email: d.email,
  mobile: d.mobile,
  username: d.username,
  transportType: d.adminTransportType, // 'bus', 'train' or 'flight'
  organizationName: d.OrganizationName,
});

export function AdminProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(Boolean(sessionStorage.getItem('admin-token')));
  const [error, setError] = useState('');

  // Loads the logged-in admin. Call it again right after login.
  const refreshAdmin = useCallback(async () => {
    const token = sessionStorage.getItem('admin-token');
    if (!token) {
      setAdmin(null);
      setLoading(false);
      return null;
    }
    setLoading(true);
    setError('');
    const response = await apiCall({ endpoint: 'admin/fetch-admin-info', method: 'GET', token });
    if (response.success && response.data) {
      const info = normalize(response.data);
      setAdmin(info);
      setLoading(false);
      return info;
    }
    setAdmin(null);
    setError(response.message || 'Could not load admin info');
    setLoading(false);
    return null;
  }, []);

  // Call this on logout.
  const clearAdmin = useCallback(() => {
    sessionStorage.removeItem('admin-token');
    sessionStorage.removeItem('role');
    setAdmin(null);
    setError('');
  }, []);

  useEffect(() => {
    refreshAdmin();
  }, [refreshAdmin]);

  const value = useMemo(
    () => ({ admin, setAdmin, loading, error, refreshAdmin, clearAdmin, isLoggedIn: Boolean(admin) }),
    [admin, loading, error, refreshAdmin, clearAdmin]
  );

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}
