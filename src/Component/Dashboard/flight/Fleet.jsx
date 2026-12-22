import CrudPage from '../CrudPage';

const fields = [['Registration', 'text'], ['Aircraft', 'text'], ['Seats', 'number']];

export default function Page(props) {
  return <CrudPage {...props} fields={fields} statuses={['In service', 'Maintenance']} addLabel="Add aircraft" />;
}
