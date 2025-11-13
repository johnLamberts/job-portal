import { z } from "zod";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router-dom";
import { emailVerification } from "@/services/client/clientRegistration";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import "react-toastify/dist/ReactToastify.css";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { PocketIcon } from "lucide-react";
import { useState } from "react";
type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onShowEmailNotConfirmedNotifModal: (emailToVerify: string) => void;
};

export const description =
  "A login page with two columns. The first column has the login form with email and password. There's a Forgot your passwork link and a link to sign up if you do not have an account. The second column has a cover image.";

export const iframeHeight = "800px";
export const containerClassName = "w-full h-full p-4 lg:p-0";

import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Form, FormMessage } from "@/components/ui/form";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { AxiosError } from "axios";
import { Spinner } from "@/components/ui/spinner";

// export default function CompanyAccountClassification() {
const CompanyAccountClassification: React.FC<Props> = ({
  isOpen,
  onOpenChange,
  onShowEmailNotConfirmedNotifModal,
}) => {
  const [currentPage, setCurrentPage] = useState();
  const [showClassification, setShowClassification] = useState(false);
  const [email, setEmail] = useState<string>("");
  const navigate = useNavigate();
  const [companyType, setcompanyType] = useState<string>(""); // State for storing the selected value

  // for modal
  const [showDiv, setShowDiv] = useState(true);

  const [showVerificationNotif, setShowVerificationNotif] = useState(false);

  // for company type selection
  // const [selectedCompanyType, setSelectedCompanyType] = useState("");

  const ClientRegisterFormSchema = z.object({
    companyType: z.string({ message: "Please select account type" }),
    // companyType: z.enum(["Hiring Company", "Recruitment Firm"], {
    //   required_error: "Please select account type.",
    // }),
    companyEmail: z.string().email("Please enter a valid email"),
  });

  type RegistrationFormValues = z.infer<typeof ClientRegisterFormSchema>;

  const form = useForm<RegistrationFormValues>({
    resolver: zodResolver(ClientRegisterFormSchema),
    defaultValues: {
      companyEmail: "",
    },
  });

  // functions
  const mutation = useMutation({
    mutationFn: (data: { email: string; companyType: string }) =>
      emailVerification(data.email, data.companyType),
    onSuccess: (response: any) => {
      toast.success(response.message);
      setShowDiv(false);
      setShowVerificationNotif(true);
    },
    onError: (
      error: AxiosError<{
        message: string;
        emailNotConfirmed?: boolean;
      }>
    ) => {
      if (
        error.response?.status == 401 &&
        error.response.data.emailNotConfirmed
      ) {
        onShowEmailNotConfirmedNotifModal(form.getValues("companyEmail"));
        toast.warning(error.response.data.message);
      } else {
        toast.error(`Registration failed. ${error.response?.data.message}`);
      }
    },
  });

  const resendEmail = (event: React.FormEvent) => {
    event.preventDefault();

    let _cType = localStorage.getItem("companyType") || "";
    let _email = localStorage.getItem("companyEmail") || "";
    setcompanyType(_cType);
    setEmail(_email);
    mutation.mutate({ companyType, email });
    console.log(_cType, _email);
  };

  const onSubmit = (data: RegistrationFormValues) => {
    // setShowDiv(false);
    // setShowSecondDiv(true);
    localStorage.setItem("companyEmail", data.companyEmail);
    localStorage.setItem("companyType", data.companyType);
    mutation.mutate({
      email: data.companyEmail,
      companyType: data.companyType,
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={(val) => onOpenChange(val)}>
      <DialogContent
        className="sm:max-w-[500px] max-w-fit"
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle className="text-lg font-bold flex items-center gap-3">
            <PocketIcon />
            Billingual Jobs{" "}
          </DialogTitle>
        </DialogHeader>

        <div className=" items-center p-10 justify-center">
          {showDiv && (
            <div>
              <div className="grid gap-2 mb-4 text-center">
                <i
                  className="fa fa-user-circle  text-primary "
                  style={{ fontSize: "100px" }}
                ></i>
                <h1 className="text-xl font-bold">Create new account</h1>
              </div>
              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(onSubmit)}
                  className="w-full max-w-xl mx-auto p-4 space-y-6 "
                >
                  <div className="flex flex-col gap-y-2">
                    <Label>Company Email</Label>

                    <Controller
                      name="companyEmail"
                      control={form.control}
                      render={({ field }) => (
                        <Input
                          type="text"
                          placeholder="yourcompany@gmail.com"
                          value={field.value}
                          onChange={field.onChange}
                        />
                      )}
                    />

                    <FormMessage>
                      {form.formState.errors.companyEmail?.message}
                    </FormMessage>
                  </div>

                  <div className="flex flex-col gap-y-2">
                    <Label>Choose Account Type</Label>{" "}
                    <Controller
                      name="companyType"
                      control={form.control}
                      render={({ field }) => (
                        <RadioGroup
                          onValueChange={(value) => field.onChange(value)}
                          value={field.value}
                          className="w-full max-w-xl mx-auto p-0 space-y-2"
                        >
                          <div className="cursor-pointer grid grid-cols-6 gap-0 w-full mt-0 border border-gray-300 p-4 shadow-lg shadow-gray-300 rounded-lg has-[:checked]:border-green-900 ..">
                            <div className="col-span-5 ...">
                              <div className="flex space-x-4 items-center">
                                <i
                                  className="fa fa-building-o text-primary "
                                  aria-hidden="true"
                                  style={{ fontSize: "28px" }}
                                ></i>
                                <h1 className=" font-semibold">
                                  I am Hiring Company
                                </h1>
                              </div>
                            </div>
                            <div className="col-span-1 ...">
                              <div
                                style={{
                                  display: "flex",
                                  flexDirection: "column",
                                  justifyContent: "flex-end",
                                }}
                              >
                                <RadioGroupItem value="Hiring Company" />
                              </div>
                            </div>
                          </div>

                          <div className="cursor-pointer grid grid-cols-6 gap-0 mt-0 border border-gray-300 shadow-lg shadow-gray-300 p-4 rounded-lg has-[:checked]:border-green-900 ..">
                            <div className="col-span-5 ...">
                              <div className="flex space-x-4 items-center">
                                <i
                                  className="fa fa-users text-primary "
                                  aria-hidden="true"
                                  style={{ fontSize: "28px" }}
                                ></i>
                                <h1 className="font-semibold">
                                  I am a Recruitment Firm
                                </h1>
                              </div>
                            </div>
                            <div className="col-span-1 ...">
                              <div
                                style={{
                                  display: "flex",
                                  flexDirection: "column",
                                  justifyContent: "flex-end",
                                }}
                              >
                                <RadioGroupItem value="Recruitment Firm" />
                              </div>
                            </div>
                          </div>
                        </RadioGroup>
                      )}
                    />
                    <FormMessage>
                      {form.formState.errors.companyType?.message}
                    </FormMessage>
                  </div>

                  <Button
                    className="w-full mt-4 text-md p-6"
                    type="submit"
                    disabled={mutation.isPending}
                  >
                    {mutation.isPending ? "Submitting..." : "Submit"}{" "}
                    <Spinner className="text-white" show={mutation.isPending} />
                  </Button>
                </form>
              </Form>
            </div>
          )}

          {showVerificationNotif && (
            <div className="grid gap-2 mb-4 text-center">
              <i
                className="fa fa-check-circle-o text-primary "
                style={{ fontSize: "100px" }}
              ></i>
              <h1 className="text-xl font-bold mb-2">Verify Your Email</h1>
              <hr></hr>
              <p className="text-sm mt-3">
                We have sent a verification link to your email address. Thank
                you!
              </p>
              {/* <Button className="w-full mt-4 text-md p-6" onClick={resendEmail}>
                Resend verification email
              </Button> */}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
export default CompanyAccountClassification;
