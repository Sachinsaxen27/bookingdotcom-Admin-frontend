import CrudPage from '../CrudPage';

const fields = [['PNR', 'text'], ['Passenger', 'text'], ['Coach / berth', 'text'], ['Fare (₹)', 'number']];

export default function Page(props) {
  return <CrudPage {...props} fields={fields} statuses={['Confirmed', 'Waitlist', 'RAC', 'Cancelled']} addLabel="Add booking" />;
}
