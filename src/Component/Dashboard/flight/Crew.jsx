import CrudPage from '../CrudPage';

const fields = [['Name', 'text'], ['Role', ['Pilot', 'Co-pilot', 'Cabin crew']], ['Licence', 'text']];

export default function Page(props) {
  return <CrudPage {...props} fields={fields} statuses={['Active', 'Inactive']} addLabel="Add crew" />;
}
