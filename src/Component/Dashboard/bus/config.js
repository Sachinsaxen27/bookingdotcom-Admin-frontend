import Overview from './Overview';
import Buses from './Buses';
import Routes from './Routes';
import Trips from './Trips';
import Tickets from './Tickets';
import Offices from './Offices';
import Crew from './Crew';

export default {
  title: 'Bus admin',
  accent: '#fbbf24',
  Overview,
  pages: { Buses, Routes, Trips, Tickets, Offices, Crew },
  sample: { Buses: [['UP78 AT 1234', 'AC sleeper', '36', 'Active']], Routes: [['Lucknow', 'Delhi', 'Alambagh', 'Active']], Trips: [['Lucknow – Delhi', '21:00', '28', '36', 'Scheduled']], Tickets: [['BK10231', 'Priya Sharma', 'L4', '1100', 'Confirmed']], Offices: [['ISBT counter', 'Delhi', 'Neha Gupta', 'Active']], Crew: [['Suresh Yadav', 'Driver', '98100 00003', 'Active']] },
};
