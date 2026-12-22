import CrudPage from '../CrudPage';

const fields = [['PNR', 'text'], ['Passenger', 'text'], ['Seat', 'text'], ['Fare (₹)', 'number']];

export default function Page(props) {
  return <CrudPage {...props} fields={fields} statuses={['Confirmed', 'Cancelled']} addLabel="Book ticket" />;
}
