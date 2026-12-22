// Change these to match your backend.
export const EMPLOYEE_API = {
  signup: 'employee/employee-signup',
  update: (id) => `employee/update-employee-info/${id}`, // sent as PUT
  remove: (id) => `employee/delete-employee-account/${id}`, // sent as DELETE
};

// form field -> [label, key in the user record your list API returns]
export const FIELD_MAP = {
  name: ['Name', 'Employee_name'],
  email: ['Email', 'Employee_Email'],
  mobile: ['Mobile', 'Employee_mobile'],
  role: ['Job role', 'Employee_role'],
  status: ['Status', 'Employee_Status'],
  dob: ['Date of birth', 'Employee_DOB'],
  busId: ['Bus ID', 'Employee_Bus_ID'],
  address: ['Full address', 'Employee_Address'],
  photo: ['Photo', 'Employee_Photo'],
};
