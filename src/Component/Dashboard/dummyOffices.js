const office = (id, street, area, city, state, postal, contact, type) => ({
  _id: id, Organization_Office_Address: street, Office_area: area, Office_city: city,
  Office_state: state, postal_code: postal, OrganizationContact: contact, addresstype: type,
});

export default {
  head: [office('dummy-head', '12 Station Road', 'Connaught Place', 'New Delhi', 'Delhi', 110001, 9810000001, 'HeadOffice')],
  local: [office('dummy-local-1', '45 MI Road', 'Sindhi Camp', 'Jaipur', 'Rajasthan', 302001, 9810000002, 'LocalOffice')],
};
