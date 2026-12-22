// import CrudPage from '../CrudPage';
// import BusFormModal from '../Ui Form/BusFormModal'
// const fields = [['Bus number', 'text'], ['Type', ['AC sleeper', 'AC seater', 'Non-AC']], ['Seats', 'number']];

// export default function Page(props) {
//   return <CrudPage {...props} fields={fields} statuses={['Active', 'Inactive']} addLabel="Add bus" addForm={BusFormModal} addEndpoint="buses/add-bus" addSuccess="Bus added" />;
// }

import CrudPage from '../CrudPage';
import BusFormModal from '../Ui Form/BusFormModal'; // change the path to where your BusFormModal is
const fields = [['Bus number', 'text'], ['Type', ['AC sleeper', 'AC seater', 'Non-AC']], ['Seats', 'number']];
const manage = {
  noun: 'bus',
  EditForm: BusFormModal,
  sendAll: true,
  updateEndpoint: (id) => `buses/update-bus-info/${id}`, // PATCH, change to your route
  removeEndpoint: (id) => `buses/delete-bus-info/${id}`, // DELETE, change to your route
  nameOf: (bus) => bus.busNumber,
  // API record -> the pop-up form's values
  toForm: (bus) => ({
    operator: bus.operator ?? '',
    busNumber: bus.busNumber ?? '',
    operatorType: bus.operatorType ?? '',
    busType: bus.busType ?? '',
    busAc: String(bus.busAc ?? true),
    busStatus: String(bus.busStatus ?? true),
    busSleeperSeat: String(bus.busSleeperSeat ?? ''),
    busSittingSeat: String(bus.busSittingSeat ?? ''),
    busamenities: bus.busamenities ?? [],
    bussittingprice: String(bus.bussittingprice ?? ''),
    bussleeperprice: String(bus.bussleeperprice ?? ''),
    busdeparturetime: bus.busdeparturetime ?? '',
  }),
  // const
  // shown in the details pop-up
  items: [
    ['Operator', 'operator'], ['Bus number', 'busNumber'], ['Operator type', 'operatorType'],
    ['Bus type', 'busType'], ['AC', (b) => (b.busAc ? 'AC' : 'Non-AC')],
    ['Status', (b) => (b.busStatus ? 'Active' : 'Inactive')],
    ['Total seats', 'busTotalSeat'], ['Sleeper seats', 'busSleeperSeat'], ['Sitting seats', 'busSittingSeat'],
    ['Sleeper price (₹)', 'bussleeperprice'], ['Sitting price (₹)', 'bussittingprice'],
    ['Departure time', 'busdeparturetime'], ['Amenities', 'busamenities'],
  ],
};

export default function Page(props) {
  return (
    <CrudPage {...props} fields={fields} statuses={['Active', 'Inactive']} addLabel="Add bus"
      addForm={BusFormModal} addEndpoint="buses/add-bus" addSuccess="Bus added" manage={manage} />
  );
}