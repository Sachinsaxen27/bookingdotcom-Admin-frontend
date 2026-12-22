// The ONE place that decides where bus, train and airline data comes from.
// For each page: url = your endpoint, keys = response fields, in the same
// order as the table columns. The LAST key must be the status field.
// Nested fields work with dots, for example 'route.name'.

import apiCall from '../../API/AdminAPI';

export const endpoints = {
  bus: {
    Buses: { url: '/bus/buses', keys: ['busNumber', 'type', 'seats', 'status'] },
    Routes: { url: '/bus/routes', keys: ['from', 'to', 'boardingPoints', 'status'] },
    Trips: { url: '/bus/trips', keys: ['route', 'departure', 'seatsBooked', 'totalSeats', 'status'] },
    Tickets: { url: '/bus/tickets', keys: ['pnr', 'passenger', 'seat', 'fare', 'status'] },
    Offices: { url: '/bus/offices', keys: ['office', 'city', 'manager', 'status'] },
    Crew: { url: '/bus/crew', keys: ['name', 'role', 'phone', 'status'] },
  },
  train: {
    Trains: { url: '/train/trains', keys: ['trainNumber', 'name', 'coaches', 'status'] },
    Stations: { url: '/train/stations', keys: ['code', 'station', 'platforms', 'status'] },
    Running: { url: '/train/running', keys: ['train', 'route', 'departure', 'platform', 'status'] },
    Coaches: { url: '/train/coaches', keys: ['coach', 'class', 'berths', 'status'] },
    Reservations: { url: '/train/reservations', keys: ['pnr', 'passenger', 'berth', 'fare', 'status'] },
    Crew: { url: '/train/crew', keys: ['name', 'role', 'phone', 'status'] },
  },
  flight: {
    Fleet: { url: '/flight/fleet', keys: ['registration', 'aircraft', 'seats', 'status'] },
    Airports: { url: '/flight/airports', keys: ['iata', 'city', 'terminal', 'status'] },
    Flights: { url: '/flight/flights', keys: ['flight', 'sector', 'departure', 'gate', 'status'] },
    Bookings: { url: '/flight/bookings', keys: ['pnr', 'passenger', 'cabin', 'fare', 'status'] },
    Baggage: { url: '/flight/baggage', keys: ['tag', 'pnr', 'weight', 'status'] },
    Crew: { url: '/flight/crew', keys: ['name', 'role', 'licence', 'status'] },
  },
};

const read = (obj, path) => path.split('.').reduce((v, k) => v?.[k], obj);

async function request(url) {
  const token = sessionStorage.getItem('admin-token'); 
  const res = await apiCall({ endpoint: url, token });
  if (!res.success) throw new Error(res.message);
  const list = Array.isArray(res.data) ? res.data : res.data?.data; // accepts [..] or { data: [..] }
  if (!Array.isArray(list)) throw new Error(`${url} did not return a list`);
  return list;
}

// Turns API objects into the row arrays the tables use.
// The last key is the status. true or false becomes Active or Inactive.
const label = (value, isStatus) => {
  if (isStatus && (value === true || value === 'true')) return 'Active';
  if (isStatus && (value === false || value === 'false')) return 'Inactive';
  return String(value ?? '');
};
const toRows = (list, keys) =>
  list.map((item) => keys.map((k, i) => label(read(item, k), i === keys.length - 1)));

// Loads one page as table rows.
export async function fetchPage(type, page) {
  const { url, keys } = endpoints[type][page];
  return toRows(await request(url), keys);
}

// Adds one entry. values are in the same order as the table columns (without status).
export async function createRecord(type, page, values) {
  const { url, keys } = endpoints[type][page];
  const body = {};
  keys.slice(0, -1).forEach((k, i) => { body[k] = values[i]; });
  body[keys.at(-1)] = true; // new entries start as active
  const res = await apiCall({ endpoint: url, method: 'POST', body, token: sessionStorage.getItem('admin-token') });
  if (!res.success) throw new Error(res.message);
}

// Loads every page of one transport type. A page that fails keeps its sample rows.
export async function loadTransportData(type, sample) {
  const pages = Object.entries(endpoints[type]);
  const results = await Promise.allSettled(pages.map(([page]) => fetchPage(type, page)));
  const data = { ...sample };
  const failed = [];
  results.forEach((r, i) => {
    const [page] = pages[i];
    if (r.status === 'fulfilled') data[page] = r.value;
    else failed.push(page);
  });
  return { data, failed };
}
