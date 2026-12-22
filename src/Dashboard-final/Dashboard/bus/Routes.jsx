import CrudPage from '../CrudPage';

const fields = [['From', 'text'], ['To', 'text'], ['Boarding points', 'text']];

export default function Page(props) {
  return <CrudPage {...props} fields={fields} statuses={['Active', 'Inactive']} addLabel="Add route" />;
}
