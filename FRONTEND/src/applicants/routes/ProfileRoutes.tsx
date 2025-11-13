import { lazy } from "react";

const Profile = lazy(() => import("../pages/Profile/Profile"));
const WorkPreference = lazy(() => import("../pages/WorkPreferences/WorkPreference"));
const Settings = lazy(() => import("../pages/Settings/Settings"));

type ProfileRoutesProps = {
  type: "profile" | "preferences" | "settings";
};

const ProfileRoutes = ({ type }: ProfileRoutesProps) => {
  switch (type) {
    case "profile":
      return <Profile />;
    case "preferences":
      return <WorkPreference />;
    case "settings":
      return <Settings />;
    default:
      return null;
  }
};

export default ProfileRoutes;
