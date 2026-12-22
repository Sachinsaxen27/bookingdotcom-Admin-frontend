import CrudPage from '../CrudPage';

const fields = [['Office', 'text'], ['City', 'text'], ['Manager', 'text']];

export default function Page(props) {
  return <CrudPage {...props} fields={fields} statuses={['Active', 'Inactive']} addLabel="Add office" />;
}
