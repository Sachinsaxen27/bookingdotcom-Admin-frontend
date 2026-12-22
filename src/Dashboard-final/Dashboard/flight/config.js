import Overview from './Overview';
import Fleet from './Fleet';
import Airports from './Airports';
import Flights from './Flights';
import Bookings from './Bookings';
import Baggage from './Baggage';
import Crew from './Crew';

export default {
  title: 'Airline admin',
  accent: '#38bdf8',
  Overview,
  pages: { Fleet, Airports, Flights, Bookings, Baggage, Crew },
  sample: { Fleet: [['VT-ABC', 'A320', '180', 'In service']], Airports: [['DEL', 'Delhi', 'T2', 'Active']], Flights: [['BD 204', 'LKO – DEL', '09:40', '3', 'Boarding']], Bookings: [['FL7001', 'Aisha Khan', 'Economy', '4200', 'Confirmed']], Baggage: [['BG001', 'FL7001', '15', 'Loaded']], Crew: [['Meera Nair', 'Pilot', 'P-2041', 'Active']] },
};
