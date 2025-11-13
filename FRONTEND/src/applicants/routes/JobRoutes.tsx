import { lazy } from "react";

const SavedJobs = lazy(() => import("../pages/SavedJobs/SavedJobs"));
const AppliedJobs = lazy(() => import("../pages/AppliedJobs/AppliedJobs"));

type JobManagementRoutesProps = {
  type: "saved" | "applied";
};

const JobManagementRoutes = ({ type }: JobManagementRoutesProps) => {
  switch (type) {
    case "saved":
      return <SavedJobs />;
    case "applied":
      return <AppliedJobs />;
    default:
      return null;
  }
};

export default JobManagementRoutes;
