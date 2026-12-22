import CrudPage from '../CrudPage';

const fields = [['Flight', 'text'], ['Sector', 'text'], ['Departure', 'time'], ['Gate', 'text']];

export default function Page(props) {
  return <CrudPage {...props} fields={fields} statuses={['On time', 'Boarding', 'Delayed', 'Cancelled']} addLabel="Add flight" />;
}
