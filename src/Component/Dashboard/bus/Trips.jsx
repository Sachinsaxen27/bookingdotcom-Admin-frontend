import { useEffect } from 'react';
import { toast } from 'react-toastify';
import { glass } from '../ui';

export default function Page() {
  useEffect(() => {
    // toastId stops the same message from showing twice (React StrictMode runs effects twice in development)
    toast.info('Trips is not available right now.', { toastId: 'trips-unavailable' });
  }, []);

  return (
    <section className={`${glass} px-6 py-14 text-center`}>
      <h2 className="text-lg font-semibold">Trips is not available yet</h2>
      <p className="mx-auto mt-1 max-w-md text-sm text-slate-300">
        Trip scheduling is still being built. You can continue managing buses, routes and crew in the meantime.
      </p>
    </section>
  );
}