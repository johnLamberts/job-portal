import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectGroup,
  SelectLabel,
  SelectItem,
} from "@/components/ui/select";
import { DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Minus, PlusCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { ComboBoxPhoneCode } from "@/applicants/shared/ComboBox/ComboBoxPhoneCode";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getApplicantPersonalInfo,
  updateApplicantPersonalInfo,
} from "@/services/applicant/applicantProfileService";
import { z } from "zod";
import {
  Controller,
  FormProvider,
  useFieldArray,
  useForm,
  useWatch,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FormMessage } from "@/components/ui/form";
import { UpdateApplicantPersonalInfoRequest } from "@/models/applicantModels/applicantProfile";
import ComboBoxCountry from "@/applicants/shared/ComboBox/ComboBoxCountry";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { Spinner } from "@/components/ui/spinner";
import { d_nationalities } from "@/applicants/data/data";
import { toast } from "sonner";
import { AxiosError } from "axios";
import { personalInfoFormSchema } from "@/applicants/shared/ProfileRegistrationFormDialog/ProfileFormSchema/ProfileFormSchema";
import ComboBoxCity from "@/applicants/shared/ComboBox/ComboboxCity";
import { updateGender } from "@/redux/slices/authSlice";

// const MAX_FILE_SIZE = 5000000;
// const ACCEPTED_IMAGE_TYPES = [
//   "image/jpg",
//   "image/jpeg",
//   "image/png",
//   "image/webp",
// ];

const filteredSchema = personalInfoFormSchema
  .omit({
    firstSecurityQuestionId: true,
    firstSecurityQuestionAnswer: true,
    secondSecurityQuestionId: true,
    secondSecurityQuestionAnswer: true,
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
type PersonalInfoFormValues = z.infer<typeof filteredSchema>;

type Props = {
  actionType: "afterRegistration" | "update"; // whether this modal is used after registration or updating profile
  onSaveProfile: () => void; // This prop is used when updating profile
  onCancelProfileUpdate: () => void; // This prop is used when canceling profile update
};

const UpdatePersonalInformationDialog = ({
  actionType,

  onSaveProfile,
  onCancelProfileUpdate,
}: Props) => {

  const dispatch = useDispatch();
  const form = useForm<PersonalInfoFormValues>({
    resolver: zodResolver(filteredSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      middleName: "",
      nickName: "",
      emailAddress: "",
      gender: "",
      birthdate: undefined,
      maritalStatus: "",
      currentAddress: "",
      foreignCurrentAddress: undefined,
      phoneNumbers: [{ id: null, countryCode: "", phoneNumber: "" }],
    },
  });

  const { control } = form;
  // For Multiple phone number registration
  const {
    fields: phoneNumberFields,
    append: addPhoneNumber,
    remove: removePhoneNumber,
  } = useFieldArray({ control, name: "phoneNumbers" });

  // Fetch existing form values from the API if editing
  const { data: applicantPersonalInfo } = useQuery({
    queryKey: ["applicantPersonalInfo"],
    queryFn: getApplicantPersonalInfo,
    enabled: actionType === "update",
  });

  const user = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    // Fetch existing data from API and assign it to the form
    if (applicantPersonalInfo && actionType === "update") {
      console.log("Applicant info:", applicantPersonalInfo);
      form.reset({
        firstName: applicantPersonalInfo.firstName,
        lastName: applicantPersonalInfo.lastName,
        middleName: applicantPersonalInfo.middleName,
        nickName: applicantPersonalInfo.nickName,
        foreignName: applicantPersonalInfo.foreignName,
        emailAddress: applicantPersonalInfo?.email,
        gender: applicantPersonalInfo?.gender,
        birthdate: applicantPersonalInfo?.birthDate?.split("T")[0],
        maritalStatus: applicantPersonalInfo?.maritalStatus,
        country: applicantPersonalInfo.country,
        city: applicantPersonalInfo.city,
        nationality: applicantPersonalInfo.nationality,
        currentAddress: applicantPersonalInfo?.currentAddress,
        foreignCurrentAddress: applicantPersonalInfo.foreignCurrentAddress,
        phoneNumbers: applicantPersonalInfo.applicantPhoneNumbers,
      });
    }
  }, [applicantPersonalInfo]);

  const [isRefetching, setIsRefetching] = useState(false);

  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: updateApplicantPersonalInfo,
    onSuccess: async (response, data) => {
      setIsRefetching(true);
      await queryClient.invalidateQueries({ queryKey: ["applicantProfile"] });
      await queryClient.refetchQueries({ queryKey: ["applicantProfile"] });
      dispatch(updateGender({ gender: data.gender.toLowerCase() === 'male' ? 1 : 0  }));
      console.log(data);
      setIsRefetching(false);
      toast.success(response.message);
      onSaveProfile?.();
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.success(error.response?.data.message);
    },
  });

  const handleProfileUpdate = (formData: PersonalInfoFormValues) => {
    // Hit api and update the current personal information
    const updatedPersonalInfo: UpdateApplicantPersonalInfoRequest = {
      firstName: formData.firstName,
      middleName: formData.middleName,
      lastName: formData.lastName,
      nickname: formData.nickName,
      foreignName: formData.foreignName,
      gender: formData.gender,
      birthDate: formData.birthdate,
      maritalStatus: formData.maritalStatus,
      nationality: formData.nationality,
      country: formData.country,
      city: formData.city,
      currentAddress: formData.currentAddress,
      foreignCurrentAddress: formData.foreignCurrentAddress,
      updatedApplicantPhoneNumbers: formData.phoneNumbers,
    };

    console.log("Sending data:", updatedPersonalInfo);

    toast.promise(mutation.mutateAsync(updatedPersonalInfo), {
      loading: "Updating Personal Information...",
    });
  };

  const formvalues = useWatch(form);
  console.log(formvalues);
  console.log(form.formState.errors);

  return (
    <>
      <div className="">
        <DialogTitle className="text-center flex justify-center items-center gap-3 text-2xl font-bold mb-2">
          Personal Information
        </DialogTitle>
        <div className="w-[80%] mx-auto">
          <DialogDescription className="text-center text-muted-foreground text-sm">
            Please complete the required details below to apply for jobs. The
            information you provide will be used to create an auto-generated
            resume.
          </DialogDescription>
        </div>
      </div>
      <ScrollArea
        className="h-[calc(100vh-320px)] mt-4 pr-6 pb-6"
        viewportRef={null}
      >
        <FormProvider {...form}>
          <form
            onSubmit={form.handleSubmit(
              (data) => {
                handleProfileUpdate(data);
              },
              (error) => {
                console.error(error);
              },
            )}
            className="px-2"
          >
            <div className="grid grid-cols-2 mb-6 gap-2">
              <div className="flex flex-col">
                <Label className="text-muted-foreground mb-2">
                  First Name{" "}
                  <span className="text-red-600 font-semibold">*</span>
                </Label>
                <Input
                  {...form.register("firstName")}
                  type="text"
                  placeholder="(e.g) John"
                />
                <p className="text-destructive">
                  {form.formState.errors.firstName?.message}
                </p>
              </div>

              <div className="flex flex-col">
                <Label className="text-muted-foreground mb-2">
                  Last Name{" "}
                  <span className="text-red-600 font-semibold">*</span>
                </Label>
                <Input
                  {...form.register("lastName")}
                  type="text"
                  placeholder="(e.g) Doe"
                />

                <p className="text-destructive">
                  {form.formState.errors.lastName?.message}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 mb-6 gap-2">
              <div className="flex flex-col">
                <Label className="text-muted-foreground mb-2">
                  Middle Name (optional)
                </Label>
                <Input
                  {...form.register("middleName")}
                  type="text"
                  placeholder="Enter your middle name"
                />
                <p className="text-destructive">
                  {form.formState.errors.middleName?.message}
                </p>
              </div>

              <div className="flex flex-col">
                <Label className="text-muted-foreground mb-2">
                  Nickname (optional)
                </Label>
                <Input
                  {...form.register("nickName")}
                  type="text"
                  placeholder="Enter your nickname"
                />
                {form.formState.errors.nickName?.message}
              </div>
            </div>

            <div className="grid grid-cols-2">
              <div className="flex flex-col mb-4">
                <Label className="text-muted-foreground mb-2">
                  Foreign Name (optional)
                </Label>
                <Input
                  {...form.register("foreignName")}
                  type="text"
                  placeholder="Enter your foreign name"
                />
                <p className="text-destructive">
                  {form.formState.errors.foreignName?.message}
                </p>
              </div>
            </div>

            <Separator className="my-4" />

            <div className="flex flex-col mb-4">
              <Label className="text-muted-foreground mb-2">
                Email address{" "}
                <span className="text-red-600 font-semibold">*</span>
              </Label>
              <Input
                readOnly
                disabled
                {...form.register("emailAddress")}
                type="email"
              />
            </div>

            <FormMessage className="mt-2">
              {form.formState.errors.phoneNumbers?.root?.message}
            </FormMessage>
            {/* For multiple phone number field */}
            <div>
              {phoneNumberFields.map((field, index) => {
                return (
                  <div key={field.id} className="mb-3">
                    <div className="flex flex-col gap-2">
                      <div className="flex justify-between items-center">
                        <Label>
                          Phone No:{" "}
                          <span className="text-red-600 font-semibold">*</span>
                        </Label>
                        {index === 0 ? (
                          <></>
                        ) : (
                          <div
                            className="bg-destructive text-destructive-foreground rounded cursor-pointer"
                            onClick={() => removePhoneNumber(index)}
                          >
                            <Minus className="h-4" />
                          </div>
                        )}
                      </div>

                      <div className="grid grid-cols-phone-field-grid gap-3 items-start">
                        <Controller
                          name={`phoneNumbers.${index}.id`}
                          render={({ field }) => {
                            return (
                              <Input
                                {...field}
                                readOnly
                                hidden
                                className="hidden"
                              />
                            );
                          }}
                        />

                        <div>
                          <Controller
                            name={`phoneNumbers.${index}.countryCode`}
                            control={control}
                            render={({ field }) => {
                              return (
                                <div>
                                  <ComboBoxPhoneCode
                                    value={field.value}
                                    onSelectCode={(value) => {
                                      field.onChange(value);
                                    }}
                                  />
                                  <FormMessage className="mt-2">
                                    {
                                      form.formState.errors.phoneNumbers?.[
                                        index
                                      ]?.countryCode?.message
                                    }
                                  </FormMessage>{" "}
                                </div>
                              );
                            }}
                          />
                        </div>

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

            <div className="flex justify-end mb-4">
              <Button
                variant="outline"
                onClick={(e) => {
                  e.preventDefault();
                  addPhoneNumber({
                    id: null,
                    countryCode: "",
                    phoneNumber: "",
                  });
                }}
              >
                <PlusCircle /> Add More
              </Button>
            </div>

            <div className="grid grid-cols-2 mb-6 gap-2">
              <div className="flex flex-col">
                <Label className="text-muted-foreground mb-2">
                  Gender <span className="text-red-600 font-semibold">*</span>
                </Label>
                <Controller
                  name="gender"
                  control={control}
                  render={({ field }) => {
                    return (
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <SelectTrigger className="">
                          <SelectValue placeholder="Auto Filled" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectItem
                              value="Male"
                              className="hover:bg-accent hover:cursor-pointer"
                            >
                              Male
                            </SelectItem>
                            <SelectItem
                              value="Female"
                              className="hover:bg-accent hover:cursor-pointer"
                            >
                              Female
                            </SelectItem>
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    );
                  }}
                />

                <p className="text-destructive">
                  {form.formState.errors.gender?.message}
                </p>
              </div>

              <div className="flex flex-col">
                <Label className="text-muted-foreground mb-2">
                  Birthdate{" "}
                  <span className="text-red-600 font-semibold">*</span>
                </Label>
                <Input type="date" {...form.register("birthdate")} />
                <p className="text-destructive">
                  {form.formState.errors.birthdate?.message}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 mb-6">
              <div className="flex flex-col gap-2">
                <Label className="text-muted-foreground">
                  Marital Status{" "}
                  <span className="text-red-600 font-semibold">*</span>
                </Label>

                <Controller
                  name="maritalStatus"
                  control={control}
                  render={({ field }) => {
                    return (
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <SelectTrigger className="">
                          <SelectValue placeholder="Please Select Marital Status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectItem
                              value="Single"
                              className="hover:bg-accent hover:cursor-pointer"
                            >
                              Single
                            </SelectItem>
                            <SelectItem
                              value="Married"
                              className="hover:bg-accent hover:cursor-pointer"
                            >
                              Married
                            </SelectItem>
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    );
                  }}
                />
                <p className="text-destructive">
                  {form.formState.errors.maritalStatus?.message}
                </p>
              </div>
            </div>

            <div className="grid mb-4">
              <div className="flex flex-col gap-1">
                <Label className="text-muted-foreground">
                  Current Address{" "}
                  <span className="text-red-600 font-semibold">*</span>
                </Label>
                <Input
                  type="text"
                  {...form.register("currentAddress")}
                  placeholder="(e.g) Street name, town, city"
                />
                <p className="text-destructive">
                  {form.formState.errors.currentAddress?.message}
                </p>
              </div>
            </div>

            <div className="grid mb-4">
              <div className="flex flex-col gap-1">
                <Label className="text-muted-foreground">
                  Current Address in Foreign Language (Optional)
                </Label>
                <Input
                  type="text"
                  {...form.register("foreignCurrentAddress")}
                  placeholder="(e.g) Street name, town, city"
                />
                <p className="text-destructive">
                  {form.formState.errors.foreignCurrentAddress?.message}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 mb-4">
              <div className="flex gap-3">
                <div className="flex flex-col gap-1">
                  <Label className="text-muted-foreground">
                    Country{" "}
                    <span className="text-red-600 font-semibold">*</span>
                  </Label>
                  <Controller
                    name="country"
                    control={control}
                    render={({ field }) => {
                      return (
                        <div>
                          <ComboBoxCountry
                            onSelectCountry={(selectedCountry) =>
                              field.onChange(selectedCountry)
                            }
                            value={field.value}
                            selectedCountries={[]}
                          />
                          <p className="text-destructive">
                            {form.formState.errors.country?.message}
                          </p>
                        </div>
                      );
                    }}
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <Label className="text-muted-foreground">
                    City <span className="text-red-600 font-semibold">*</span>
                  </Label>
                  <Controller
                    name="city"
                    control={control}
                    render={({ field }) => {
                      return (
                        <div>
                          <ComboBoxCity
                            country={form.watch("country")}
                            onSelectCity={(selectedCity) =>
                              field.onChange(selectedCity)
                            }
                            value={field.value}
                            selectedCities={[]}
                          />
                          <p className="text-destructive">
                            {form.formState.errors.city?.message}
                          </p>
                        </div>
                      );
                    }}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <Label className="text-muted-foreground">
                  Nationality{" "}
                  <span className="text-red-600 font-semibold">*</span>
                </Label>
                <Controller
                  name="nationality"
                  control={control}
                  render={({ field }) => {
                    return (
                      <div>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <SelectTrigger className="placeholder-slate-300">
                            <SelectValue
                              placeholder="(e.g) Filipino"
                              className="placeholder-slate-300"
                            />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectGroup>
                              <SelectLabel>Nationality</SelectLabel>
                              {d_nationalities.map((nationality, index) => (
                                <SelectItem value={nationality} key={index}>
                                  {nationality}
                                </SelectItem>
                              ))}
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                        <p className="text-destructive">
                          {form.formState.errors.nationality?.message}
                        </p>
                      </div>
                    );
                  }}
                />
              </div>
            </div>
            {/* 
            {actionType != "update" && (
              <div className="grid grid-cols-2">
                <div className="flex flex-col mb-6">
                  <Label className="text-muted-foreground mb-2">
                    2x2 Photo (optional), max 3MB
                  </Label>
                  <Input type="file" />
                </div>
              </div>
            )} */}

            <div className="flex justify-end items-center gap-2 mt-8">
              {/* This will be changed in to cancel */}
              <Button
                variant="outline"
                onClick={(e) => {
                  e.preventDefault();
                  onCancelProfileUpdate();
                }}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={mutation.isPending || !form.formState.isDirty}
              >
                {mutation.isPending ? (
                  <>
                    Saving...{" "}
                    <Spinner className="text-white" show={mutation.isPending} />
                  </>
                ) : (
                  "Save"
                )}
              </Button>
            </div>
          </form>
        </FormProvider>
      </ScrollArea>
    </>
  );
};

export default UpdatePersonalInformationDialog;
