import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardFooter,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { _applicantAuthService } from "@/services/applicant/AuthService";
import { zodResolver } from "@hookform/resolvers/zod";
import { CardContent, CardHeader } from "@/components/ui/card";
import { useMutation, useQuery } from "@tanstack/react-query";
import { CheckCircle, ChevronLeft } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { AxiosError } from "axios";
import { Link, useNavigate } from "react-router-dom";
import { Spinner } from "@/components/ui/spinner";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { AccordionHeader } from "@radix-ui/react-accordion";
import {
  getApplicantSecurityQuestions,
  verifyApplicantSecurityQuestion,
} from "@/services/applicant/SecurityQuestionService";
import ComboboxSecurityQuestion from "@/applicants/shared/ComboBox/ComboboxSecurityQuestion";
import { IApplicantSecurityQuestion } from "@/models/adminModels/ISecurityQuestion";

type Props = {};

const ForgotPasswordFormSchema = z.object({
  email: z.string().email({ message: "Invalid email address" }),
});

const secQuestionFormSchema = z.object({
  answer: z.string(),
});

type ForgotPasswordFormType = z.infer<typeof ForgotPasswordFormSchema>;
type SecQuestionFormTyoe = z.infer<typeof secQuestionFormSchema>;

const ForgotPassword = (props: Props) => {
  const [isSent, setIsSent] = useState(false);
  const [currentQuestion, setCurrentQuestion] =
    useState<IApplicantSecurityQuestion>();
  const [incorrectCounter, setIncorrectAnswer] = useState<number>(0);
  const navigate = useNavigate();

  const {
    data: applicantSecurityQuestions,
    isSuccess,
    refetch,
    isFetching,
    error,
  } = useQuery({
    queryKey: ["applicant-security-questions"],
    queryFn: async () =>
      await getApplicantSecurityQuestions(emailForm.watch("email")),
    staleTime: Infinity,
    enabled: false,
    retry: 0,
  });

  const emailForm = useForm<ForgotPasswordFormType>({
    resolver: zodResolver(ForgotPasswordFormSchema),
    defaultValues: {
      email: undefined,
    },
  });

  const secQuestionForm = useForm<SecQuestionFormTyoe>({
    resolver: zodResolver(secQuestionFormSchema),
  });

  const mutation = useMutation({
    mutationFn: _applicantAuthService.forgotPassword,
    onSuccess: (data) => {
      toast.success(data.message);
      setIsSent(true);
    },
    onError: (
      error: AxiosError<{ errors: { code: string; description: string }[] }>,
    ) => {
      const errorData = error.response?.data;

      if (errorData?.errors) {
        const invalidTokenError = errorData.errors.find(
          (err) => err.code === "InvalidToken",
        );
        if (invalidTokenError) {
          toast.error(
            "Your reset link is invalid or expired. Please request a new one.",
          );
        } else {
          // Fallback for other errors
          toast.error(
            errorData.errors[0].description || "Something went wrong.",
          );
        }
      } else {
        toast.error("An unexpected error occurred.");
      }
    },
  });

  const forgotPasswordViaSecurityQuestion = useMutation({
    mutationFn: _applicantAuthService.forgotPasswordViaSecurityQuestions,
    onSuccess: (data) => {
      navigate(data.resetLink);
    },
    onError: (
      error: AxiosError<{ errors: { code: string; description: string }[] }>,
    ) => {
      const errorData = error.response?.data;

      if (errorData?.errors) {
        const invalidTokenError = errorData.errors.find(
          (err) => err.code === "InvalidToken",
        );
        if (invalidTokenError) {
          toast.error(
            "Your reset link is invalid or expired. Please request a new one.",
          );
        } else {
          // Fallback for other errors
          toast.error(
            errorData.errors[0].description || "Something went wrong.",
          );
        }
      } else {
        toast.error("An unexpected error occurred.");
      }
    },
  });

  const verifyApplicantSecurityQuestionMutation = useMutation({
    mutationFn: verifyApplicantSecurityQuestion,
    onSuccess: (data) => {
      // do something when success
      if (data) {
        // do something if true is returned
        forgotPasswordViaSecurityQuestion.mutate({
          email: emailForm.watch("email"),
        });
      } else {
        // do something if false is returned
        toast.error("Incorrect answer! Pls try again!");
        setCurrentQuestion(
          (prev) =>
            applicantSecurityQuestions?.filter(
              (asq) => !(asq.securityQuestionID === prev?.securityQuestionID),
            )[0],
        );
        setIncorrectAnswer((prev) => prev + 1);
      }
    },
    onError: (error) => {
      // do something when error
    },
  });

  const handleForgotPassword = (formData: ForgotPasswordFormType) => {
    mutation.mutate({ email: formData.email });
  };

  const handleGetSecurityQuestions = async () => {
    const res = await refetch();
    if (res.isSuccess) {
      setCurrentQuestion(res.data[Math.round(Math.random())]);
    }
    if (!res.isSuccess && (error as AxiosError)) {
      toast.error(error?.response.data);
    }
  };

  const handleVerifyApplicantSecurityQuestion = (data: SecQuestionFormTyoe) => {
    if (incorrectCounter > 1) {
      toast.error(
        "Sorry you have answered both security questions wrong! Pls choose other ways to recover your password.",
      );
      return;
    }
    verifyApplicantSecurityQuestionMutation.mutate({
      email: emailForm.watch("email"),
      securityQuestionID: currentQuestion?.securityQuestionID!,
      answer: data.answer,
    });
  };

  return (
    <div className=" flex justify-center items-center mt-10">
      {!isSent ? (
        <Card>
          <CardContent className="w-[550px]">
            <CardTitle className="text-lg font-medium mt-4">
              Forgot Password
            </CardTitle>
            <Accordion
              type="single"
              collapsible
              defaultValue="1"
              onValueChange={() => {
                emailForm.reset();
                emailForm.clearErrors();
              }}
            >
              <AccordionItem value="1">
                <AccordionTrigger>Via Email</AccordionTrigger>
                <AccordionContent>
                  <AccordionHeader className="text-sm mb-2">
                    Enter your email and a password reset link will be sent.
                  </AccordionHeader>

                  <form onSubmit={emailForm.handleSubmit(handleForgotPassword)}>
                    <div className="flex flex-col gap-y-2">
                      <div className="flex gap-1">
                        <div className="flex flex-col w-full gap-1">
                          <Controller
                            name="email"
                            control={emailForm.control}
                            render={({ field }) => (
                              <Input
                                type="text"
                                {...field}
                                placeholder="Email"
                              />
                            )}
                          />
                          <p className="text-destructive text-sm">
                            {emailForm.formState.errors.email?.message}
                          </p>
                        </div>

                        <Button disabled={mutation.isPending}>
                          Submit <Spinner show={mutation.isPending} />
                        </Button>
                      </div>
                    </div>
                  </form>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="2">
                <AccordionTrigger>Via Security Questions</AccordionTrigger>
                {!isSuccess ? (
                  <AccordionContent>
                    <form
                      onSubmit={emailForm.handleSubmit(
                        handleGetSecurityQuestions,
                      )}
                    >
                      <div className="flex flex-col gap-y-2">
                        <div className="flex gap-1">
                          <div className="flex flex-col w-full gap-1">
                            <Controller
                              name="email"
                              control={emailForm.control}
                              render={({ field }) => (
                                <Input
                                  type="text"
                                  {...field}
                                  placeholder="Email"
                                />
                              )}
                            />
                            <p className="text-destructive text-sm">
                              {emailForm.formState.errors.email?.message}
                            </p>
                          </div>

                          <Button disabled={isFetching}>
                            Submit <Spinner show={isFetching} />
                          </Button>
                        </div>
                      </div>
                    </form>
                  </AccordionContent>
                ) : (
                  <AccordionContent>
                    <form
                      onSubmit={secQuestionForm.handleSubmit(
                        handleVerifyApplicantSecurityQuestion,
                      )}
                    >
                      <div className="flex flex-col gap-y-2">
                        <div className="flex flex-col gap-2">
                          <div className="flex flex-col w-full gap-2">
                            <ComboboxSecurityQuestion
                              value={currentQuestion?.securityQuestion.id}
                              selectedValues={[]}
                              disabled
                            />
                            <div className="flex flex-col w-full gap-1">
                              <Controller
                                name="answer"
                                control={secQuestionForm.control}
                                render={({ field }) => (
                                  <Input
                                    type="text"
                                    {...field}
                                    placeholder="Your answer..."
                                  />
                                )}
                              />
                              <p className="text-destructive text-sm">
                                {emailForm.formState.errors.email?.message}
                              </p>
                            </div>
                          </div>

                          <Button
                            disabled={
                              verifyApplicantSecurityQuestionMutation.isPending
                            }
                          >
                            Submit {/* <Spinner */}
                            {/*   show={ */}
                            {/*     verifyApplicantSecurityQuestionMutation.isPending */}
                            {/*   } */}
                            {/* /> */}
                          </Button>
                        </div>
                      </div>
                    </form>
                  </AccordionContent>
                )}
              </AccordionItem>
            </Accordion>
          </CardContent>
        </Card>
      ) : (
        <Card className="">
          <CardHeader>
            <div className="grid gap-2 text-center">
              <CheckCircle className="mx-auto text-green-500 w-24 h-24" />
            </div>
            <div className="grid gap-2 text-center">
              <h1 className="text-xl font-bold">
                Reset Password Link was sent to your email.
              </h1>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-gray-600 text-center">
              <p>
                Please check your email and click the reset password link to
                reset your password.
              </p>
            </div>
            <div className="text-center mt-6">
              <Link to={"/"}>
                <Button>
                  <ChevronLeft /> Back to Home
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ForgotPassword;
