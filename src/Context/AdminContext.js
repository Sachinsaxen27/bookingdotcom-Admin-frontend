import { createContext, useContext } from 'react';

export const AdminContext = createContext(null);

// Use this anywhere: const { admin } = useAdmin();
export function useAdmin() {
  const value = useContext(AdminContext);
  if (!value) throw new Error('useAdmin must be used inside <AdminProvider>');
  return value;
}
