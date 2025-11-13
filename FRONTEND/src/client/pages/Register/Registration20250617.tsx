import React, { useEffect, useMemo, useState } from "react";
import FormProgressBar from "@/client/shared/Progressbar";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { Card, CardContent } from "@/components/ui/card";
import { useNavigate, useSearchParams } from "react-router-dom";
import ComboBoxCountry from "@/client/shared/ComboBoxCountry";
import ComboBoxIndustry from "@/client/shared/ComboBoxIndustry";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import ForeignMapPin from "@/assets/ForeignMapPin.svg";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ComboBoxPhoneCode } from "@/applicants/shared/ComboBox/ComboBoxPhoneCode";
import {
  Building,
  Eye,
  EyeOff,
  Mail,
  MapPin,
  Phone,
  Users,
} from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { ClientRegistrationData } from "@/models/clientModels/Client";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { useMutation } from "@tanstack/react-query";
import { registerClient } from "@/services/client/clientRegistration";
import { toast } from "sonner";
import { AxiosError } from "axios";
import { SelectGroup } from "@radix-ui/react-select";
import BasicTextEditor from "@/applicants/shared/BasicTextEditor/BasicTextEditor";
import DOMPurify from "dompurify";
import { useBadgeStore } from "@/client/hooks/useBadgeStore";
import TermsAndConditionDialog from "@/client/shared/TermsAndConditionDialog";
export const description =
  "A login page with two columns. The first column has the login form with email and password. There's a Forgot your passwork link and a link to sign up if you do not have an account. The second column has a cover image.";

export const iframeHeight = "800px";

export const containerClassName = "w-full h-full p-4 lg:p-0";

const Step1BaseSchema = z.object({
  companyName: z.string().nonempty("Please enter company name"),
  // companyForeignName: z
  //   .string()
  //   .min(1, "Please enter the company foreign name"), //Added by
  companyForeignName: z.string().optional(), //Added by jcstreeter
  industry: z.string(),
  country: z.string().min(1, "Country is required."),
  companyType: z.string(),
  companyEmail: z
    .string()
    .regex(
      /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,10}$/,
      "Please enter a valid email"
    ),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters long")
    .regex(/[A-Z]/, "Must include uppercase letter")
    .regex(/[a-z]/, "Must include lowercase letter")
    .regex(/[0-9]/, "Must include number"),
  confirmPassword: z.string(),
  personInCharge: z.string().nonempty("Please enter person in-charge"),
  countryCode: z
    .string()
    .regex(/\+\d{1,3}/, "Invalid country code format (e.g., +1, +44)"),
  phoneNumber: z
    .string()
    .regex(/\d{7,15}/, "Invalid phone number (7-15 digits)"),
  howDoTheyKnowAboutBJP: z.string().optional(),
});
//   .refine((data) => data.password === data.confirmPassword, {
//     message: "Passwords do not match",
//     path: ["confirmPassword"],
//   });

const Step1Schema = Step1BaseSchema.refine(
  (data) => data.password === data.confirmPassword,
  {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  }
);

const Step2Schema = z.object({
  companyDetails: z.string().optional(),
  companySize: z.string().min(1, "Please select the company size"),
  companyAddress: z.string().min(1, "Please enter the company address"),
  // companyForeignAddress: z
  //   .string()
  //   .min(1, "Please enter the company foreign address"), //Added by
  companyForeignAddress: z.string().optional(), //Added by jcstreeter
  landline: z
    .string({
      required_error: "Phone or landline number is required",
    })
    .min(7, "Number must be at least 7 digits")
    .max(15, "Number must be at most 15 digits")
    .regex(/^\+?\d{7,15}$/, "Invalid phone or landline number"),
  companyWebsite: z
    .string()
    .refine(
      (val) =>
        val === "" ||
        /^(https?:\/\/)?([a-z0-9-]+\.)+[a-z]{2,6}(\/[^\s]*)?$/.test(val),
      { message: "Invalid Format" }
    )
    .optional(),
});

const Step3Schema = z.object({
  companyProfileLogo: z.any().optional(),
  companyCoverPhoto: z.any().optional(),
});

const Step4Schema = z.object({
  tinPath: z.any().optional(),
  businessPermitPath: z.any().optional(),
  poeaFilePath: z.any().optional(),
});

const Step5Schema = z.object({
  agreeToTerms: z.literal(true, {
    errorMap: () => ({ message: "You must agree to the terms" }),
  }),
});

const steps = [
  "Create Account",
  "Company Information",
  "Upload Banners",
  "Verification Document",
  "Preview",
];

const FullFormSchema = Step1BaseSchema.merge(Step2Schema)
  .merge(Step3Schema)
  .merge(Step4Schema)
  .merge(Step5Schema)
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });
export type FormValues = z.infer<typeof FullFormSchema>;

const RegisterForm = () => {
  const [loading, setLoading] = useState(false);
  const [isAgreed, setIsAgreed] = useState(false);
  const [isTermsAndConditionsOpen, setisTermsAndConditionsOpen] =
    useState<boolean>(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [avatarFile, setAvatarFile] = useState<File | undefined>(undefined);
  const [avatarPhoto, setAvatarPhoto] = useState<string>(
    "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png"
  ); // Dynamic file inputs

  const [coverPhotoFile, setCoverPhotoFile] = useState<File | undefined>(
    undefined
  );
  const [coverPhoto, setCoverPhoto] = useState<string>(
    "https://oakwood.edu/wp-content/uploads/et_temp/placeholder-1-5972_1080x675.png"
  ); // Dynamic file inputs
  const { afterRegisterBadge, setAfterRegisterBadge } = useBadgeStore();
  const companyEmail = searchParams.get("email");
  const companyType = searchParams.get("companyType");
  const [currentStep, setCurrentStep] = useState(1);
  const currentSchema = useMemo(() => {
    return currentStep === 1
      ? Step1Schema
      : currentStep === 2
      ? Step2Schema
      : currentStep === 3
      ? Step3Schema
      : currentStep === 4
      ? Step4Schema
      : Step5Schema;
  }, [currentStep]);

  const methods = useForm<FormValues>({
    resolver: zodResolver(currentSchema),
    mode: "onTouched",
  });

  const {
    register,
    handleSubmit,
    trigger,
    formState: { errors },
    control,
    setValue,
    getValues,
  } = methods;

  useEffect(() => {
    if (companyEmail && companyType) {
      methods.setValue("companyEmail", companyEmail.trim());
      methods.setValue("companyType", companyType.trim());
    }
  }, []);

  const onSubmit = (data: any) => {
    const details: ClientRegistrationData = {
      companyName: methods.getValues("companyName"),
      companyForeignName: methods.getValues("companyForeignName"), //
      industry: methods.getValues("industry"),
      country: methods.getValues("country"),
      companyType: methods.getValues("companyType"),
      companyEmail: methods.getValues("companyEmail"),
      password: methods.getValues("password"),
      confirmPassword: methods.getValues("confirmPassword"),
      personInCharge: methods.getValues("personInCharge"),
      phoneNumber: methods.getValues("phoneNumber"),
      countryCode: methods.getValues("countryCode"),
      companyDetails: methods.getValues("companyDetails"),
      companySize: methods.getValues("companySize"),
      companyAddress: methods.getValues("companyAddress"),
      companyForeignAddress: methods.getValues("companyForeignAddress"), //added
      landline: methods.getValues("landline"),
      companyWebsite: methods.getValues("companyWebsite"),
      uploadedProfileLogo: methods.getValues("companyProfileLogo"),
      uploadedCoverPhoto: methods.getValues("companyCoverPhoto"),
      uploadedTinFile: methods.getValues("tinPath"),
      uploadedBusinessPermitFile: methods.getValues("businessPermitPath"),
      howDoTheyKnowAboutBJP: methods.getValues("howDoTheyKnowAboutBJP"),
      uploadedPoeaFile: methods.getValues("poeaFilePath"),
    };
    console.log(details);
    mutation.mutate(details);
  };

  const mutation = useMutation({
    mutationFn: registerClient,
    onMutate: () => setLoading(true),
    onSuccess: (response) => {
      toast.success(response.message);
      setAfterRegisterBadge(true);
      navigate("/client/registration-status");
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.error(
        `Verification failed: ${error.response?.data || "Unknown error"}`
      );
    },
    onSettled: () => setLoading(false),
  });

  const handleFileChangeProfile = (file: File | undefined) => {
    setAvatarFile(file);
    methods.setValue("companyProfileLogo", file);
  };
  const handleFileChangeCover = (file: File | undefined) => {
    methods.setValue("companyCoverPhoto", file);
  };
  const handleFileChangeTin = (file: File | undefined) => {
    methods.setValue("tinPath", file);
  };
  const handleFileChangebusinessPermit = (file: File | undefined) => {
    methods.setValue("businessPermitPath", file);
  };
  const handleFileChangepoeaPath = (file: File | undefined) => {
    methods.setValue("poeaFilePath", file);
  };

  const handleNext = async () => {
    const valid = await trigger();
    if (valid) setCurrentStep((prev) => prev + 1);
  };
  const rawHtml = methods.getValues("companyDetails") || "";
  const handleBack = () => setCurrentStep((prev) => Math.max(prev - 1, 1));

  useEffect(() => {
    if (isAgreed) {
      methods.setValue("agreeToTerms", isAgreed);
    }
  }, [isAgreed]);
  return (
    <div className="w-full lg:grid l g:min-h-[600px] lg:grid-cols-1 xl:min-h-[800px]">
      <div className="flex items-center justify-center py-12 ">
        <Card className="mx-auto grid md:w-[50%] gap-6">
          <FormProgressBar currentStep={currentStep} />
          <CardContent>
            <Form {...methods}>
              <form
                onSubmit={handleSubmit(onSubmit)}
                className="px-2"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && currentStep < steps.length) {
                    e.preventDefault(); // prevent premature submit
                    handleNext();
                  }
                }}
              >
                {currentStep === 1 && (
                  <div className="grid gap-4">
                    <div className="grid gap-2">
                      <FormField
                        name="companyName"
                        control={control}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              Company Name{" "}
                              <span className="text-red-600 font-semibold">
                                *
                              </span>
                            </FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Company Name"
                                className="bg-white"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage>
                              {errors.companyName?.message}
                            </FormMessage>
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="grid gap-2">
                      <FormField
                        name="companyForeignName" //
                        control={control}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              Company Name in Foreign Language{" "}
                              {/* <span className="text-red-600 font-semibold">
                                *
                              </span> */}
                            </FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Company Foreign Name"
                                className="bg-white"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage>
                              {errors.companyForeignName?.message}
                            </FormMessage>
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="grid gap-2">
                        <FormField
                          name="industry"
                          control={control}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>
                                Industry{" "}
                                <span className="text-red-600 font-semibold">
                                  *
                                </span>
                              </FormLabel>
                              <ComboBoxIndustry
                                onSelectedIndustry={(v) => field.onChange(v)}
                                value={field.value}
                                className="border-input text-foreground"
                                selectedIndustries={[]}
                                disabled={false}
                              />
                              <FormMessage>
                                {errors.industry?.message}
                              </FormMessage>
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="grid gap-2">
                        <FormField
                          name="country"
                          control={control}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>
                                Country{" "}
                                <span className="text-red-600 font-semibold">
                                  *
                                </span>
                              </FormLabel>
                              <ComboBoxCountry
                                onSelectCountry={(v) => field.onChange(v)}
                                value={field.value}
                                className="border-input text-foreground"
                                selectedCountries={[]}
                                disabled={false}
                              />
                              <FormMessage>
                                {errors.country?.message}
                              </FormMessage>
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                    <FormField
                      name="companyType"
                      control={control}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Company Type</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              readOnly
                              className="bg-[#e6e7e8] font-medium"
                            />
                          </FormControl>
                          <FormMessage>
                            {errors.companyType?.message}
                          </FormMessage>
                        </FormItem>
                      )}
                    />

                    <FormField
                      name="personInCharge"
                      control={control}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Person In-Charge{" "}
                            <span className="text-red-600 font-semibold">
                              *
                            </span>
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder="person in-charge"
                              className="bg-white"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage>
                            {errors.personInCharge?.message}
                          </FormMessage>
                        </FormItem>
                      )}
                    />

                    <div className="grid gap-2">
                      <FormLabel>
                        Phone No:{" "}
                        <span className="text-red-600 font-semibold">*</span>
                      </FormLabel>
                      <div className="grid grid-cols-phone-field-grid gap-3 items-start">
                        <Controller
                          name="countryCode"
                          control={control}
                          render={({ field }) => (
                            <div>
                              <ComboBoxPhoneCode
                                value={field.value}
                                onSelectCode={(v) => field.onChange(v)}
                              />
                              <FormMessage className="mt-2">
                                {errors.countryCode?.message}
                              </FormMessage>
                            </div>
                          )}
                        />
                        <div>
                          <Controller
                            name="phoneNumber"
                            control={control}
                            render={({ field }) => (
                              <Input
                                placeholder="Phone No."
                                {...field}
                                onKeyDown={(e) => {
                                  const input = e.currentTarget;
                                  if (
                                    input.value.length >= 15 &&
                                    ![
                                      "Backspace",
                                      "Delete",
                                      "ArrowLeft",
                                      "ArrowRight",
                                    ].includes(e.key)
                                  ) {
                                    e.preventDefault();
                                  }
                                }}
                                onInput={(e) => {
                                  const input = e.target as HTMLInputElement;
                                  input.value = input.value.replace(
                                    /[^\d]/g,
                                    ""
                                  );
                                }}
                              />
                            )}
                          />
                          <FormMessage className="mt-2">
                            {errors.phoneNumber?.message}
                          </FormMessage>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-2">
                      <Label htmlFor="phoneNo">
                        How did you know about this website? (optional)
                      </Label>
                      <div className="flex items-center gap-2">
                        <Controller
                          name="howDoTheyKnowAboutBJP"
                          control={control}
                          render={({ field }) => (
                            <Select
                              value={field.value}
                              onValueChange={field.onChange}
                            >
                              <SelectTrigger className="w-[50%]">
                                <SelectValue
                                  placeholder=""
                                  className="bg-white"
                                />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Google Search">
                                  Google Search
                                </SelectItem>
                                <SelectItem value="Direct Url">
                                  Direct URL
                                </SelectItem>
                                <SelectItem value="Referral">
                                  Referral
                                </SelectItem>
                                <SelectItem value="Social Media">
                                  Social Media
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          )}
                        />
                      </div>
                    </div>
                    <FormField
                      name="companyEmail"
                      control={control}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Company Email</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              readOnly
                              className="bg-[#e6e7e8] font-medium"
                            />
                          </FormControl>
                          <FormMessage>
                            {errors.companyEmail?.message}
                          </FormMessage>
                        </FormItem>
                      )}
                    />
                    <FormField
                      name="password"
                      control={control}
                      render={({ field }) => {
                        const [showPassword, setShowPassword] = useState(false);
                        return (
                          <FormItem>
                            <FormLabel>
                              Password{" "}
                              <span className="text-red-600 font-semibold">
                                *
                              </span>
                            </FormLabel>
                            <FormControl>
                              <div className="relative">
                                <Input
                                  {...field}
                                  type={showPassword ? "text" : "password"}
                                  placeholder="Enter your password"
                                  className="pr-10 bg-white"
                                />
                                <button
                                  type="button"
                                  onClick={() => setShowPassword((p) => !p)}
                                  className="absolute inset-y-0 right-2 flex items-center text-gray-500"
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
                              {errors.password?.message}
                            </FormMessage>
                          </FormItem>
                        );
                      }}
                    />

                    <FormField
                      name="confirmPassword"
                      control={control}
                      render={({ field }) => {
                        const [showPassword, setShowPassword] = useState(false);
                        return (
                          <FormItem>
                            <FormLabel>
                              Confirm Password{" "}
                              <span className="text-red-600 font-semibold">
                                *
                              </span>
                            </FormLabel>
                            <FormControl>
                              <div className="relative">
                                <Input
                                  {...field}
                                  type={showPassword ? "text" : "password"}
                                  placeholder="Confirm password"
                                  className="pr-10 bg-white"
                                />
                                <button
                                  type="button"
                                  onClick={() => setShowPassword((p) => !p)}
                                  className="absolute inset-y-0 right-2 flex items-center text-gray-500"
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
                              {errors.confirmPassword?.message}
                            </FormMessage>
                          </FormItem>
                        );
                      }}
                    />
                  </div>
                )}

                {currentStep === 2 && (
                  <div className="grid gap-4">
                    <div className="grid gap-2">
                      <FormField
                        name="companyDetails" //
                        control={control}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              Company Information/Description (optional)
                            </FormLabel>
                            <FormControl>
                              <BasicTextEditor
                                editorVal={methods.watch("companyDetails")!}
                                valSetter={(val: string) => {
                                  methods.setValue("companyDetails", val);
                                }}
                                onPaste={(e: React.ClipboardEvent) => {
                                  if (e.clipboardData.files.length > 0) {
                                    e.preventDefault();
                                    return;
                                  }
                                  const html =
                                    e.clipboardData.getData("text/html");
                                  if (html && html.includes("img")) {
                                    e.preventDefault();
                                  }
                                }}
                                onKeyDown={(
                                  e: React.KeyboardEvent<HTMLDivElement>
                                ) => {
                                  if (e.key === "Enter") {
                                    e.stopPropagation(); // prevent bubbling to form submit
                                    // If you want Shift+Enter for new line:
                                    // if (!e.shiftKey) e.preventDefault();
                                    // Or just let default insert a new line
                                  }
                                }}
                              />
                            </FormControl>
                            <FormMessage>
                              {errors.companyDetails?.message}
                            </FormMessage>
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="grid gap-2">
                      <FormField
                        name="companySize"
                        control={control}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              No. of Employees
                              <span className="text-red-600 font-semibold">
                                *
                              </span>
                            </FormLabel>
                            <FormControl>
                              <Select
                                defaultValue={field.value}
                                onValueChange={(val) =>
                                  methods.setValue("companySize", val)
                                }
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Select no. of employees here..." />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectGroup>
                                    <SelectItem value="10-below">
                                      10 below
                                    </SelectItem>
                                    <SelectItem value="50-below">
                                      50 below
                                    </SelectItem>
                                    <SelectItem value="100-below">
                                      100 below
                                    </SelectItem>
                                    <SelectItem value="500-below">
                                      500 below
                                    </SelectItem>
                                    <SelectItem value="1000-below">
                                      1000 below
                                    </SelectItem>
                                    <SelectItem value="1000-above">
                                      1000 above
                                    </SelectItem>
                                  </SelectGroup>
                                </SelectContent>
                              </Select>
                            </FormControl>
                            <FormMessage>
                              {errors.companySize?.message}
                            </FormMessage>
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="grid gap-2">
                      <FormField
                        name="companyAddress"
                        control={control}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              Company Address{" "}
                              {/* <span className="text-red-600 font-semibold">
                                *
                              </span>{" "} */}
                            </FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Enter company address"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage>
                              {errors.companyAddress?.message}
                            </FormMessage>
                          </FormItem>
                        )}
                      />
                      <FormField
                        name="companyForeignAddress"
                        control={control} //
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              Company Address in Foreign Language{" "}
                              {/* <span className="text-red-600 font-semibold">
                                *
                              </span>{" "} */}
                            </FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Enter Company Foreign Address"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage>
                              {errors.companyForeignAddress?.message}
                            </FormMessage>
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="grid gap-2">
                        <FormField
                          name="landline"
                          control={control}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>
                                Company Contact Number{" "}
                                <span className="text-red-600 font-semibold">
                                  *
                                </span>{" "}
                              </FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="Enter company landline"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage>
                                {errors.landline?.message}
                              </FormMessage>
                            </FormItem>
                          )}
                        />
                      </div>

                      <div className="grid gap-2">
                        <FormField
                          name="companyWebsite"
                          control={control}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Company Website (optional)</FormLabel>
                              <FormControl>
                                <Input
                                  pattern="^(https?:\/\/)?([a-z0-9-]+\.)+[a-z]{2,6}(\/[^\s]*)?$"
                                  placeholder="Enter company website"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage>
                                {errors.companyWebsite?.message}
                              </FormMessage>
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {currentStep === 3 && (
                  <div className="space-y-4">
                    <div className="flex flex-col gap-4 ">
                      <div className="flex flex-col items-center gap-4">
                        <div className="rounded-full overflow-hidden border-2 border-green-800 p-2 h-fit w-fit">
                          <img
                            src={avatarPhoto}
                            alt=""
                            className="h-28 w-28 rounded-full"
                          />
                        </div>
                        <div className="flex flex-col gap-2 items-center">
                          <FormField
                            name="companyProfileLogo"
                            control={control}
                            render={() => (
                              <FormItem className="flex flex-col gap-2 items-center">
                                <FormLabel className="">
                                  Company Profile Photo (optional)
                                </FormLabel>
                                <div className="max-w-[350px] flex items-center gap-2 ">
                                  {!methods.watch("companyProfileLogo") ? (
                                    <FormControl>
                                      <Input
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) => {
                                          const file = e.target.files?.[0];
                                          if (file)
                                            (file as any).fileType =
                                              "PROFILE PHOTO";
                                          setAvatarPhoto(
                                            URL.createObjectURL(
                                              e.target.files![0]
                                            )
                                          );
                                          handleFileChangeProfile(file);
                                        }}
                                      />
                                    </FormControl>
                                  ) : (
                                    <div className="w-[80%] line-clamp-1">
                                      {methods.watch("companyProfileLogo").name}{" "}
                                    </div>
                                  )}

                                  <Button
                                    type="button"
                                    className={
                                      methods.watch("companyProfileLogo") !=
                                      undefined
                                        ? "block"
                                        : "hidden"
                                    }
                                    variant="outline"
                                    onClick={() => {
                                      handleFileChangeProfile(undefined);
                                      URL.revokeObjectURL(avatarPhoto);
                                      setAvatarPhoto(
                                        "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png"
                                      );
                                    }}
                                  >
                                    Clear
                                  </Button>
                                </div>
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>
                    </div>
                    <Separator orientation="horizontal" />

                    <div className="flex flex-col gap-4">
                      <div className="flex flex-col items-center gap-4">
                        <div className="rounded-sm overflow-hidden border-2 border-green-800 p-2 h-fit w-full">
                          {/* <img
                            src={coverPhoto}
                            alt=""
                            className="h-[120px] w-full rounded-sm "
                          /> */}
                          <div
                            className="w-full h-[120px] bg-center bg-cover rounded-md relative border-b border-border flex justify-center items-center"
                            style={{
                              backgroundImage:
                                methods.getValues("companyCoverPhoto") != null
                                  ? `url('${URL.createObjectURL(
                                      methods.getValues("companyCoverPhoto")
                                    )}')`
                                  : "",
                            }}
                          ></div>
                        </div>
                        <div className="flex flex-col gap-2 items-center">
                          <FormField
                            name="companyCoverPhoto"
                            control={control}
                            render={({ field }) => (
                              <FormItem className="flex flex-col gap-2 items-center">
                                <FormLabel>
                                  Company Cover Photo (optional)
                                </FormLabel>
                                <div className="flex items-center gap-2">
                                  {!methods.watch("companyCoverPhoto") ? (
                                    <FormControl>
                                      <Input
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) => {
                                          const file = e.target.files?.[0];
                                          if (file)
                                            (file as any).fileType =
                                              "COVER PHOTO";
                                          setCoverPhoto(
                                            URL.createObjectURL(
                                              e.target.files![0]
                                            )
                                          );
                                          handleFileChangeCover(file);
                                        }}
                                      />
                                    </FormControl>
                                  ) : (
                                    <div className="line-clamp-1 text-center">
                                      {methods.watch("companyCoverPhoto").name}{" "}
                                    </div>
                                  )}

                                  <Button
                                    type="button"
                                    className={
                                      methods.watch("companyCoverPhoto") !=
                                      undefined
                                        ? "block"
                                        : "hidden"
                                    }
                                    variant={"outline"}
                                    onClick={() => {
                                      handleFileChangeCover(undefined);
                                      URL.revokeObjectURL(coverPhoto);
                                      setCoverPhoto(
                                        "https://oakwood.edu/wp-content/uploads/et_temp/placeholder-1-5972_1080x675.png"
                                      );
                                    }}
                                  >
                                    Clear
                                  </Button>
                                </div>
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>
                    </div>
                    {/* <div className="grid gap-2">
                                            <FormField
                                                name="companyCoverPhoto"
                                                control={control}
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel>
                                                            Company Cover Photo (optional)
                                                        </FormLabel>
                                                        <FormControl>
                                                            <Input
                                                                type="file"
                                                                accept="image/*"
                                                                onChange={(e) => {
                                                                    const file = e.target.files?.[0];
                                                                    if (file) (file as any).fileType = "COVER PHOTO";
                                                                    handleFileChangeCover(file);
                                                                }}
                                                            />
                                                        </FormControl>
                                                    </FormItem>
                                                )}
                                            />
                                            <span>
                                                {methods.getValues("companyCoverPhoto") instanceof File
                                                    ? methods.getValues("companyCoverPhoto").name
                                                    : ""}
                                            </span>
                                        </div> */}
                  </div>
                )}

                {currentStep === 4 && (
                  <div className="grid gap-4">
                    {methods.getValues("country") === "Philippines" ? (
                      <>
                        <div className="grid gap-2">
                          <FormField
                            name="tinPath"
                            control={control}
                            render={() => (
                              <FormItem>
                                <FormLabel>BIR 2303 (optional)</FormLabel>
                                <FormControl>
                                  <Input
                                    type="file"
                                    accept=".pdf,.doc,.docx,.jpg,.png"
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      if (file) (file as any).fileType = "TIN";
                                      handleFileChangeTin(file);
                                    }}
                                  />
                                </FormControl>
                              </FormItem>
                            )}
                          />
                          <span>
                            {methods.getValues("tinPath") instanceof File
                              ? methods.getValues("tinPath").name
                              : ""}
                          </span>
                        </div>

                        <div className="grid gap-2">
                          <FormField
                            name="businessPermitPath"
                            control={control}
                            render={() => (
                              <FormItem>
                                <FormLabel>
                                  Business Permit (optional)
                                </FormLabel>
                                <FormControl>
                                  <Input
                                    type="file"
                                    accept=".pdf,.doc,.docx,.jpg,.png"
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      if (file)
                                        (file as any).fileType =
                                          "BUSINESS PERMIT";
                                      handleFileChangebusinessPermit(file);
                                    }}
                                  />
                                </FormControl>
                              </FormItem>
                            )}
                          />
                          <span>
                            {methods.getValues("businessPermitPath") instanceof
                            File
                              ? methods.getValues("businessPermitPath").name
                              : ""}
                          </span>
                        </div>

                        {methods.getValues("companyType") ===
                          "Recruitment Firm" && (
                          <div className="grid gap-2">
                            <FormField
                              name="poeaFilePath"
                              control={control}
                              render={() => (
                                <FormItem>
                                  <FormLabel>DOLE/POEA</FormLabel>
                                  <FormControl>
                                    <Input
                                      type="file"
                                      accept=".pdf,.doc,.docx,.jpg,.png"
                                      onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (file)
                                          (file as any).fileType = "POEA";
                                        handleFileChangepoeaPath(file);
                                      }}
                                    />
                                  </FormControl>
                                </FormItem>
                              )}
                            />
                            <span>
                              {methods.getValues("poeaFilePath") instanceof File
                                ? methods.getValues("poeaFilePath").name
                                : ""}
                            </span>
                          </div>
                        )}
                      </>
                    ) : (
                      <h2 className="text-xl text-center text-muted-foreground">
                        Clients residing outside the Philippines are not
                        required to upload a Verification Document. Please
                        contact our administrator to proceed with account
                        verification.
                      </h2>
                    )}
                  </div>
                )}

                {currentStep === 5 && (
                  <div className="grid gap-4">
                    <div className="grid gap-2">
                      <ScrollArea
                        className="h-[calc(70vh-85px)] bg-background border border-border rounded-md shadow-sm"
                        viewportRef={null}
                      >
                        <div className="rounded-sm overflow-hidden border-2 border-green-800 p-2 h-fit w-full">
                          <div
                            className="w-full h-[120px] bg-center bg-cover rounded-md relative border-b border-border flex justify-center items-center"
                            style={{
                              backgroundImage:
                                methods.getValues("companyCoverPhoto") != null
                                  ? `url('${URL.createObjectURL(
                                      methods.getValues("companyCoverPhoto")
                                    )}')`
                                  : "",
                            }}
                          ></div>
                        </div>

                        <div className="flex items-center gap-4 p-4">
                          <Avatar
                            style={{ width: "65px", height: "65px" }}
                            className="cursor-pointer relative"
                          >
                            <AvatarImage
                              src={
                                methods.getValues("companyProfileLogo") &&
                                URL.createObjectURL(
                                  methods.getValues("companyProfileLogo")
                                )
                              }
                              // className="w-auto h-auto"
                            />
                            <AvatarFallback>AD</AvatarFallback>
                          </Avatar>
                          <div className="flex gap-2 items-center sticky top-0 z-30">
                            <div className="flex flex-col">
                              <div className="flex gap-x-2">
                                <h3 className="text-2xl font-bold text-foreground ">
                                  {methods.getValues("companyName")}
                                  <br />
                                  {methods.getValues("companyForeignName") && (
                                    <span>
                                      ({methods.getValues("companyForeignName")}
                                      )
                                    </span>
                                  )}
                                </h3>
                              </div>
                            </div>
                          </div>
                        </div>
                        <Separator className="my-1" />
                        <div className="flex flex-col gap-y-4 p-4">
                          <section className="flex flex-col gap-y-4">
                            <div className="flex justify-between items-start ">
                              <div className="flex w-[70%] justify-between">
                                {/* Company Information */}
                                <div className="flex flex-col gap-y-3">
                                  <div className="flex gap-x-2 items-center">
                                    <MapPin />
                                    <p className="font-semibold">
                                      {methods.getValues("companyAddress")}
                                    </p>
                                  </div>
                                  <div className="flex gap-x-2 items-center">
                                    <img
                                      src={ForeignMapPin}
                                      style={{ height: 25, width: 25 }}
                                    />
                                    {methods.getValues(
                                      "companyForeignAddress"
                                    ) && (
                                      <span>
                                        (
                                        {methods.getValues(
                                          "companyForeignAddress"
                                        )}
                                        )
                                      </span>
                                    )}
                                  </div>
                                  <div className="flex gap-x-2 items-center">
                                    <Building />
                                    <p className="font-semibold">
                                      {methods.getValues("industry")}
                                    </p>
                                  </div>
                                  <div className="flex gap-x-2 items-center">
                                    <Users />
                                    <p className="font-semibold">
                                      {methods.getValues("companySize")}
                                    </p>
                                  </div>
                                </div>
                                {/* Company Contact Details */}
                                <div className="flex flex-col gap-y-3">
                                  <div className="flex gap-x-2 items-center">
                                    <Mail />
                                    <p className="font-semibold">
                                      {methods.getValues("companyEmail")}
                                    </p>
                                  </div>

                                  <div className="flex gap-x-2 items-center">
                                    <Phone />
                                    <p className="font-semibold">
                                      <span className="text-muted-foreground">
                                        Tel:{" "}
                                      </span>
                                      ({methods.getValues("countryCode")}){" "}
                                      {methods.getValues("phoneNumber")}
                                    </p>
                                  </div>

                                  <div className="flex gap-x-2 items-center">
                                    <Phone />
                                    <p className="font-semibold">
                                      <span className="text-muted-foreground">
                                        Landline:
                                      </span>{" "}
                                      {methods.getValues("landline")}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </section>
                        </div>
                        <Separator className="my-1" />
                        {/* About us */}
                        <div className="flex flex-col gap-y-2 p-4">
                          <section className="space-y-3">
                            <div className="flex justify-between items-center">
                              <h3 className="text-xl font-semibold">
                                About Us
                              </h3>
                            </div>
                            <div
                              className="w-[100%] justify-center space-y-3 text-muted-foreground whitespace-pre-wrap break-words"
                              dangerouslySetInnerHTML={{
                                __html: DOMPurify.sanitize(rawHtml),
                              }}
                            />
                          </section>
                        </div>
                      </ScrollArea>

                      <FormField
                        name="agreeToTerms"
                        control={control}
                        render={({ field }) => (
                          <FormItem>
                            <div className="flex items-start gap-2">
                              <Checkbox
                                disabled={!isAgreed}
                                checked={isAgreed}
                                onBlur={field.onBlur}
                                name={field.name}
                                ref={field.ref}
                              />
                              <div
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  setisTermsAndConditionsOpen(true);
                                }}
                              >
                                By using our services, you agree to the
                                collection and use of personal information in
                                accordance with this policy. We are committed to
                                protecting your personal information and your
                                right to privacy.
                              </div>
                            </div>
                            <FormMessage>
                              {errors.agreeToTerms?.message}
                            </FormMessage>
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                )}

                {/* Buttons Back/Next/Submit */}
                <div className="flex justify-between w-full mt-4">
                  <div>
                    {currentStep > 1 && (
                      <Button type="button" onClick={handleBack}>
                        Back
                      </Button>
                    )}
                  </div>

                  <div>
                    {currentStep < steps.length ? (
                      <Button type="button" onClick={handleNext}>
                        Next
                      </Button>
                    ) : null}

                    {currentStep === steps.length && (
                      <Button type="submit" disabled={loading || !isAgreed}>
                        {loading ? (
                          <div className="w-5 h-5 border-4 border-gray-300 border-t-blue-500 rounded-full animate-spin"></div>
                        ) : (
                          "Complete Registration"
                        )}
                      </Button>
                    )}
                  </div>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
        {isTermsAndConditionsOpen && (
          <TermsAndConditionDialog
            isOpen={isTermsAndConditionsOpen}
            onOpenChange={setisTermsAndConditionsOpen}
            moduleName="Account Registration"
            isAgreed={setIsAgreed}
          />
        )}
      </div>
    </div>
  );
};

export default RegisterForm;
