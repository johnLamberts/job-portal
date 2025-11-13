import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  resendEmailVerification,
  ValidateEmailVerification,
} from "@/services/client/clientRegistration";
import { Button } from "@/components/ui/button";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { AxiosError } from "axios";
import { Spinner } from "@/components/ui/spinner";

export default function EmailVerification() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const userEmail = searchParams.get("email");

  const token = searchParams.get("token");

  const [timeLeft, setTimeLeft] = useState(0);
  const [isButtonDisabled, setIsButtonDisabled] = useState(false);

  const [verificationStatusMessage, setVerficationStatusMessage] = useState<
    string | null
  >(null);

  useEffect(() => {
    if (userEmail && token) {
      validateEmailAccountVerificationMutation.mutate({
        emailToVerify: userEmail,
        verificationToken: token,
      });
    }
  }, [userEmail, token]);

  const validateEmailAccountVerificationMutation = useMutation({
    mutationFn: ValidateEmailVerification,
    onSuccess: (response) => {
      // Store verified email and company type in the local storage
      localStorage.setItem("companyEmail", response.email);
      localStorage.setItem("companyType", response.companyType);
      toast.success(response.message);
      //Redirect to account creation
      navigate(
        `/client/register-account?email=${response.email}&companyType=${response.companyType}`
      );
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.error(error.response?.data.message);
      if (error.response?.data.message) {
        setVerficationStatusMessage(error.response?.data.message);
      }
    },
  });

  useEffect(() => {
    let timer: NodeJS.Timeout;

    if (timeLeft > 0 && isButtonDisabled) {
      timer = setInterval(() => {
        setTimeLeft((prevTime) => prevTime - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsButtonDisabled(false);
    }

    return () => clearInterval(timer);
  }, [timeLeft, isButtonDisabled]);

  const resendEmailMutation = useMutation({
    mutationFn: resendEmailVerification,
    onSuccess: (response) => {
      setTimeLeft(60);
      setIsButtonDisabled(true);
      toast.success(response.message);
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.error(error.response?.data.message);
    },
  });

  const handleResendEmail = async () => {
    if (userEmail && token) {
      resendEmailMutation.mutate({ emailToVerify: userEmail });
    }
  };

  return (
    <div className="w-full min-h-screen flex items-center justify-center">
      <Card className="mx-auto grid w-[40%] gap-6 p-6">
        {verificationStatusMessage == null ? (
          <>
            <CardHeader>
              <div className="flex justify-center items-center gap-x-2">
                <h1 className="text-3xl font-bold">Verifying</h1>
                <Spinner />
              </div>
            </CardHeader>
          </>
        ) : (
          <>
            <CardHeader>
              <div className="flex justify-center items-center gap-x-2">
                <h1 className="text-2xl font-bold">
                  {verificationStatusMessage}
                </h1>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="text-center text-sm text-gray-600">
                  <p>
                    Please click the button below to receive the verification
                    link again if needed.
                  </p>
                </div>
                <div className="text-center mt-6">
                  <Button
                    // className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700"
                    onClick={handleResendEmail}
                    disabled={isButtonDisabled}
                  >
                    {isButtonDisabled
                      ? `Please wait (${timeLeft}s)`
                      : "Resend Verification Email"}
                  </Button>
                </div>
              </div>
            </CardContent>
          </>
        )}
      </Card>
    </div>
  );
}
