import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { z } from "zod";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { _applicantAuthService } from "@/services/applicant/AuthService";
import { toast } from "sonner";
import { AxiosError } from "axios";
import { CheckCircle, ChevronLeft, Eye, EyeOff } from "lucide-react";

const ResetPasswordFormSchema = z.object({
  email: z.string().email(),
  newPassword: z
    .string()
    .min(6, "Password must be at least 6 characters long")
    .regex(/[A-Z]/, "Password must include at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/[0-9]/, "Password must include at least one number"),
});

type ResetPasswordFormType = z.infer<typeof ResetPasswordFormSchema>;

type Props = {};

const ResetPassword = (props: Props) => {
  const [searchParams] = useSearchParams();

  const [isPasswordShown, setIsPasswordShown] = useState(false);
  const [isSuccessfulMsgDisplayed, setIsSuccessfulMsgDisplayed] =
    useState(false);

  const email = searchParams.get("email");
  const token = searchParams.get("token");
  const returnUrl = searchParams.get("returnUrl");

  const form = useForm<ResetPasswordFormType>({
    resolver: zodResolver(ResetPasswordFormSchema),
  });

  useEffect(() => {
    if (email && token) {
      form.reset({ email: email, newPassword: undefined });
    }
  }, [email, token]);

  const togglePasswordVisibility = () => {
    setIsPasswordShown(!isPasswordShown);
  };

  const mutation = useMutation({
    mutationFn: _applicantAuthService.resetPassword,
    onSuccess: (data) => {
      toast.success(data.message);
      setIsSuccessfulMsgDisplayed(true);
    },
    onError: (error: AxiosError<{ code: string; description: string }[]>) => {
      const errorData = error.response?.data;
      console.error(errorData);

      if (errorData) {
        const invalidTokenError = errorData.find(
          (err) => err.code === "InvalidToken"
        );

        if (invalidTokenError) {
          toast.error(
            "Your reset link is invalid or expired. Please request a new one."
          );
        } else {
          // Fallback for other errors
          toast.error(errorData[0].description || "Something went wrong.");
        }
      } else {
        toast.error("An unexpected error occurred.");
      }
    },
  });

  const handleResetPasswordSubmit = (formData: ResetPasswordFormType) => {
    if (token && email) {
      mutation.mutate({
        forgotPasswordToken: token,
        email: formData.email,
        newPassword: formData.newPassword,
      });
    }
  };

  return (
    <div className=" flex justify-center items-center mt-10">
      {!isSuccessfulMsgDisplayed ? (
        <Card className="md:w-[450px]">
          <CardHeader>
            <CardTitle className="text-lg font-medium">
              Reset Password
            </CardTitle>
          </CardHeader>

          <form onSubmit={form.handleSubmit(handleResetPasswordSubmit)}>
            <CardContent>
              <div className="flex flex-col gap-y-3">
                <div className="flex flex-col gap-y-2">
                  <Label>Email</Label>
                  <Controller
                    name="email"
                    control={form.control}
                    render={({ field }) => <Input type="email" {...field} />}
                  />
                  <p>{form.formState.errors.email?.message}</p>
                </div>

                <div className="flex flex-col gap-y-2">
                  <Label>New Password</Label>
                  <Controller
                    name="newPassword"
                    control={form.control}
                    render={({ field }) => (
                      <div className="relative">
                        <Input
                          type={isPasswordShown ? "text" : "password"}
                          placeholder="Enter your password"
                          {...field}
                          className={`${
                            form.formState.errors.newPassword?.message
                              ? "border-destructive"
                              : ""
                          } pr-10`} // Padding to prevent overlap with the icon
                        />
                        <button
                          type="button"
                          onClick={togglePasswordVisibility}
                          className="absolute inset-y-0 right-2 flex items-center text-gray-500"
                          aria-label="Toggle password visibility"
                        >
                          {isPasswordShown ? (
                            <Eye size={20} />
                          ) : (
                            <EyeOff size={20} />
                          )}
                        </button>
                      </div>
                    )}
                  />
                  <p>{form.formState.errors.newPassword?.message}</p>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex justify-end">
              <Button>Submit</Button>
            </CardFooter>
          </form>
        </Card>
      ) : (
        <Card className="md:w-[550px]">
          <CardHeader>
            <div className="grid gap-2 text-center">
              <CheckCircle className="mx-auto text-green-500 w-24 h-24" />
            </div>
            <div className="grid gap-2 text-center">
              <h1 className="text-xl font-bold">
                Password has been reset successfully!
              </h1>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-gray-600 text-center">
              <p>Please login again with your new password.</p>
            </div>
            <div className="text-center mt-6">
              <Link to={`${returnUrl ? returnUrl : "/"}`}>
                <Button>
                  <ChevronLeft />{" "}
                  {`${returnUrl ? "Log In" : "Back to Home Page"}`}
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ResetPassword;
