import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { TriangleAlert } from "lucide-react";
import { authAccessTokenExpiry, logoutAdmin } from "@/services/admin/auth";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useDispatch } from "react-redux";
import { logout } from "@/redux/slices/authSlice";
import { toast } from "sonner";
import { ExpiryResult } from "@/models/adminModels/login";

export default function AuthWatcher() {
  const [showWarning, setShowWarning] = useState(false);
  const [remaining, setRemaining] = useState<number | null>(null);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const { data } = useQuery<ExpiryResult>({
    queryKey: ["authAccessTokenExpiry"],
    queryFn: authAccessTokenExpiry,
    enabled: !location.pathname.includes("/admin/login"),
  });

  const mutation = useMutation({
    mutationFn: logoutAdmin,
    onSuccess: () => {
      localStorage.removeItem("authToken");
      setShowWarning(false);
      dispatch(logout());
      navigate("/admin/login", { replace: true });
    },
    onError: (error: any) => {
      toast.error(error?.message || "Logout failed");
    },
  });

  const handleLogout = () => mutation.mutate();

  useEffect(() => {
    if (data?.remainingSeconds != null) {
      setRemaining(data.remainingSeconds);
    }
  }, [data]);

  // ✅ Countdown
  useEffect(() => {
    if (remaining === null) return;

    // Start 1-second countdown
    const interval = setInterval(() => {
      setRemaining((prev) => (prev !== null && prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(interval);
  }, [remaining === null]);

  // ✅ Handle expiration logic separately
  useEffect(() => {
    if (remaining === null) return;

    if (remaining <= 5 && remaining > 0) {
      setShowWarning(true);
    }

    if (remaining <= 1) {
      handleLogout();
    }
  }, [remaining]);

  return (
    <Dialog open={showWarning} onOpenChange={setShowWarning}>
      <DialogContent
        className="p-3 [&>button]:hidden"
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader className="bg-orange-400 w-full h-16 flex items-center justify-center text-white font-semibold rounded">
          <DialogTitle className="flex items-center text-[22px] tracking-wide">
            <TriangleAlert size={28} className="mr-2" />
            Session Expiring Soon
          </DialogTitle>
        </DialogHeader>
        <p className="mt-4 mb-4 text-center text-sm">
          Your session will expire in{" "}
          <span className="font-bold text-orange-500">{remaining}s</span>.{" "}
          <br />
          You’ll be redirected to the login page shortly...
        </p>
      </DialogContent>
    </Dialog>
  );
}
