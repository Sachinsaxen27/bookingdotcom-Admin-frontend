import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import Tilt from 'react-parallax-tilt';
import { glass, btn, primary } from './ui';
import Vehicle3D from './Vehicle3D';
import PersonalInfo from './PersonalInfo';
import apiCall from '../../API/AdminAPI';
import useTransportData from './useTransportData';
import OfficeAddresses from './OfficeAddresses'
import dummyOffices from './dummyOffices';
// hero: [heading, page, status, text]. cards: [page, label, status]
const home = {
  bus: { hero: ['Today on the road', 'Trips', 'Scheduled', 'trips scheduled'], cards: [['Buses', 'Active buses', 'Active'], ['Routes', 'Active routes', 'Active'], ['Tickets', 'Confirmed tickets', 'Confirmed'], ['Offices', 'Open offices', 'Active']] },
  train: { hero: ['Today on the rails', 'Running', 'On time', 'services on time'], cards: [['Trains', 'Active trains', 'Active'], ['Stations', 'Active stations', 'Active'], ['Coaches', 'Coaches in service', 'In service'], ['Reservations', 'Waitlisted', 'Waitlist']] },
  flight: { hero: ['Today in the air', 'Flights', 'Boarding', 'flights boarding'], cards: [['Fleet', 'Aircraft in service', 'In service'], ['Airports', 'Active airports', 'Active'], ['Bookings', 'Confirmed bookings', 'Confirmed'], ['Baggage', 'Bags loaded', 'Loaded']] },
};

export default function TransportDashboard({ type, config, onLogout }) {
  const [page, setPage] = useState('Dashboard');
  const [open, setOpen] = useState(false);
  // const [data, setData] = useState(config.sample);
   const { data, setData, loading, failed, reload, refreshPage } = useTransportData(type, config.sample);
  const [me, setMe] = useState({ AdminPanel: config.title, Email: '', Name: '', Phone: '', Username: '', TransportType: '', OrganizationName: '' });

  const [offices, setOffices] = useState(dummyOffices);
  const { Overview, pages } = config;
  const Page = pages[page];
  const [token, setToken] = useState(sessionStorage.getItem('admin-token') || '')
  const { hero: [heading, target, status, text], cards } = home[type];
  const count = (k, v) => data[k].filter((r) => r.at(-1) === v).length;
 
  // useEffect(() => {
  //   const loadOffices = async () => {
  //     try {
  //       const res = await fetch('/api/offices'); // use your API URL and token
  //       if (!res.ok) return;
  //       const body = await res.json();
  //       if (!body.headOffice && !body.localOffices) return;
  //       setOffices({ head: [body.headOffice ?? []].flat(), local: body.localOffices ?? [] });
  //     } catch (err) {
  //       console.error('Could not load offices', err);
  //     }
  //   };
  //   loadOffices();
  // }, []);
  const fetchAdminProfileInfo = async () => {
    try {
      const response = await apiCall({
        endpoint: "admin/fetch-admin-info",
        method: "GET",
        token: token,
      });
      console.log(response)
      if (response.success) {
        setMe({
          AdminPanel: (response?.data?.adminTransportType + " " + "Admin"), Name: response?.data?.name, Email: response?.data?.email, Phone: response?.data?.mobile, Username: response?.data?.username, TransportType: response?.data?.adminTransportType, OrganizationName: response?.data?.OrganizationName,
        })
      }
    } catch (err) {
      toast.error("Internal Problem")
    }
  }
  useEffect(() => {
    fetchAdminProfileInfo()
  }, [token])

  return (
    <div style={{ '--accent': config.accent }} className="min-h-screen w-full p-3 text-left text-white md:flex md:gap-4">
      <button className={`${glass} ${btn} mb-3 md:hidden`} aria-expanded={open} onClick={() => setOpen(!open)}>Menu</button>
      <nav className={`${glass} ${open ? 'block' : 'hidden'} mb-3 p-3 md:sticky md:top-3 md:mb-0 md:block md:h-[calc(100vh-1.5rem)] md:w-60 md:shrink-0 md:overflow-y-auto`}>
        <p className="mb-4 px-3 text-2xl font-bold">{config.title}</p>
        {['Dashboard', ...Object.keys(pages), 'Personal info'].map((p) => (
          <button key={p} onClick={() => { setPage(p); setOpen(false); }} aria-current={p === page ? 'page' : undefined}
            className={`block w-full rounded-lg px-3 py-2 text-left transition ${p === page ? 'translate-x-1 shadow-lg bg-[var(--accent)] font-bold text-slate-900' : 'hover:bg-white/10'}`}>{p}</button>
        ))}
        {onLogout && <button className={`${btn} mt-4 w-full`} onClick={onLogout}>Log out</button>}
      </nav>
      <main className="min-w-0 flex-1 space-y-4">
        <h1 className={`${glass} px-5 py-3 text-2xl font-bold`}>{me?.AdminPanel}-{page}</h1>
        {page === 'Dashboard' && (<>
          <section className={`${glass} grid items-center p-5 md:grid-cols-2`}>
            <div>
              <h2 className="text-2xl font-bold">{heading}</h2>
              <p className="my-3 text-slate-200">{count(target, status)} {text}.</p>
              <button className={primary} onClick={() => setPage(target)}>View {target.toLowerCase()}</button>
            </div>
            <div className="h-52 md:h-64"><Vehicle3D type={type} /></div>
          </section>
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            {cards.map(([k, label, v]) => (
              <Tilt key={k} tiltMaxAngleX={15} tiltMaxAngleY={15} scale={1.04} glareEnable glareMaxOpacity={0.25}>
                <button onClick={() => setPage(k)} className={`${glass} w-full p-5 text-left`}>
                  <span className="text-slate-200">{label}</span>
                  <b className="block text-4xl text-[var(--accent)]">{count(k, v)}</b>
                </button>
              </Tilt>
            ))}
          </div>
          <Overview data={data} />
        </>)}
        {page === 'Personal info' && (
          <>
            <PersonalInfo me={me} setMe={setMe} />
            <OfficeAddresses value={offices} onChange={setOffices} />
          </>
        )
        }
        {Page && <Page key={page} rows={data[page]} onRefresh={() => refreshPage(page)} setRows={(rows) => setData({ ...data, [page]: rows })} />}
      </main>
    </div>
  );
}