import CrudPage from '../CrudPage';

const fields = [['PNR', 'text'], ['Passenger', 'text'], ['Cabin', ['Economy', 'Business']], ['Fare (₹)', 'number']];

export default function Page(props) {
  return <CrudPage {...props} fields={fields} statuses={['Confirmed', 'Checked in', 'Cancelled']} addLabel="Add booking" />;
}
