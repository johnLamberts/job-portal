import { RootState } from "@/redux/store";
import React from "react";
import { useSelector } from "react-redux";
import { Navigate, useLocation } from "react-router-dom";

type Props = {
  isAuthenticated: boolean;
  userRole: string;
  children: React.JSX.Element;
  allowedRoles: string[];
  redirectToPath: string;
};

const ProtectedRoute = ({
  isAuthenticated,
  userRole,
  children,
  allowedRoles,
  redirectToPath,
}: Props) => {
  if (!isAuthenticated) {
    console.error("Not authenticated");
    return <Navigate to={redirectToPath} />;
  }

  console.log("Allowed roled: ", allowedRoles);
  console.log("current role", userRole);
  const hasAccess = allowedRoles.includes(userRole);

  console.log("Children path: ", children);

  if (!hasAccess) {
    console.error("Will be redirected to");
    return <Navigate to={redirectToPath} replace />;
  }
  console.log("Will return the desired page");
  return children;
};

export default ProtectedRoute;
