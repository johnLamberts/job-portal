export const ports_userrole = (userRole: string) => {
  let _ports = "";
  let _setRole = "";
  switch (userRole.toLowerCase()) {
    case "applicant":
        _setRole = "applicant";
        _ports = import.meta.env.VITE_APPLICANT_API_BASE_URL
      break;
    case "admin":
    case "superadmin":
        _setRole = "admin";
        _ports = import.meta.env.VITE_ADMIN_API_BASE_URL
      break;
    case "client":
    case "subaccount":
        _setRole = "client";
        _ports = import.meta.env.VITE_CLIENT_API_BASE_URL
      break;
  
    default:
      _setRole = "client";
      _ports = import.meta.env.VITE_CLIENT_API_BASE_URL
      break;
  }
  return {
    "role" : _setRole,
    "ports" : _ports
  };
};