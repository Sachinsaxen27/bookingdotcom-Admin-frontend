import CrudPage from '../CrudPage';

const fields = [['Bus number', 'text'], ['Type', ['AC sleeper', 'AC seater', 'Non-AC']], ['Seats', 'number']];

export default function Page(props) {
  return <CrudPage {...props} fields={fields} statuses={['Active', 'Inactive']} addLabel="Add bus" />;
}
