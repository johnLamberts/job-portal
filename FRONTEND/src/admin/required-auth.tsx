import { logout } from "@/redux/slices/authSlice";
import { RootState } from "@/redux/store";
import { useSelector, useDispatch } from "react-redux";
import { Navigate, Outlet, useLocation } from "react-router-dom";
//force user to login if not authenticated
export default function RequireAuth() {
  const dispatch = useDispatch();
  const location = useLocation();

  const token = useSelector((s: RootState) => s.auth.accessToken);

  if (!token) {
    dispatch(logout());
    return <Navigate to="/admin/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}
