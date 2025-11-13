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
import { ComboBoxPhoneCode } from "../ComboBox/ComboBoxPhoneCode";
import { useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import {
  Control,
  Controller,
  useFieldArray,
  UseFormReturn,
  useWatch,
} from "react-hook-form";
import { FormMessage } from "@/components/ui/form";
import ComboBoxCountry from "../ComboBox/ComboBoxCountry";
import { ICreateApplicantPersonalInfoRequest } from "@/models/applicantModels/IApplicantInformation";
import { d_nationalities } from "@/applicants/data/data";
import { ProfileRegistrationFormType } from "./ProfileRegistrationFormDialog";
import ComboBoxCity from "../ComboBox/ComboboxCity";
import { useState } from "react";
import ComboboxSecurityQuestion from "../ComboBox/ComboboxSecurityQuestion";
import SecurityQuestionsGuideline from "@/applicants/pages/Jobs/components/SecurityQuestionsGuideLine";

const MAX_FILE_SIZE = 5000000;
const ACCEPTED_IMAGE_TYPES = [
  "image/jpg",
  "image/jpeg",
  "image/png",
  "image/webp",
];

const personalInfoFormSchema = z
  .object({
    firstName: z.string().min(1, "Please enter your first name."),
    lastName: z.string().min(1, "Please enter your last name"),
    middleName: z.string().optional().nullable(),
    nickName: z.string().optional().nullable(),
    foreignName: z.string().optional().nullable(),
    country: z.string().min(1, "Please select your country."),
    city: z.string().min(1, "Please select your city."),
    nationality: z.string().min(1, "Please select your nationality"),
    emailAddress: z.string().email("Please enter a valid email").nullable(),
    phoneNumbers: z
      .array(
        z.object({
          id: z.number().nullable(),
          countryCode: z
            .string({ required_error: "Enter Country Code" })
            .regex(
              /^\+\d{1,3}$/,
              "Invalid country code format (e.g., +1, +44)",
            ),
          phoneNumber: z
            .string()
            .regex(/^\d{7,15}$/, "Invalid phone number format (7-15 digits)"),
        }),
      )
      .min(1, "At least one phone number is required"),
    gender: z.string(),
    birthdate: z.string(),
    maritalStatus: z.string(),
    currentAddress: z.string().min(1, "Please enter your current address"),
    foreignCurrentAddress: z.string().optional(),
    firstSecurityQuestionId: z.number(),
    firstSecurityQuestionAnswer: z.string(),
    SecondSecurityQuestionId: z.number(),
    secondSecurityQuestionAnswer: z.string(),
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
type PersonalInfoFormValues = z.infer<typeof personalInfoFormSchema>;

type Props = {
  profileForm: UseFormReturn<ProfileRegistrationFormType>; // Pass the central form
  control: Control<ProfileRegistrationFormType>;
  actionType: "afterRegistration" | "update"; // whether this modal is used after registration or updating profile
  currentFormValues: ICreateApplicantPersonalInfoRequest | undefined;
  countryCode: string;
  onNextPage: () => void; // This prop is used during registration for clicking "Next" btn
  onFillUpLater: () => void; // This prop is used to invoke that this will be filled out later
  onSaveProfile: () => void; // This prop is used when updating profile
  onCancelProfileUpdate: () => void; // This prop is used when canceling profile update
};

const PersonalInformationFormDialog = ({
  profileForm,
  control,
  actionType,
  currentFormValues,
  onNextPage,
  onFillUpLater,
  onSaveProfile,
  onCancelProfileUpdate,
}: Props) => {
  // For Multiple phone number registration
  const {
    fields: phoneNumberFields,
    append: addPhoneNumber,
    remove: removePhoneNumber,
  } = useFieldArray({
    control,
    name: "personalInformation.phoneNumbers",
  });

  const [selectedSecQuestions, setSelectedSecQuestions] = useState<
    Array<number>
  >([]);

  // Fetch existing form values from the API if editing
  // const {
  //   data: applicantPersonalInfo,
  //   isLoading,
  //   error,
  // } = useQuery({
  //   queryKey: ["applicantPersonalInfo"],
  //   queryFn: getApplicantPersonalInfo,
  //   enabled: actionType === "update",
  // });

  // const user = useSelector((state: RootState) => state.auth);
  // console.log("Logged user:  ", user);

  // useEffect(() => {
  //   console.log("CurrentFormValues: ", currentFormValues);
  //   if (actionType === "afterRegistration" && currentFormValues !== undefined) {
  //     console.log("CurrentFormValues: ", currentFormValues);
  //     console.log("after registration triggered");
  //     // Set the personal info form values based from the passed state values as props
  //     form.reset({
  //       firstName: currentFormValues.firstName,
  //       lastName: currentFormValues.lastName,
  //       middleName: currentFormValues.middleName,
  //       nickName: currentFormValues.nickname,
  //       foreignName: currentFormValues.foreignName,
  //       emailAddress: currentFormValues.email, // retrieve email from the auth slice
  //       gender: currentFormValues?.gender,
  //       birthdate: currentFormValues?.birthDate?.split("T")[0],
  //       maritalStatus: currentFormValues?.maritalStatus,
  //       country: currentFormValues.country,
  //       nationality: currentFormValues.nationality,
  //       currentAddress: currentFormValues?.currentAddress,
  //       phoneNumbers: currentFormValues.updatedApplicantPhoneNumbers,
  //     });
  //   } else {
  //     // Fetch existing data from API and assign it to the form
  //     if (applicantPersonalInfo && actionType === "update") {
  //       console.log("Applicant info:", applicantPersonalInfo);
  //       form.reset({
  //         firstName: applicantPersonalInfo.firstName,
  //         lastName: applicantPersonalInfo.lastName,
  //         middleName: applicantPersonalInfo.middleName,
  //         nickName: applicantPersonalInfo.nickName,
  //         foreignName: applicantPersonalInfo.foreignName,
  //         emailAddress: applicantPersonalInfo?.email,
  //         gender: applicantPersonalInfo?.gender,
  //         birthdate: applicantPersonalInfo?.birthDate?.split("T")[0],
  //         maritalStatus: applicantPersonalInfo?.maritalStatus,
  //         country: applicantPersonalInfo.country,
  //         nationality: applicantPersonalInfo.nationality,
  //         currentAddress: applicantPersonalInfo?.currentAddress,
  //         phoneNumbers: applicantPersonalInfo.applicantPhoneNumbers,
  //       });
  //     }
  //   }
  // }, [applicantPersonalInfo, currentFormValues]);

  // const [isRefetching, setIsRefetching] = useState(false);

  const queryClient = useQueryClient();

  // const mutation = useMutation({
  //   mutationFn: updateApplicantPersonalInfo,
  //   onSuccess: async (response) => {
  //     setIsRefetching(true);
  //     await queryClient.invalidateQueries({ queryKey: ["applicantProfile"] });
  //     await queryClient.refetchQueries({ queryKey: ["applicantProfile"] });
  //     setIsRefetching(false);
  //     toast.success(response.message);
  //     onSaveProfile();
  //   },
  //   onError: (error: AxiosError<{ message: string }>) => {
  //     toast.success(error.response?.data.message);
  //   },
  // });

  // const handleProfileUpdate = (formData: PersonalInfoFormValues) => {
  //   // Proceed to next page
  //   if (actionType == "afterRegistration") {
  //     const createdPersonalInfo: ICreateApplicantPersonalInfoRequest = {
  //       firstName: formData.firstName,
  //       middleName: formData.middleName,
  //       email: formData.emailAddress,
  //       lastName: formData.lastName,
  //       nickname: formData.nickName,
  //       foreignName: formData.foreignName,
  //       gender: formData.gender,
  //       birthDate: formData.birthdate,
  //       maritalStatus: formData.maritalStatus,
  //       nationality: formData.nationality,
  //       country: formData.country,
  //       currentAddress: formData.currentAddress,
  //       updatedApplicantPhoneNumbers: formData.phoneNumbers,
  //     };

  //     onNextPage(createdPersonalInfo);
  //   } else {
  //     // Hit api and update the current personal information
  //     const updatedPersonalInfo: UpdateApplicantPersonalInfoRequest = {
  //       firstName: formData.firstName,
  //       middleName: formData.middleName,
  //       lastName: formData.lastName,
  //       nickname: formData.nickName,
  //       foreignName: formData.foreignName,
  //       gender: formData.gender,
  //       birthDate: formData.birthdate,
  //       maritalStatus: formData.maritalStatus,
  //       nationality: formData.nationality,
  //       country: formData.country,
  //       currentAddress: formData.currentAddress,
  //       updatedApplicantPhoneNumbers: formData.phoneNumbers,
  //     };

  //     console.log("Sending data:", updatedPersonalInfo);

  //     mutation.mutate(updatedPersonalInfo);
  //   }
  // };

  const formvalues = useWatch(profileForm);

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
        <div className="grid grid-cols-2 mb-6 gap-2">
          <div className="flex flex-col">
            <Label className="text-muted-foreground mb-2">
              First Name <span className="text-red-600 font-semibold">*</span>
            </Label>
            <Input
              {...profileForm.register("personalInformation.firstName")}
              type="text"
              placeholder="(e.g) John"
            />
            <p className="text-destructive">
              {
                profileForm.formState.errors.personalInformation?.firstName
                  ?.message
              }
            </p>
          </div>

          <div className="flex flex-col">
            <Label className="text-muted-foreground mb-2">
              Last Name <span className="text-red-600 font-semibold">*</span>
            </Label>
            <Input
              {...profileForm.register("personalInformation.lastName")}
              type="text"
              placeholder="(e.g) Doe"
            />

            <p className="text-destructive">
              {
                profileForm.formState.errors.personalInformation?.lastName
                  ?.message
              }
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 mb-6 gap-2">
          <div className="flex flex-col">
            <Label className="text-muted-foreground mb-2">
              Middle Name (optional)
            </Label>
            <Input
              {...profileForm.register("personalInformation.middleName")}
              type="text"
              placeholder="Enter your middle name"
            />
            <p className="text-destructive">
              {
                profileForm.formState.errors.personalInformation?.middleName
                  ?.message
              }
            </p>
          </div>

          <div className="flex flex-col">
            <Label className="text-muted-foreground mb-2">
              Nickname (optional)
            </Label>
            <Input
              {...profileForm.register("personalInformation.nickName")}
              type="text"
              placeholder="Enter your nickname"
            />
            {
              profileForm.formState.errors.personalInformation?.nickName
                ?.message
            }
          </div>
        </div>

        <div className="grid grid-cols-2">
          <div className="flex flex-col mb-4">
            <Label className="text-muted-foreground mb-2">
              Foreign Name (optional)
            </Label>
            <Input
              {...profileForm.register("personalInformation.foreignName")}
              type="text"
              placeholder="Enter your foreign name"
            />
            <p className="text-destructive">
              {profileForm.formState.errors.personalInformation?.message}
            </p>
          </div>
        </div>

        <Separator className="my-4" />

        <div className="flex flex-col mb-4">
          <Label className="text-muted-foreground mb-2">
            Email address <span className="text-red-600 font-semibold">*</span>
          </Label>
          <Input
            readOnly
            disabled
            {...profileForm.register("personalInformation.emailAddress")}
            type="email"
          />
        </div>

        {/* For multiple phone number field */}
        <FormMessage className="my-2">
          {
            profileForm.formState.errors.personalInformation?.phoneNumbers
              ?.phoneNumbers.message
          }
        </FormMessage>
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
                        name={`personalInformation.phoneNumbers.${index}.countryCode`}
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
                                  profileForm.formState.errors
                                    .personalInformation?.phoneNumbers?.[index]
                                    ?.countryCode?.message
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
                        {...profileForm.register(
                          `personalInformation.phoneNumbers.${index}.phoneNumber`,
                        )}
                      />
                      <FormMessage className="mt-2">
                        {
                          profileForm.formState.errors.personalInformation
                            ?.phoneNumbers?.[index]?.phoneNumber?.message
                        }
                      </FormMessage>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex justify-end">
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
              name="personalInformation.gender"
              control={control}
              render={({ field }) => {
                return (
                  <Select value={field.value} onValueChange={field.onChange}>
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
              {
                profileForm.formState.errors.personalInformation?.gender
                  ?.message
              }
            </p>
          </div>

          <div className="flex flex-col">
            <Label className="text-muted-foreground mb-2">
              Birthdate <span className="text-red-600 font-semibold">*</span>
            </Label>
            <Controller
              name="personalInformation.birthdate"
              control={control}
              render={({ field }) => <Input type="date" {...field} />}
            />

            <p className="text-destructive">
              {
                profileForm.formState.errors.personalInformation?.birthdate
                  ?.message
              }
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
              name="personalInformation.maritalStatus"
              control={control}
              render={({ field }) => {
                return (
                  <Select value={field.value} onValueChange={field.onChange}>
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
              {
                profileForm.formState.errors.personalInformation?.maritalStatus
                  ?.message
              }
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
              {...profileForm.register("personalInformation.currentAddress")}
              placeholder="(e.g) Street name, town, city"
            />
            <p className="text-destructive">
              {
                profileForm.formState.errors?.personalInformation
                  ?.currentAddress?.message
              }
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
              {...profileForm.register(
                "personalInformation.foreignCurrentAddress",
              )}
              placeholder="(e.g) Street name, town, city"
            />
            <p className="text-destructive">
              {
                profileForm.formState.errors?.personalInformation
                  ?.foreignCurrentAddress?.message
              }
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="flex gap-3">
            <div className="flex flex-col gap-1">
              <Label className="text-muted-foreground">
                Country <span className="text-red-600 font-semibold">*</span>
              </Label>
              <Controller
                name="personalInformation.country"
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
                        {
                          profileForm.formState.errors.personalInformation
                            ?.country?.message
                        }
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
                name="personalInformation.city"
                control={control}
                render={({ field }) => {
                  return (
                    <div>
                      <ComboBoxCity
                        country={profileForm.watch(
                          "personalInformation.country",
                        )}
                        onSelectCity={(selectedCity) =>
                          field.onChange(selectedCity)
                        }
                        value={field.value}
                        selectedCities={[]}
                      />
                      <p className="text-destructive">
                        {
                          profileForm.formState.errors.personalInformation?.city
                            ?.message
                        }
                      </p>
                    </div>
                  );
                }}
              />
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <Label className="text-muted-foreground">
              Nationality <span className="text-red-600 font-semibold">*</span>
            </Label>
            <Controller
              name="personalInformation.nationality"
              control={control}
              render={({ field }) => {
                return (
                  <div>
                    <Select onValueChange={field.onChange} value={field.value}>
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
                      {
                        profileForm.formState.errors.personalInformation
                          ?.nationality?.message
                      }
                    </p>
                  </div>
                );
              }}
            />
          </div>
          <div className="flex flex-col gap-1">
            <div className="flex flex-col gap-1">
              <div className="flex justify-between">
                <Label className="text-muted-foreground">
                  Security Question #1
                  <span className="text-red-600 font-semibold">*</span>
                  <SecurityQuestionsGuideline />
                </Label>
                <FormMessage>
                  {
                    profileForm.formState.errors.personalInformation
                      ?.firstSecurityQuestionId?.message
                  }
                </FormMessage>
              </div>

              <Controller
                name="personalInformation.firstSecurityQuestionId"
                control={control}
                render={({ field }) => {
                  return (
                    <div>
                      <ComboboxSecurityQuestion
                        value={field.value}
                        valueChange={(val) => {
                          field.onChange(val);
                          profileForm.trigger(
                            "personalInformation.firstSecurityQuestionId",
                          );
                          if (
                            selectedSecQuestions.includes(val) ||
                            !!profileForm.watch(
                              "personalInformation.firstSecurityQuestionId",
                            )
                          ) {
                            setSelectedSecQuestions((prev) => [...prev, val]);
                          }
                        }}
                        selectedValues={selectedSecQuestions}
                      />
                    </div>
                  );
                }}
              />
            </div>
            {profileForm.watch(
              "personalInformation.firstSecurityQuestionId",
            ) && (
              <div className="flex flex-col gap-1">
                <FormMessage className="self-end">
                  {
                    profileForm.formState.errors.personalInformation
                      ?.firstSecurityQuestionAnswer?.message
                  }
                </FormMessage>
                <Controller
                  name="personalInformation.firstSecurityQuestionAnswer"
                  control={control}
                  render={({ field }) => {
                    return (
                      <div>
                        <Input
                          {...field}
                          value={field.value}
                          onChange={field.onChange}
                          placeholder="Your answer..."
                        />
                      </div>
                    );
                  }}
                />
              </div>
            )}
          </div>
          <div className="flex flex-col gap-1">
            <div className="flex flex-col gap-1">
              <div className="flex justify-between">
                <Label className="text-muted-foreground">
                  Security Question #2
                  <span className="text-red-600 font-semibold">*</span>
                </Label>
                <FormMessage>
                  {
                    profileForm.formState.errors.personalInformation
                      ?.secondSecurityQuestionId?.message
                  }
                </FormMessage>
              </div>

              <Controller
                name="personalInformation.secondSecurityQuestionId"
                control={control}
                render={({ field }) => {
                  return (
                    <div>
                      <ComboboxSecurityQuestion
                        value={field.value}
                        valueChange={(val) => {
                          field.onChange(val);
                          profileForm.trigger(
                            "personalInformation.secondSecurityQuestionId",
                          );
                          if (
                            selectedSecQuestions.includes(val) ||
                            !!profileForm.watch(
                              "personalInformation.secondSecurityQuestionId",
                            )
                          ) {
                            setSelectedSecQuestions((prev) => [...prev, val]);
                          }
                        }}
                        selectedValues={selectedSecQuestions}
                      />{" "}
                    </div>
                  );
                }}
              />
            </div>
            {profileForm.watch(
              "personalInformation.secondSecurityQuestionId",
            ) && (
              <div className="flex flex-col gap-1">
                <FormMessage className="self-end">
                  {
                    profileForm.formState.errors.personalInformation
                      ?.secondSecurityQuestionAnswer?.message
                  }
                </FormMessage>
                <Controller
                  name="personalInformation.secondSecurityQuestionAnswer"
                  control={control}
                  render={({ field }) => {
                    return (
                      <div>
                        <Input
                          {...field}
                          onChange={field.onChange}
                          value={field.value}
                          placeholder="Your answer..."
                        />{" "}
                      </div>
                    );
                  }}
                />
              </div>
            )}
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

        {actionType === "afterRegistration" ? (
          <div className="flex justify-end items-center gap-2 mt-8">
            <Button type="button" variant="outline" onClick={onFillUpLater}>
              Fill up later
            </Button>
            {/* <Button onClick={() => onNextPage()}>Next</Button> */}
            <Button type="button" onClick={onNextPage}>
              Next
            </Button>
          </div>
        ) : (
          <div className="flex justify-end items-center gap-2 mt-8">
            {/* This will be changed in to cancel */}
            <Button variant="outline" onClick={() => onCancelProfileUpdate()}>
              Cancel
            </Button>
            <Button type="submit">Save</Button>
          </div>
        )}
      </ScrollArea>
    </>
  );
};

export default PersonalInformationFormDialog;
