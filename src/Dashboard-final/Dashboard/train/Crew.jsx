import CrudPage from '../CrudPage';

const fields = [['Name', 'text'], ['Role', ['Loco pilot', 'Guard', 'TTE']], ['Phone', 'tel']];

export default function Page(props) {
  return <CrudPage {...props} userForm fields={fields} statuses={['Active', 'Inactive']} addLabel="Add crew" />;
}
