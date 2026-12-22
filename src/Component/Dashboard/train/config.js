import Overview from './Overview';
import Trains from './Trains';
import Stations from './Stations';
import Running from './Running';
import Coaches from './Coaches';
import Reservations from './Reservations';
import Crew from './Crew';

export default {
  title: 'Train admin',
  accent: '#34d399',
  Overview,
  pages: { Trains, Stations, Running, Coaches, Reservations, Crew },
  sample: { Trains: [['T-101', 'City Express', '18', 'Active']], Stations: [['NDLS', 'New Delhi', '16', 'Active']], Running: [['T-101', 'Lucknow – Delhi', '06:10', '2', 'On time']], Coaches: [['A1', '2A', '48', 'In service'], ['B1', '3A', '72', 'In service'], ['S1', 'SL', '80', 'In service']], Reservations: [['TR5001', 'Rahul Verma', 'B1 / 23', '1250', 'Waitlist']], Crew: [['Anil Das', 'TTE', '98100 00004', 'Active']] },
};
