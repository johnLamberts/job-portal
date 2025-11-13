import {
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Eye, EyeOff, PocketIcon } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

import { loginSuccess } from "@/redux/slices/authSlice";
import { Dialog, DialogHeader } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

import { Button } from "@/components/ui/button";
import { z } from "zod";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { loginApplicant } from "@/services/applicant/applicantLogin";
import { useDispatch, useSelector } from "react-redux";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useState } from "react";
import { Spinner } from "@/components/ui/spinner";
import { RootState } from "@/redux/store";
import { closeLogInModal } from "@/redux/slices/loginModalDialogSlice";
import { displayRegisterModal } from "@/redux/slices/registerModalDialogSlice";
import { AxiosError } from "axios";
import { showEmailNotConfirmedNotificationModal } from "@/redux/slices/emailNotConfirmedNotificationSlice";

const loginSchema = z.object({
  email: z.string().email({ message: "Invalid email address" }),
  password: z.string(),
});

type LoginFormValues = z.infer<typeof loginSchema>;

const LoginDialog = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [isLoading, setIsLoading] = useState(false);
  const [isPasswordShown, setIsPasswordShown] = useState(false);

  const isLoginModalShown = useSelector(
    (state: RootState) => state.loginDialogModal.isShown,
  );

  const handleCloseLoginModal = (val: boolean) => {
    if (val == false) {
      dispatch(closeLogInModal());
    }
  };

  const togglePasswordVisibility = () => {
    setIsPasswordShown(!isPasswordShown);
  };

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: loginApplicant,
    onSuccess: async (response) => {
      console.log("login successful", response);
      await dispatch(
        loginSuccess({
          user: response.user,
          accessToken: response.accessToken,
          refreshToken: response.refreshToken,
          role: response.role,
          gender: response.gender,
        }),
      );
      await queryClient.invalidateQueries();
      setIsLoading(false);
      form.reset();
      if (
        location.pathname === "/" ||
        location.pathname === "" ||
        location.pathname.includes("advertise-with-us") ||
        location.pathname.includes("blog")
      ) {
        navigate("/applicant/dashboard", { replace: true });
      }
      handleCloseLoginModal(false);
    },
    onError: (error: any) => {
      const axiosError = error as AxiosError<{
        message: string;
        emailNotConfirmed?: boolean;
      }>;
      // if return an Unauthorized Response (401) && email is not confirmed
      if (
        axiosError.response?.status == 401 &&
        axiosError.response?.data.emailNotConfirmed
      ) {
        // Display email not confirmed modal
        dispatch(
          showEmailNotConfirmedNotificationModal({
            emailToVerify: form.getValues("email"),
          }),
        );

        // hide the login modal
        handleCloseLoginModal(false);

        console.log("Login failed: ", error.response.data.message);
      } else if (
        axiosError.response?.status == 401 &&
        !axiosError.response?.data.emailNotConfirmed
      ) {
        form.setError("email", { message: error.response?.data?.message });
        form.setError("password", {
          message: error.response?.data?.message,
        });
      } else if (axiosError.response) {
        // If network related error occur
        form.setError("email", {
          message: "Network-related error occurred. Please try again",
        });
        form.setError("password", {
          message: "Network-related error occurred. Please try again",
        });
      } else {
      }
      setIsLoading(false);
    },
  });

  const handleLogin = (data: LoginFormValues) => {
    setIsLoading(true);
    mutation.mutate(data);
  };

  const handleOpenRegisterDialog = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    dispatch(displayRegisterModal());
  };

  return (
    <Dialog open={isLoginModalShown} onOpenChange={handleCloseLoginModal}>
      <DialogContent className=" max-w-sm md:max-w-md rounded-lg">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold flex items-center gap-3">
            <PocketIcon />
            Bilingual Jobs{" "}
          </DialogTitle>
        </DialogHeader>
        <DialogTitle className="text-center flex justify-center items-center gap-3 text-2xl font-bold mt-3">
          Login
        </DialogTitle>

        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(handleLogin)}>
            <div className="flex flex-col mb-4">
              <FormField
                name="email"
                control={form.control}
                render={({ field }) => {
                  return (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          className={`${
                            form.formState.errors.email?.message
                              ? "border-destructive"
                              : "border-"
                          }`}
                          placeholder="(e.g) johndoe@gmail.com"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  );
                }}
              />
            </div>

            <div className="flex flex-col mb-8">
              <FormField
                name="password"
                control={form.control}
                render={({ field }) => {
                  return (
                    <FormItem>
                      <FormLabel>Password</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input
                            type={isPasswordShown ? "text" : "password"}
                            placeholder="Enter your password"
                            {...field}
                            className={`${
                              form.formState.errors.email?.message
                                ? "border-destructive"
                                : "border-"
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
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  );
                }}
              />
            </div>

            <div className="flex justify-center">
              <Button
                type="button"
                variant={"link"}
                onClick={(e) => {
                  e.preventDefault();
                  dispatch(closeLogInModal());
                  navigate("/forgot-password");
                }}
              >
                <DialogDescription className="text-blue-400 text-xs hover:underline">
                  Forgot Password?
                </DialogDescription>
              </Button>
            </div>

            <div className="flex justify-between items-center mt-4">
              <DialogDescription className="text-sm text-muted-foreground">
                Don't have an account yet?{" "}
                <Button
                  type="button"
                  variant="link"
                  onClick={handleOpenRegisterDialog}
                  className="text-blue-400 underline"
                >
                  Register
                </Button>
              </DialogDescription>
              <Button type="submit" disabled={mutation.isPending}>
                Log In
                <Spinner show={mutation.isPending} className="text-white" />
              </Button>
            </div>
          </form>
        </FormProvider>

        {/* <DialogFooter className='w-full flex justify-between'>
                
            </DialogFooter> */}
      </DialogContent>
    </Dialog>
  );
};

export default LoginDialog;
