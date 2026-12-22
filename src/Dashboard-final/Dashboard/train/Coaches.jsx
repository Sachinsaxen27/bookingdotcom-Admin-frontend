import CrudPage from '../CrudPage';

const fields = [['Coach', 'text'], ['Class', ['1A', '2A', '3A', 'SL', 'CC']], ['Berths', 'number']];

export default function Page(props) {
  return <CrudPage {...props} fields={fields} statuses={['In service', 'Maintenance']} addLabel="Add coach" />;
}
