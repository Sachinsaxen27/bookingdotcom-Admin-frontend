import CrudPage from '../CrudPage';

const fields = [['Route', 'text'], ['Departure', 'time'], ['Seats booked', 'number'], ['Total seats', 'number']];

export default function Page(props) {
  return <CrudPage {...props} fields={fields} statuses={['Scheduled', 'Departed', 'Cancelled']} addLabel="Add trip" />;
}
