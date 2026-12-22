import CrudPage from '../CrudPage';

const fields = [['Train number', 'text'], ['Name', 'text'], ['Coaches', 'number']];

export default function Page(props) {
  return <CrudPage {...props} fields={fields} statuses={['Active', 'Inactive']} addLabel="Add train" />;
}
