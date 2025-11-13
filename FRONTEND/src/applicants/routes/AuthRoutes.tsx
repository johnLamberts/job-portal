import { lazy } from "react"

const ForgotPassword = lazy(() => import("@/applicants/pages/ForgotPassword/ForgotPassword"));
const AccountVerification = lazy(() => import("@/applicants/pages/AccountVerification/AccountVerification"));
const ResetPassword = lazy(() => import("@/applicants/pages/ResetPassword/ResetPassword"));


type AuthRoutesProps = {
  type: "forget" | "reset" | "verification"
}

const AuthRoutes = ({ type }: AuthRoutesProps) => {
  switch (type) {
    case "forget": 
      return <ForgotPassword />;
    case "reset": 
      return <ResetPassword />
    case "verification":
      return <AccountVerification />
    default: 
      return null;
  }
}

export default AuthRoutes;
