import { showApplicantInfoDialog } from "@/redux/slices/applicantInfoDialogSlice";
import { loginSuccess } from "@/redux/slices/authSlice";
import { _applicantAuthService } from "@/services/applicant/AuthService";
import { useMutation } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate, useSearchParams } from "react-router-dom";

type Props = {};

const AccountVerification = (props: Props) => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [verificationStatus, setVerficationStatus] = useState<boolean | null>(
    null,
  );
  const [verificationMessage, setVerificationMessage] = useState("");

  const userId = searchParams.get("userId");
  const token = searchParams.get("token");

  const verifyAccountMutation = useMutation({
    mutationFn: _applicantAuthService.verifyEmailAccount,
    onSuccess: (response) => {
      dispatch(
        loginSuccess({
          accessToken: response.accessToken,
          refreshToken: response.refreshToken,
          user: response.user,
          role: response.role,
        }),
      );
      navigate("/applicant/dashboard");
      dispatch(showApplicantInfoDialog());
    },
    onError: (error: any) => {
      setVerficationStatus(false);
      // setVerificationMessage(error.response.data.message);
      navigate("/applicant/dashboard");
    },
  });

  useEffect(() => {
    if (userId && token) {
      verifyAccountMutation.mutate({ userId: userId, token: token });
    }
  }, [userId, token]);

  return (
    <div className="h-[500px] flex justify-center items-center">
      {verificationStatus === false && (
        <h3 className="text-lg font-semibold text-destructive">
          {verificationMessage}
        </h3>
      )}

      {verificationStatus === null && (
        <h3 className="text-lg font-semibold">Verifying...</h3>
      )}
    </div>
  );
};

export default AccountVerification;
