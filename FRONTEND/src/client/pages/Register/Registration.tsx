import { z } from "zod";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
// import ComboBoxCountry from "@/applicants/shared/ComboBox/ComboBoxCountry";
import ComboBoxCountry from "@/client/shared/ComboBoxCountry";
import ComboBoxIndustry from "@/client/shared/ComboBoxIndustry";
import "react-toastify/dist/ReactToastify.css";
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
import { registerClient } from "@/services/client/clientRegistration";
import { useMutation } from "@tanstack/react-query";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Eye, EyeOff } from "lucide-react";
import { AxiosError } from "axios";
import { ComboBoxPhoneCode } from "@/applicants/shared/ComboBox/ComboBoxPhoneCode";
import FormProgressBar from "@/client/shared/Progressbar";

export const description =
  "A login page with two columns. The first column has the login form with email and password. There's a Forgot your passwork link and a link to sign up if you do not have an account. The second column has a cover image.";

export const iframeHeight = "800px";

export const containerClassName = "w-full h-full p-4 lg:p-0";

const ClientRegisterFormSchema = z
  .object({
    companyName: z.string().nonempty("Please enter company name"),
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
      .regex(/[A-Z]/, "Password must include at least one uppercase letter")
      .regex(/[a-z]/, "Password must contain at least one lowercase letter")
      .regex(/[0-9]/, "Password must include at least one number"),
    confirmPassword: z.string(),
    personInCharge: z.string().nonempty("Please enter person in-charge"),
    countryCode: z
      .string({ required_error: "Enter Country Code" })
      .regex(/^\+\d{1,3}$/, "Invalid country code format (e.g., +1, +44)"),
    phoneNumber: z
      .string()
      .regex(/^\d{7,15}$/, "Invalid phone number format (7-15 digits)"),
    howDoTheyKnowAboutBJP: z.string().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export default function Registration() {
  const [searchParams] = useSearchParams();

  const companyEmail = searchParams.get("email");

  const companyType = searchParams.get("companyType");

  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  type RegistrationFormValues = z.infer<typeof ClientRegisterFormSchema>;

  const mutation = useMutation({
    mutationFn: registerClient,
    onMutate: () => setLoading(true),
    onSuccess: (response) => {
      toast.success(response.message);
      navigate("/client/registration-status");
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.error(
        `Verification failed: ${error.response?.data || "Unknown error"}`
      );
    },
    onSettled: () => setLoading(false),
  });

  const form = useForm<RegistrationFormValues>({
    resolver: zodResolver(ClientRegisterFormSchema),
    defaultValues: {
      companyName: "",
      industry: "",
      country: "",
      companyType: "",
      companyEmail: "",
      password: "",
      confirmPassword: "",
      personInCharge: "",
      phoneNumber: "",
      howDoTheyKnowAboutBJP: undefined,
    },
  });
  useEffect(() => {
    // const storedCompanyEmail = localStorage.getItem("companyEmail")?.trim();
    // const storedCompanyType = localStorage.getItem("companyType")?.trim();
    if (companyEmail && companyType) {
      form.setValue("companyEmail", companyEmail.trim());
      form.setValue("companyType", companyType.trim());
    }
  }, []);

  const onSubmit = (data: RegistrationFormValues) => {
    mutation.mutate(data);
  };

  console.error(form.formState.errors);

  return (
    <div className="w-full lg:grid l g:min-h-[600px] lg:grid-cols-1 xl:min-h-[800px]">
      <div className="flex items-center justify-center py-12 ">
        <Card className="mx-auto grid md:w-[50%] gap-6">
          <FormProgressBar currentStep={1} />
          <CardHeader>
            <div className="grid gap-2 text-center">
              <h1 className="text-3xl font-bold">Create Account</h1>
            </div>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="px-2">
                <div className="grid gap-4">
                  <div className="grid gap-2">
                    <FormField
                      name="companyName"
                      control={form.control}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Company Name{" "}
                            <span className="text-red-600 font-semibold">
                              *
                            </span>{" "}
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Company Name"
                              className="bg-white"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage>
                            {form.formState.errors.companyName?.message}
                          </FormMessage>
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="grid gap-4">
                    <div className="grid md:grid-cols-[2fr_1fr] grid-cols-1 gap-4">
                      <div className="w-full max-w-sm">
                        <FormField
                          name="industry"
                          control={form.control}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>
                                Industry{" "}
                                <span className="text-red-600 font-semibold">
                                  *
                                </span>{" "}
                              </FormLabel>
                              <div>
                                <ComboBoxIndustry
                                  onSelectedIndustry={(selectedIndustries) =>
                                    field.onChange(selectedIndustries)
                                  }
                                  value={field.value}
                                  className="border-input text-foreground"
                                  selectedIndustries={[]}
                                  disabled={false}
                                />
                              </div>
                              <FormMessage>
                                {form.formState.errors.country?.message}
                              </FormMessage>
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="w-full max-w-sm">
                        <FormField
                          name="country"
                          control={form.control}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>
                                Country{" "}
                                <span className="text-red-600 font-semibold">
                                  *
                                </span>{" "}
                              </FormLabel>
                              <div>
                                <ComboBoxCountry
                                  onSelectCountry={(selectedCountry) =>
                                    field.onChange(selectedCountry)
                                  }
                                  value={field.value}
                                  className="border-input text-foreground"
                                  selectedCountries={[]}
                                  disabled={false}
                                />
                              </div>
                              <FormMessage>
                                {form.formState.errors.country?.message}
                              </FormMessage>
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <FormField
                      name="companyType"
                      control={form.control}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Company Type{" "}
                            {/* <span className="text-red-600 font-semibold">*</span> */}
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Company Type"
                              className="bg-[#e6e7e8] font-medium"
                              {...field}
                              readOnly
                            />
                          </FormControl>
                          <FormMessage>
                            {form.formState.errors.companyType?.message}
                          </FormMessage>
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="grid gap-2">
                    <FormField
                      name="companyEmail"
                      control={form.control}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Company Email{" "}
                            {/* <span className="text-red-600 font-semibold">*</span> */}
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Company Email"
                              className="bg-[#e6e7e8] font-medium"
                              {...field}
                              readOnly
                            />
                          </FormControl>
                          <FormMessage>
                            {form.formState.errors.companyEmail?.message}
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
                        const [showPassword, setShowPassword] = useState(false);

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
                                  className="pr-10 bg-white"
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
                  <div className="grid gap-2">
                    <FormField
                      name="confirmPassword"
                      control={form.control}
                      render={({ field }) => {
                        const [showPassword, setShowPassword] = useState(false);

                        const togglePasswordVisibility = () => {
                          setShowPassword((prev) => !prev);
                        };

                        return (
                          <FormItem>
                            <Label>
                              Confirm Password{" "}
                              <span className="text-red-600 font-semibold">
                                *
                              </span>
                            </Label>
                            <FormControl>
                              <div className="relative">
                                <Input
                                  type={showPassword ? "text" : "password"}
                                  placeholder="Confirm password"
                                  {...field}
                                  className="pr-10 bg-white"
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
                              {form.formState.errors.confirmPassword?.message}
                            </FormMessage>
                          </FormItem>
                        );
                      }}
                    />
                  </div>

                  <div className="grid gap-2">
                    <FormField
                      name="personInCharge"
                      control={form.control}
                      render={({ field }) => {
                        return (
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
                              {form.formState.errors.personInCharge?.message}
                            </FormMessage>
                          </FormItem>
                        );
                      }}
                    />
                  </div>
                  <div className="grid gap-2">
                    <FormLabel>
                      Phone No:{" "}
                      <span className="text-red-600 font-semibold">*</span>
                    </FormLabel>
                    <div className="grid grid-cols-phone-field-grid gap-3 items-start">
                      <Controller
                        name={`countryCode`}
                        control={form.control}
                        render={({ field }) => {
                          return (
                            <div>
                              <ComboBoxPhoneCode
                                value={field.value}
                                onSelectCode={(value) => field.onChange(value)}
                              />
                              <FormMessage className="mt-2">
                                {form.formState.errors.countryCode?.message}
                              </FormMessage>
                            </div>
                          );
                        }}
                      />

                      <div>
                        <Controller
                          name="phoneNumber"
                          control={form.control}
                          render={({ field }) => (
                            <Input
                              placeholder="Phone No."
                              value={field.value}
                              onChange={field.onChange}
                            />
                          )}
                        />
                        <FormMessage className="mt-2">
                          {form.formState.errors.phoneNumber?.message}
                        </FormMessage>
                      </div>
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="phoneNo">
                      How did you know about this website? (optional)
                    </Label>
                    <div className="flex items-center gap-2">
                      <Controller
                        name="howDoTheyKnowAboutBJP"
                        control={form.control}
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
                              <SelectItem value="Referral">Referral</SelectItem>
                              <SelectItem value="Social Media">
                                Social Media
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        )}
                      />
                    </div>
                  </div>

                  <div className="grid">
                    <Alert>
                      <AlertDescription>
                        <div className="flex items-start gap-2">
                          <Checkbox />
                          <span>
                            By using our services, you agree to the collection
                            and use of personal information in accordance with
                            this policy. We are committed to protecting your
                            personal information and your right to privacy.
                          </span>
                        </div>
                      </AlertDescription>
                    </Alert>
                  </div>
                  {/* <Button
                    type="submit">
                    Complete Registration
                </Button> */}
                  <Button
                    className="w-full mt-4 text-md p-6 flex justify-center items-center gap-2"
                    type="submit"
                    disabled={loading}
                  >
                    {loading && (
                      <div className="w-5 h-5 border-4 border-gray-300 border-t-blue-500 rounded-full animate-spin"></div>
                    )}
                    {loading ? "Submitting..." : "Complete Registration"}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
