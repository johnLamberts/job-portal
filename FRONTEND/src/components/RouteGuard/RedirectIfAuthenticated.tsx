import React from "react";
import { Navigate, useNavigate } from "react-router-dom";

type Props = {
  isAuthenticated: boolean;
  role: string;
  children: React.JSX.Element;
};

const RedirectIfAuthenticated = ({
  isAuthenticated,
  children,
  role,
}: Props) => {
  // const navigate = useNavigate();
  console.log("test");

  if (isAuthenticated) {
    if (role === "Applicant") {
      return <Navigate to={"/applicant/dashboard"} />;
    } else if (role === "Client" || role === "SubAccount") {
      return <Navigate to={"/client/dashboard"} />;
    } else if (role === "Admin") {
      return <Navigate to={"/admin/dashboard"} />;
    }
  }

  return children;
};

export default RedirectIfAuthenticated;
