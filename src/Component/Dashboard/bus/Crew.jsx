import CrudPage from '../CrudPage';

const fields = [['Name', 'text'], ['Role', ['Driver', 'Conductor']], ['Phone', 'tel']];

export default function Page(props) {
  return <CrudPage {...props} fields={fields} userForm statuses={['Active', 'Inactive']} addLabel="Add crew" />;
}
