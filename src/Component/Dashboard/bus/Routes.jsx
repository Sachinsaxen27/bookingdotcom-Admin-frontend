// import CrudPage from '../CrudPage';

// const fields = [['From', 'text'], ['To', 'text'], ['Boarding points', 'text']];

// export default function Page(props) {
//   return <CrudPage {...props} fields={fields} statuses={['Active', 'Inactive']} addLabel="Add route" />;
// }
import CrudPage from '../CrudPage';
import RouteFormModal from '../Ui Form/RouteFormModal';

const fields = [['Route code', 'text'], ['From', 'text'], ['To', 'text'], ['Distance (km)', 'number'], ['Duration', 'text']];

const hoursMinutes = (total) => `${Math.floor(total / 60)}h ${total % 60}m`;

const manage = {
  noun: 'route',
  EditForm: RouteFormModal,
  sendAll: true,
  updateEndpoint: (id) => `bus-route/update-bus-route/${id}`, // PATCH, change to your route
  removeEndpoint: (id) => `bus-route/delete-bus-route/${id}`, // DELETE, change to your route
  nameOf: (route) => `${route.from} to ${route.to}`,
  toForm: (route) => route, // the form reads the saved route as it is
  details: {
    heading: (r) => ({ title: `${r.from} → ${r.to}`, subtitle: `Route code ${r.routeCode}` }),
    stats: [
      ['Distance', (r) => `${r.totaldistancekm} km`],
      ['Travel time', (r) => hoursMinutes(r.durationMinutes)],
      ['Stops', (r) => (r.stops || []).length],
      ['Buses', (r) => (r.buses || []).length],
    ],
    sections: [
      { label: 'Via', kind: 'chips', source: (r) => r.via || [] },
      {
        label: 'Route stops', kind: 'timeline',
        source: (r) => (r.stops || []).map((s) => ({ title: s.name, sub: `${s.type} · ${s.district}`, badge: `${s.distanceFromStartKm} km` })),
      },
      {
        label: 'Buses on this route', kind: 'cards',
        source: (r) => (r.buses || []).map((b) => ({
          title: b.busId?.busNumber ?? 'Bus',
          sub: b.busId?.operator,
          lines: [`Departs ${b.departureTime}`, `Arrives ${b.arrivalTime}${b.arrivalDayOffset ? ` (+${b.arrivalDayOffset} day)` : ''}`],
        })),
      },
    ],
  },
};

export default function Page(props) {
  return (
    <CrudPage {...props} fields={fields} statuses={['Active', 'Inactive']} addLabel="Add route" hideStatus
      addForm={RouteFormModal} addEndpoint="bus-route/add-bus-route" addSuccess="Route added" manage={manage} />
  );
}