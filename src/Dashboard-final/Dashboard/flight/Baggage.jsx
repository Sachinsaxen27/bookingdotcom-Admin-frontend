import CrudPage from '../CrudPage';

const fields = [['Tag', 'text'], ['PNR', 'text'], ['Weight (kg)', 'number']];

export default function Page(props) {
  return <CrudPage {...props} fields={fields} statuses={['Checked', 'Loaded', 'Delivered', 'Missing']} addLabel="Add bag" />;
}
