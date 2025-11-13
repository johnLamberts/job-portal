import { z } from "zod";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import ComboBoxLanguage from "../ComboBox/ComboBoxLanguage";
import { ComboBoxPhoneCode } from "../ComboBox/ComboBoxPhoneCode";
import ComboBoxCountry from "../ComboBox/ComboBoxCountry";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectGroup,
  SelectLabel,
  SelectItem,
} from "@/components/ui/select";
import {
  PocketIcon,
  PlusCircle,
  Minus,
  Eye,
  EyeOff,
  ListFilter,
  CheckIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link, useNavigate } from "react-router-dom";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

import { useMutation, useQuery } from "@tanstack/react-query";
import { registerApplicant } from "@/services/applicant/applicantRegistration";
import { ApplicantRegistrationData } from "@/models/applicantModels/applicantRegistration";
import { useAppDispatch } from "@/redux/hooks/hooks";
import { showEmailVerificationModal } from "@/redux/slices/emailConfirmationDialogSlice";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { closeRegisterModal } from "@/redux/slices/registerModalDialogSlice";
import { d_nationalities } from "@/applicants/data/data";
import { Fragment, useState } from "react";
import {
  closeLogInModal,
  displayLoginModal,
} from "@/redux/slices/loginModalDialogSlice";
import ComboBoxCity from "../ComboBox/ComboboxCity";
import { getTermsAndConditionsApplicant } from "@/services/common/termsAndConditionsService";
import { TermsAndConditionsDialog } from "../TermsAndConditionsDialog";
import { toast } from "sonner";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CaretSortIcon } from "@radix-ui/react-icons";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { cn } from "@/lib/utils";

// Applicant Registration Schema for validation
const ApplicantRegisterFormSchema = z
  .object({
    email: z.string().email("Please enter a valid email"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters long")
      .regex(/[A-Z]/, "Password must include at least one uppercase letter")
      .regex(/[a-z]/, "Password must contain at least one lowercase letter")
      .regex(/[0-9]/, "Password must include at least one number")
      .regex(
        /[^A-Za-z0-9]/,
        "Password must include at least one special character",
      ),
    confirmPassword: z.string(),
    firstName: z
      .string()
      .min(1, "First Name is required.")
      .max(30, "First Name must be maximum of 30 characters long"),
    lastName: z
      .string()
      .min(1, "Last Name is required")
      .max(30, "Last Name must be maximum of 30 characters long"),
    nationality: z.string().min(1, "Nationality is required."),
    country: z.string().min(1, "Country is required."),
    city: z.string().min(1, "City is required."),
    currentAddress: z.string().min(1, "Current Address is required."),
    foreignCurrentAddress: z.string().optional(),
    gender: z.string().min(1, "Gender is required."),
    birthDate: z.string().date(),

    maritalStatus: z
      .string({ required_error: "A date of birth is required." })
      .min(1)
      .max(2),
    firstLanguage: z.string().min(1, "Please select your first language"),
    secondLanguage: z.string().optional(),
    thirdLanguage: z.string().optional(),
    phoneNumbers: z
      .array(
        z.object({
          id: z.number().optional(),
          countryCode: z
            .string({ required_error: "Enter Country Code" })
            .regex(
              /^\+\d{1,3}$/,
              "Invalid country code format (e.g., +1, +44)",
            ),
          phoneNumber: z
            .string()
            .regex(
              /^\d*$/,
              "Invalid phone number format (must only contain digits)",
            )
            .regex(/^\d{7,15}$/, "Invalid phone number format (7-15 digits)"),
        }),
      )
      .min(1, "At least one phone number is required"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"], // Errors will be assigned in this field
  })
  .refine(
    (data) =>
      new Set(data.phoneNumbers.map((p) => `${p.countryCode}${p.phoneNumber}`))
        .size ===
      data.phoneNumbers.map((p) => `${p.countryCode}${p.phoneNumber}`).length,
    {
      message: "Phone numbers must be unique!",
      path: ["phoneNumbers"], // Errors will be assigned in this field
    },
  );

type RegistrationFormValues = z.infer<typeof ApplicantRegisterFormSchema>;

type Props = {};

const RegisterDialog = ({}: Props) => {
  const [isPasswordShown, setIsPasswordShown] = useState(false);
  const [nationalityPopoverOpen, setNationalityPopoverOpen] =
    useState<boolean>(false);
  const [natioalitySearch, setNationalitySearch] = useState<string>("");
  const [isTermsChecked, setIsTermsChecked] = useState(false);
  const [isConfirmPasswordShown, setIsConfirmPasswordShown] = useState(false);
  // const [countryCode, setCountryCode] = useState<string>("");

  const isShown = useSelector(
    (state: RootState) => state.registerDialogModal.isShown,
  );

  const form = useForm<RegistrationFormValues>({
    resolver: zodResolver(ApplicantRegisterFormSchema),
    defaultValues: {
      email: "",
      password: "",
      confirmPassword: "",
      firstName: "",
      lastName: "",
      nationality: "",
      country: "",
      city: "",
      currentAddress: "",
      foreignCurrentAddress: undefined,
      gender: "",
      birthDate: undefined,
      maritalStatus: "",
      firstLanguage: "",
      secondLanguage: undefined,
      thirdLanguage: undefined,
      phoneNumbers: [{ id: 0, countryCode: "", phoneNumber: "" }],
    },
    mode: "onBlur",
    criteriaMode: "all",
    shouldFocusError: true,
  });

  const { control } = form;

  //For Phone Numbers field array
  const {
    fields: phoneNumberFields,
    append: addPhoneNumber,
    remove: removePhoneNumber,
  } = useFieldArray({ control, name: "phoneNumbers" });

  const navigate = useNavigate();

  const dispatch = useAppDispatch();

  const togglePasswordVisibility = () => {
    setIsPasswordShown(!isPasswordShown);
  };

  // mutation from react query
  const mutation = useMutation({
    mutationFn: registerApplicant,
    onSuccess: (response) => {
      console.log("Registration successful", response);

      dispatch(closeRegisterModal());
      dispatch(closeLogInModal());
      dispatch(
        showEmailVerificationModal({
          title: "Email Verification",
          emailToVerify: form.getValues("email"),
          message: "A verification link was sent to your email",
        }),
      );
      form.reset();

      // dispatch(
      //   loginSuccess({
      //     accessToken: response.accessToken,
      //     refreshToken: response.refreshToken,
      //     user: response.user,
      //     role: response.role,
      //   })
      // );
      // navigate("/applicant/dashboard");
      // dispatch(showApplicantInfoDialog());
    },
    onError: (error: any) => {
      console.log(error.response.data[0].description);
      form.setError("email", { message: error.response.data[0].description });
    },
  });

  const onSubmit = (data: RegistrationFormValues) => {
    const registerInfo: ApplicantRegistrationData = {
      email: data.email,
      password: data.password,
      confirmPassword: data.password,
      firstName: data.firstName,
      lastName: data.lastName,
      nationality: data.nationality,
      country: data.country,
      city: data.city,
      currentAddress: data.currentAddress,
      foreignCurrentAddress: data.foreignCurrentAddress,
      gender: data.gender,
      birthDate: data.birthDate,
      maritalStatus: data.maritalStatus,
      //   photoId: string | null;
      firstLanguage: data.firstLanguage,
      secondLanguage: data?.secondLanguage,
      thirdLanguage: data?.thirdLanguage,
      phoneNumbers: data.phoneNumbers,
    };
    console.log("Registration Info:", registerInfo);

    toast.promise(mutation.mutateAsync(registerInfo), {
      loading: "Registration in progress...",
    });
  };

  const handleCloseRegisterModal = (val: boolean) => {
    if (val == false) {
      dispatch(closeRegisterModal());
    }
  };

  return (
    <Dialog open={isShown} onOpenChange={handleCloseRegisterModal}>
      <DialogContent
        className="rounded-lg max-w-[380px] sm:max-w-4xl pr-0"
        onInteractOutside={(e) => e.preventDefault()}
      >
        <div>
          <DialogHeader>
            <DialogTitle className="text-lg font-bold flex items-center gap-3">
              <PocketIcon />
              Bilingual Jobs{" "}
            </DialogTitle>
          </DialogHeader>
          <DialogTitle className="text-center flex justify-center items-center gap-3 text-2xl font-bold mt-3 pr-6">
            Create Account
          </DialogTitle>
          <ScrollArea
            className="h-[calc(100vh-250px)] mt-4 pr-6 pb-6"
            viewportRef={null}
          >
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(
                  (data) => onSubmit(data),
                  (error) => console.error(error),
                )}
                className="px-2"
              >
                <div className="grid grid-cols sm:grid-cols-2 gap-3 mb-4">
                  <FormField
                    name="firstName"
                    control={form.control}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          First Name{" "}
                          <span className="text-red-600 font-semibold">
                            *
                          </span>{" "}
                        </FormLabel>
                        <FormControl>
                          <Input placeholder="(e.g) John" {...field} />
                        </FormControl>
                        <FormMessage>
                          {form.formState.errors.firstName?.message}
                        </FormMessage>
                      </FormItem>
                    )}
                  />

                  <FormField
                    name="lastName"
                    control={form.control}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Last Name{" "}
                          <span className="text-red-600 font-semibold">
                            *
                          </span>{" "}
                        </FormLabel>
                        <FormControl>
                          <Input placeholder="(e.g) Doe" {...field} />
                        </FormControl>
                        <FormMessage>
                          {form.formState.errors.lastName?.message}
                        </FormMessage>
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols sm:grid-cols-2 gap-3 mb-4">
                  <FormField
                    name="nationality"
                    control={form.control}
                    render={({ field }) => (
                      <FormItem className="flex flex-col justify-between pt-2">
                        <FormLabel>
                          Nationality{" "}
                          <span className="text-red-600 font-semibold">
                            *
                          </span>{" "}
                        </FormLabel>

                        <Popover
                          open={nationalityPopoverOpen}
                          onOpenChange={setNationalityPopoverOpen}
                        >
                          <PopoverTrigger
                            className="placeholder-slate-300"
                            ref={field.ref}
                            aria-expanded={nationalityPopoverOpen}
                            asChild
                          >
                            <Button
                              variant="outline"
                              role="combobox"
                              className=" justify-between"
                            >
                              {field.value ? field.value : `(e.g) Filipino`}
                              <CaretSortIcon className="hidden md:block ml-2 h-4 w-4 shrink-0 opacity-50" />
                              <ListFilter className="block md:hidden ml-2 h-4 w-4 shrink-0" />
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className=" p-0">
                            <Command className="w-full" shouldFilter={true}>
                              <CommandInput
                                placeholder="Search Nationality..."
                                className="h-9"
                                value={natioalitySearch}
                                onValueChange={setNationalitySearch}
                              />
                              <CommandList>
                                <CommandEmpty>No country found.</CommandEmpty>
                                <CommandGroup>
                                  {d_nationalities.length > 0 ? (
                                    d_nationalities.map(
                                      (nationality, index) => (
                                        <CommandItem
                                          key={index}
                                          value={nationality}
                                          className="hover:cursor-pointer"
                                          onSelect={(currentValue) => {
                                            field.onChange(currentValue);
                                            setNationalityPopoverOpen(false);
                                          }}
                                        >
                                          {nationality}
                                        </CommandItem>
                                      ),
                                    )
                                  ) : (
                                    <CommandItem disabled>
                                      No Nationalities Found
                                    </CommandItem>
                                  )}
                                </CommandGroup>
                              </CommandList>
                            </Command>
                          </PopoverContent>
                        </Popover>

                        <FormMessage>
                          {form.formState.errors.nationality?.message}
                        </FormMessage>
                      </FormItem>
                    )}
                  />

                  <div className="flex gap-3">
                    <FormField
                      name="country"
                      control={form.control}
                      render={({ field }) => (
                        <FormItem className="">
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
                              selectedCountries={[]}
                              triggerRef={field.ref}
                            />
                          </div>

                          <FormMessage>
                            {form.formState.errors.country?.message}
                          </FormMessage>
                        </FormItem>
                      )}
                    />

                    <FormField
                      name="city"
                      control={form.control}
                      render={({ field }) => (
                        <FormItem className="">
                          <FormLabel>
                            City{" "}
                            <span className="text-red-600 font-semibold">
                              *
                            </span>{" "}
                          </FormLabel>

                          <div>
                            <ComboBoxCity
                              country={form.watch("country")}
                              onSelectCity={(selectedCity) =>
                                field.onChange(selectedCity)
                              }
                              value={field.value}
                              selectedCities={[]}
                              triggerRef={field.ref}
                            />
                          </div>

                          <FormMessage>
                            {form.formState.errors.city?.message}
                          </FormMessage>
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                <div className="grid mb-4">
                  <FormField
                    name="currentAddress"
                    control={form.control}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Current Address{" "}
                          <span className="text-red-600 font-semibold">
                            *
                          </span>{" "}
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Enter your full address here"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage>
                          {form.formState.errors.currentAddress?.message}
                        </FormMessage>
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid mb-4">
                  <FormField
                    name="foreignCurrentAddress"
                    control={form.control}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Current Address in Foreign Language (Optional){" "}
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Enter your full foreign address here"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage>
                          {form.formState.errors.foreignCurrentAddress?.message}
                        </FormMessage>
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3 mb-4">
                  <FormField
                    name="gender"
                    control={form.control}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Gender{" "}
                          <span className="text-red-600 font-semibold">
                            *
                          </span>{" "}
                        </FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <SelectTrigger className="" ref={field.ref}>
                            <SelectValue placeholder="Please Select Gender" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectGroup>
                              <SelectItem
                                value="1"
                                className="hover:bg-accent hover:cursor-pointer"
                              >
                                Male
                              </SelectItem>
                              <SelectItem
                                value="2"
                                className="hover:bg-accent hover:cursor-pointer"
                              >
                                Female
                              </SelectItem>
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                        <FormMessage>
                          {form.formState.errors.gender?.message}
                        </FormMessage>
                      </FormItem>
                    )}
                  />

                  <FormField
                    name="birthDate"
                    control={form.control}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Date of birth{" "}
                          <span className="text-red-600 font-semibold">
                            *
                          </span>{" "}
                        </FormLabel>
                        <FormControl>
                          <Input type="date" {...field} />
                        </FormControl>

                        <FormMessage>
                          {form.formState.errors.birthDate?.message}
                        </FormMessage>
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols sm:grid-cols-2 mb-4">
                  <FormField
                    name="maritalStatus"
                    control={form.control}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Marital Status{" "}
                          <span className="text-red-600 font-semibold">
                            *
                          </span>{" "}
                        </FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <SelectTrigger className="" ref={field.ref}>
                            <SelectValue placeholder="Please Select Marital Status" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectGroup>
                              <SelectItem
                                value="1"
                                className="hover:bg-accent hover:cursor-pointer"
                              >
                                Single
                              </SelectItem>
                              <SelectItem
                                value="2"
                                className="hover:bg-accent hover:cursor-pointer"
                              >
                                Married
                              </SelectItem>
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                        <FormMessage>
                          {form.formState.errors.maritalStatus?.message}
                        </FormMessage>
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 mb-4 gap-4">
                  <FormField
                    control={form.control}
                    name="firstLanguage"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>
                          First Language{" "}
                          <span className="text-red-600 font-semibold">*</span>
                        </FormLabel>

                        <ComboBoxLanguage
                          value={field.value}
                          onSelectItem={(selectedItem) =>
                            field.onChange(selectedItem)
                          }
                          triggerRef={field.ref}
                        />
                        <FormMessage>
                          {form.formState.errors.firstLanguage?.message}
                        </FormMessage>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="secondLanguage"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Second Language (Optional)</FormLabel>

                        <ComboBoxLanguage
                          value={field.value}
                          onSelectItem={(selectedItem) =>
                            field.onChange(selectedItem)
                          }
                        />
                        <FormMessage>
                          {form.formState.errors.secondLanguage?.message}
                        </FormMessage>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="thirdLanguage"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Third Language (Optional)</FormLabel>

                        <ComboBoxLanguage
                          value={field.value}
                          onSelectItem={(selectedItem) =>
                            field.onChange(selectedItem)
                          }
                        />
                        <FormMessage>
                          {form.formState.errors.thirdLanguage?.message}
                        </FormMessage>
                      </FormItem>
                    )}
                  />

                  {/* For multiple phone number field */}
                  <FormMessage className="mt-2">
                    {form.formState.errors.phoneNumbers?.root?.message}
                  </FormMessage>
                  <div>
                    {phoneNumberFields.map((fields, index) => {
                      return (
                        <div key={fields.id} className="mb-3">
                          <div className="flex flex-col gap-2">
                            <div className="flex justify-between items-center">
                              <FormLabel>
                                Phone No:{" "}
                                <span className="text-red-600 font-semibold">
                                  *
                                </span>
                              </FormLabel>
                              {index === 0 ? (
                                <></>
                              ) : (
                                <div
                                  className="bg-destructive text-destructive-foreground rounded cursor-pointer"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    removePhoneNumber(index);
                                  }}
                                >
                                  <Minus className="h-4" />
                                </div>
                              )}
                            </div>

                            <div
                              key={fields.id}
                              className="grid grid-cols-phone-field-grid gap-3 items-start"
                            >
                              <FormField
                                name={`phoneNumbers.${index}?.id`}
                                render={({ field }) => {
                                  return (
                                    <Input
                                      readOnly
                                      value={field.value}
                                      hidden
                                      className="hidden"
                                    />
                                  );
                                }}
                              />

                              <FormField
                                key={fields.id}
                                name={`phoneNumbers.${index}.countryCode`}
                                render={({ field }) => {
                                  return (
                                    <div>
                                      <ComboBoxPhoneCode
                                        value={field.value}
                                        onSelectCode={(value) =>
                                          field.onChange(value)
                                        }
                                        triggerRef={field.ref}
                                      />
                                      <FormMessage className="mt-2">
                                        {
                                          form.formState.errors.phoneNumbers?.[
                                            index
                                          ]?.countryCode?.message
                                        }
                                      </FormMessage>
                                    </div>
                                  );
                                }}
                              />

                              <div>
                                <Input
                                  placeholder="Phone No."
                                  {...form.register(
                                    `phoneNumbers.${index}.phoneNumber`,
                                  )}
                                />
                                <FormMessage className="mt-2">
                                  {
                                    form.formState.errors.phoneNumbers?.[index]
                                      ?.phoneNumber?.message
                                  }
                                </FormMessage>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={(e) => {
                      e.preventDefault();
                      addPhoneNumber({
                        id: undefined,
                        countryCode: "",
                        phoneNumber: "",
                      });
                    }}
                  >
                    <PlusCircle /> Add More
                  </Button>
                </div>

                <div className="flex flex-col mb-4">
                  <FormField
                    name="email"
                    control={form.control}
                    render={({ field }) => {
                      return (
                        <FormItem>
                          <FormLabel>
                            Email Address{" "}
                            <span className="text-red-600 font-semibold">
                              *
                            </span>
                          </FormLabel>
                          <FormControl>
                            <Input type="email" {...field} />
                          </FormControl>
                          <FormMessage>
                            {form.formState.errors.email?.message}
                          </FormMessage>
                        </FormItem>
                      );
                    }}
                  />
                </div>

                <div className="flex flex-col mb-4">
                  <FormField
                    name="password"
                    control={form.control}
                    render={({ field }) => {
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
                                type={isPasswordShown ? "text" : "password"}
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
                                {isPasswordShown ? (
                                  <Eye size={20} />
                                ) : (
                                  <EyeOff size={20} />
                                )}
                              </button>
                            </div>
                          </FormControl>
                          <div className="flex flex-col text-xs font-semibold text-red-500">
                            {form.formState?.errors?.password?.types &&
                              Object.values(
                                form.formState?.errors?.password?.types,
                              )?.map((e) =>
                                e
                                  ?.toString()
                                  .split(",")
                                  .map((e) => <p>{e}</p>),
                              )}
                          </div>
                        </FormItem>
                      );
                    }}
                  />
                </div>

                <div className="flex flex-col mb-4">
                  <FormField
                    name="confirmPassword"
                    control={form.control}
                    render={({ field }) => {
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
                                type={
                                  isConfirmPasswordShown ? "text" : "password"
                                }
                                placeholder="Confirm your password"
                                {...field}
                                className="pr-10" // Padding to prevent overlap with the icon
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  setIsConfirmPasswordShown(
                                    !isConfirmPasswordShown,
                                  )
                                }
                                className="absolute inset-y-0 right-2 flex items-center text-gray-500"
                                aria-label="Toggle password visibility"
                              >
                                {isConfirmPasswordShown ? (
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

                <Separator className="my-6" />

                <div>
                  {/* <FormField control={form.control} name=""/> */}
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="terms"
                      checked={isTermsChecked}
                      onCheckedChange={setIsTermsChecked}
                    />
                    <TermsAndConditionsDialog label="Accept terms and conditions" />
                  </div>
                </div>

                <div className="flex justify-between items-center mt-8">
                  <DialogDescription className="text-sm text-muted-foreground">
                    Already have an account?{" "}
                    <Link
                      to=""
                      onClick={(e) => {
                        e.preventDefault();
                        dispatch(closeRegisterModal());
                        dispatch(displayLoginModal());
                      }}
                      className="text-blue-400 underline"
                    >
                      Login
                    </Link>
                  </DialogDescription>
                  <Button
                    disabled={!isTermsChecked}
                    type="submit"
                    // onClick={() => {
                    //   // onOpenChange(false);
                    //   form.handleSubmit(onSubmit);
                    //   // onRegister(true);
                    // }}
                    // className="bg-login-btn-gradient text-white border border-gray-500"
                  >
                    Complete Registration
                  </Button>
                </div>
              </form>
            </Form>
          </ScrollArea>
        </div>

        {/* <DialogFooter className='w-full flex justify-between'>
                
            </DialogFooter> */}
      </DialogContent>
    </Dialog>
  );
};

export default RegisterDialog;
