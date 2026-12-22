import CrudPage from '../CrudPage';

const fields = [['IATA code', 'text'], ['City', 'text'], ['Terminal', 'text']];

export default function Page(props) {
  return <CrudPage {...props} fields={fields} statuses={['Active', 'Inactive']} addLabel="Add airport" />;
}
