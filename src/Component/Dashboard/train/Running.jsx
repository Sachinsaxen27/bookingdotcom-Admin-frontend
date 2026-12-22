import CrudPage from '../CrudPage';

const fields = [['Train', 'text'], ['From – To', 'text'], ['Departure', 'time'], ['Platform', 'number']];

export default function Page(props) {
  return <CrudPage {...props} fields={fields} statuses={['On time', 'Delayed', 'Cancelled']} addLabel="Add service" />;
}
