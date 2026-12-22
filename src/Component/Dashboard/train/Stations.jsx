import CrudPage from '../CrudPage';

const fields = [['Code', 'text'], ['Station', 'text'], ['Platforms', 'number']];

export default function Page(props) {
  return <CrudPage {...props} fields={fields} statuses={['Active', 'Inactive']} addLabel="Add station" />;
}
