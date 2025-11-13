import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
// import { loginClient } from "@/services/client/clientRegistration";
import { loginClient } from "@/services/client/Login/authService";
// import { toast } from "react-toastify";
import { toast } from "sonner";
import CompanyAccountClassification from "../Register/CompanyAccountClassification";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { EyeOff, Eye, PocketIcon } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { loginSuccess, setAuthorizedPages } from "@/redux/slices/authSlice";
import { AxiosError } from "axios";
import { Spinner } from "@/components/ui/spinner";
import ClientEmailNotConfirmedNotificationModal from "@/client/shared/Modals/ClientEmailNotConfirmedNotification";
import ClientEmailVerificationModalDialog from "@/client/shared/Modals/ClientEmailVerificationModalDialog";
import ChatBot from "@/components/ChatBot/ChatBot";
import { RootState } from "@/redux/store";
import {
  hideClientRegisterDialog,
  showClientRegisterDialog,
} from "@/redux/slices/clientRegisterDialogSlice";
import Showcase from "./components/Showcase";
import SuspendedDialog from "./components/SuspendedDialog";

const ClientLoginFormSchema = z.object({
  // username: z.string().min(1, "Please enter your username"),
  companyEmailOrUsername: z.string().nonempty("Please enter your username"),
  password: z.string().nonempty("Please enter your password."),
});

const Login = () => {
  const navigate = useNavigate();

  const showClassification = useSelector(
    (state: RootState) => state.clientRegisterDialogModal.isDisplayed
  );
  
  const [emailToVerify, setEmailToVerify] = useState<string | null>(null);
  const [
    isClientEmailVerificationModalOpen,
    setIsClientEmailVerificationModalOpen,
  ] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const togglePasswordVisibility = () => {
    setShowPassword((prev) => !prev);
  };

  const [
    isEmailNotConfirmedNotifModalOpen,
    setIsEmailNotConfirmedNotifModalOpen,
  ] = useState(false);

  const [isSuspendedDialogOpen, setisSuspendedDialogOpen] = useState(false);

  // form declaration for login
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(ClientLoginFormSchema),
    defaultValues: {
      companyEmailOrUsername: "",
      password: "",
    },
  });

  type LoginFormValues = z.infer<typeof ClientLoginFormSchema>;

  const dispatch = useDispatch();

  // mutation logic for login
  const mutation = useMutation({
    mutationFn: loginClient,
    onSuccess: (data) => {
      toast.success("Successfully logged in.");

      dispatch(
        loginSuccess({
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
          role: data.role[0],
          user: { id: data.companyId, email: data.email },
        })
      );

      dispatch(setAuthorizedPages({ authorizedPages: data.authorizedPages }));

      navigate("/client/dashboard", { replace: true });
    },
    onError: (error: AxiosError) => {
      const axiosError = error as AxiosError<{
        message: string;
        emailNotConfirmed?: boolean;
        registrationDetails: { email: string; companyType: string };
        incompleteRegistration?: boolean;
      }>;
      // if return an Unauthorized Response (401) && email is not confirmed
      if (axiosError.status === 400) {
        if (axiosError?.response?.data?.isSuspended) {
          setisSuspendedDialogOpen(true);
        }
      }
      if (
        axiosError.response?.status == 401 &&
        axiosError.response?.data.emailNotConfirmed
      ) {
        if (axiosError.response?.data.emailNotConfirmed) {
          // Display email not confirmed modal
          setIsEmailNotConfirmedNotifModalOpen(true);
          setEmailToVerify(form.getValues("companyEmailOrUsername"));
        } else {
          form.setError("companyEmailOrUsername", {
            message: error?.response?.data?.message,
          });
          form.setError("password", {
            message: error?.response?.data?.message,
          });
        }
      } else if (
        axiosError.response?.status == 401 ||
        !axiosError.response?.data.emailNotConfirmed
      ) {
        if (axiosError.response?.data.emailNotConfirmed) {
          // Display email not confirmed modal
          setIsEmailNotConfirmedNotifModalOpen(true);
          setEmailToVerify(form.getValues("companyEmailOrUsername"));

          console.log("Login failed: ", error.response?.data.message);
        } else {
          form.setError("companyEmailOrUsername", {
            message: axiosError?.response?.data.message,
          });
          form.setError("password", {
            message: axiosError?.response?.data.message,
          });
        }
      } else if (
        axiosError.response?.status == 400 &&
        axiosError.response.data.incompleteRegistration
      ) {
        // redirect user to registration page
        toast.warning(axiosError.response?.data.message);
        const registrationDetails =
          axiosError.response?.data.registrationDetails;
        navigate(
          `/client/register-account?email=${registrationDetails.email}&companyType=${registrationDetails.companyType}`
        );
      } else {
        toast.error(`Login failed: ${error.message || "Unknown error"}`);
      }
    },
  });

  const onSubmit = (data: LoginFormValues) => {
    mutation.mutate(data);
  };

  // handler for opening the company type selection and company email registration dialog
  const handleCompanyAccountClassificationDialog = () => {
    dispatch(showClientRegisterDialog());
  };

  // handler for showing email not confirmed notification dialog
  const handleShowEmailNotConfirmedNotifModal = (emailToVerify: string) => {
    dispatch(hideClientRegisterDialog());
    setIsEmailNotConfirmedNotifModalOpen(true);
    setEmailToVerify(emailToVerify);
  };

  const handleOnResendEmail = () => {
    setIsEmailNotConfirmedNotifModalOpen(false);
    setIsClientEmailVerificationModalOpen(true);
  };

  return (
    <div className="relative">
      <Link to={"/"} className="absolute top-5 left-5">
        <div className="flex gap-x-2 items-center ">
          <PocketIcon className="text-primary" />

          <h3 className="text-2xl font-bold text-primary">Bilingual Jobs </h3>
        </div>
      </Link>
      <div>
        <div className="w-full h-[100vh] lg:grid lg:grid-cols-2">
          <div className="h-full w-full flex items-center justify-center">
            <div className="flex flex-col gap-5">
              <div className="grid gap-2 text-center">
                <h1 className="text-3xl font-bold">Employer Login</h1>
                <p className="text-balance text-muted-foreground">
                  Enter your username, email & password below to login to your
                  company account
                </p>
              </div>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="px-2">
                  <div className="grid gap-4">
                    {/* <div className="grid gap-2">
                    <FormField
                      name="username"
                      control={form.control}
                      render={({ field }) => (
                        <FormItem>
                          <Label>
                            Username{" "}
                            <span className="text-red-600 font-semibold">
                              *
                            </span>{" "}
                          </Label>
                          <FormControl>
                            <Input
                              placeholder="Enter your username"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage>
                            {form.formState.errors.username?.message}
                          </FormMessage>
                        </FormItem>
                      )}
                    />
                  </div> */}

                    <div className="grid gap-2">
                      <FormField
                        name="companyEmailOrUsername"
                        control={form.control}
                        render={({ field }) => (
                          <FormItem>
                            <Label>
                              Email or Username{" "}
                              <span className="text-red-600 font-semibold">
                                *
                              </span>{" "}
                            </Label>
                            <FormControl>
                              <Input
                                placeholder="Enter your email"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage>
                              {
                                form.formState.errors.companyEmailOrUsername
                                  ?.message
                              }
                            </FormMessage>
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="grid gap-2">
                      <FormField
                        name="password"
                        control={form.control}
                        render={({ field }) => {
                          const [showPassword, setShowPassword] =
                            useState(false);

                          const togglePasswordVisibility = () => {
                            setShowPassword((prev) => !prev);
                          };

                          return (
                            <FormItem>
                              <Label>
                                Password{" "}
                                <span className="text-red-600 font-semibold">
                                  *
                                </span>
                              </Label>
                              <FormControl>
                                <div className="relative">
                                  <Input
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Enter your password"
                                    {...field}
                                    className="pr-10" // Padding to prevent overlap with the icon
                                  />
                                  <button
                                    type="button"
                                    onClick={togglePasswordVisibility}
                                    className="absolute inset-y-0 right-2 flex items-center text-gray-500"
                                    aria-label="Toggle password visibility"
                                  >
                                    {showPassword ? (
                                      <Eye size={20} />
                                    ) : (
                                      <EyeOff size={20} />
                                    )}
                                  </button>
                                </div>
                              </FormControl>
                              <FormMessage>
                                {form.formState.errors.password?.message}
                              </FormMessage>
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
                          navigate("/forgot-password?returnUrl=client/login");
                        }}
                      >
                        <p className="text-sky-500 text-sm hover:underline">
                          Forgot Password?
                        </p>
                      </Button>
                    </div>

                    <Button type="submit" disabled={mutation.isPending}>
                      Login{" "}
                      <Spinner
                        show={mutation.isPending}
                        className="text-white"
                      />
                    </Button>

                    <div className="grid gap-5">
                      <Button
                        type="button"
                        className="w-full"
                        variant={"outline"}
                        onClick={handleCompanyAccountClassificationDialog}
                      >
                        Create Account
                      </Button>

                      {/* <div className="text-center text-sm">
              Need help?
              <Link to="#" className="text-secondary-foreground font-bold">
                &nbsp; Just click here
              </Link>
            </div> */}
                    </div>
                    {/* <Button variant="outline" className="w-full">
                  Login with Google
                </Button> */}
                  </div>
                </form>
              </Form>
              {/* <div className="mt-4 text-center text-sm">
                Don&apos;t have an account?{" "}
                <Link to="#" className="underline">
                  Sign up
                </Link>
              </div> */}
            </div>
          </div>
          <Showcase />
        </div>
        {/* <Footer /> */}
      </div>

      <CompanyAccountClassification
        isOpen={showClassification}
        onOpenChange={(val) =>
          val
            ? dispatch(showClientRegisterDialog())
            : dispatch(hideClientRegisterDialog())
        }
        onShowEmailNotConfirmedNotifModal={
          handleShowEmailNotConfirmedNotifModal
        }
      />

      <ClientEmailNotConfirmedNotificationModal
        isOpen={isEmailNotConfirmedNotifModalOpen}
        onOpenChange={setIsEmailNotConfirmedNotifModalOpen}
        emailToVerify={emailToVerify}
        onResendEmail={handleOnResendEmail}
      />

      <ClientEmailVerificationModalDialog
        isOpen={isClientEmailVerificationModalOpen}
        onOpenChange={setIsClientEmailVerificationModalOpen}
        emailToVerify={emailToVerify}
      />
      {isSuspendedDialogOpen && (
        <SuspendedDialog
          isOpen={isSuspendedDialogOpen}
          onOpenChange={setisSuspendedDialogOpen}
        />
      )}

      <ChatBot />
    </div>
  );
};

export default Login;
