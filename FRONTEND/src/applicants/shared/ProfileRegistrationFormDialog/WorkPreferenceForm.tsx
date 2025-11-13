import { Badge } from "@/components/ui/badge";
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
  SelectItem,
} from "@/components/ui/select";
import { DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { z } from "zod";
import { Control, Controller, UseFormReturn } from "react-hook-form";
import ComboBoxPreferredCountries from "../ComboBox/ComboBoxPreferredCountries";
import ComboBoxPreferredJobs from "../ComboBox/ComboBoxPreferredJobs";
import ComboBoxPreferredEmploymentType from "../ComboBox/ComboBoxPreferredEmploymentType";
import { X } from "lucide-react";
import { ICreateApplicantWorkPreferenceRequest } from "@/models/applicantModels/IApplicantInformation";
import { ProfileRegistrationFormType } from "./ProfileRegistrationFormDialog";
import ComboBoxIndustry from "@/client/shared/ComboBoxIndustry";

interface Currency {
  id: number;
  name: string;
  symbol: string;
  isoCode: string;
}

// Work Preference Form Schema

const workPreferenceFormSchema = z.object({
  dreamCountries: z
    .array(
      z.object({
        id: z.number().optional(),
        name: z.string(),
      }),
    )
    .min(1, "Select atleast one dream country"),
  preferredJobs: z
    .array(
      z.object({
        id: z.number().optional(),
        jobName: z.string(),
      }),
    )
    .min(1, "Select atleast one preferred job"),
  preferredEmpType: z
    .array(
      z.object({
        id: z.number().optional(),
        employmentTypeId: z.number(),
        employmentTypeName: z.string(),
      }),
    )
    .min(1, "Select atleast one"),
  currentSalaryCurrency: z.string({ message: "Please select" }).optional(),
  currentSalaryRangeFrom: z.preprocess(
    (val) => {
      const parsed = parseInt(val as string);
      return isNaN(parsed) ? undefined : parsed;
    },
    z
      .number({
        message: "Please input your current salary range",
      })
      .optional(),
  ),
  currentSalaryRangeTo: z.preprocess(
    (val) => {
      const parsed = parseInt(val as string);
      return isNaN(parsed) ? undefined : parsed;
    },
    z
      .number({
        message: "Please input your current salary range",
      })
      .optional(),
  ),
  currentSalaryType: z.string().min(1, "Select current salary type").optional(),
  expectedSalaryCurrency: z.string({ message: "Please select" }),
  expectedSalaryRangeFrom: z.preprocess(
    (val) => {
      const parsed = parseInt(val as string);
      return isNaN(parsed) ? undefined : parsed;
    },
    z.number({
      message: "Please input your expected salary range",
    }),
  ),
  expectedSalaryRangeTo: z.preprocess(
    (val) => {
      const parsed = parseInt(val as string);
      return isNaN(parsed) ? undefined : parsed;
    },
    z.number({
      message: "Please input your expected salary range",
    }),
  ),
  expectedSalaryType: z.string().min(1, "Select expected salary type"),
  availabilityToStart: z
    .string()
    .min(1, "Please select your answer here")
    .optional(),
});

type WorkPreferenceFormValues = z.infer<typeof workPreferenceFormSchema>;

const mockCurrencies: Currency[] = [
  {
    id: 1,
    name: "US Dollar",
    symbol: "$",
    isoCode: "USD",
  },
  {
    id: 2,
    name: "Euro",
    symbol: "€",
    isoCode: "EUR",
  },
  {
    id: 3,
    name: "Japanese Yen",
    symbol: "¥",
    isoCode: "JPY",
  },
  {
    id: 4,
    name: "Philippine Peso",
    symbol: "₱",
    isoCode: "PHP",
  },
  {
    id: 5,
    name: "British Pound",
    symbol: "£",
    isoCode: "GBP",
  },
  {
    id: 6,
    name: "Indian Rupee",
    symbol: "₹",
    isoCode: "INR",
  },
  {
    id: 7,
    name: "Canadian Dollar",
    symbol: "$",
    isoCode: "CAD",
  },
  {
    id: 8,
    name: "Australian Dollar",
    symbol: "$",
    isoCode: "AUD",
  },
  {
    id: 9,
    name: "Chinese Yuan",
    symbol: "¥",
    isoCode: "CNY",
  },
  {
    id: 10,
    name: "South Korean Won",
    symbol: "₩",
    isoCode: "KRW",
  },
  {
    id: 11,
    name: "Swiss Franc",
    symbol: "CHF",
    isoCode: "CHF",
  },
  {
    id: 12,
    name: "New Zealand Dollar",
    symbol: "$",
    isoCode: "NZD",
  },
  {
    id: 13,
    name: "Singapore Dollar",
    symbol: "$",
    isoCode: "SGD",
  },
  {
    id: 14,
    name: "Thai Baht",
    symbol: "฿",
    isoCode: "THB",
  },
  {
    id: 15,
    name: "Hong Kong Dollar",
    symbol: "$",
    isoCode: "HKD",
  },
  {
    id: 16,
    name: "Malaysian Ringgit",
    symbol: "RM",
    isoCode: "MYR",
  },
  {
    id: 17,
    name: "Indonesian Rupiah",
    symbol: "Rp",
    isoCode: "IDR",
  },
  {
    id: 18,
    name: "Vietnamese Dong",
    symbol: "₫",
    isoCode: "VND",
  },
  {
    id: 19,
    name: "Brazilian Real",
    symbol: "R$",
    isoCode: "BRL",
  },
  {
    id: 20,
    name: "Mexican Peso",
    symbol: "$",
    isoCode: "MXN",
  },
];

type Props = {
  profileForm: UseFormReturn<ProfileRegistrationFormType>; // Pass the central form
  control: Control<ProfileRegistrationFormType>;
  onNextPage: () => void; // This prop is used during registration for clicking "Next" btn
  onPrevPage: () => void; // This prop is used during registration for clicking "Prev" btn

  actionType: "afterRegistration" | "update"; // whether this modal is used after registration or for updating profile
  currentFormValues: ICreateApplicantWorkPreferenceRequest | undefined;

  onSaveProfile: () => void; // This prop is used when updating profile

  onCancelProfileUpdate: () => void; // This prop is used when canceling profile update
};

const WorkPreferenceForm = ({
  profileForm,
  control,
  onNextPage,
  onPrevPage,
  actionType,
  currentFormValues,
  onSaveProfile,
  onCancelProfileUpdate,
}: Props) => {
  return (
    <>
      <div className="mt-3 pr-6">
        <DialogTitle className="text-center flex justify-center items-center gap-3 text-2xl font-bold mb-2">
          Work Preferences
        </DialogTitle>
        <DialogDescription className="text-center text-muted-foreground text-sm">
          The following questions would help us to tailor job recommendations
          for you. Read each question to identify the answer that best describes
          your preference.
        </DialogDescription>
      </div>
      <ScrollArea
        className="h-[calc(100vh-340px)] mt-4 pr-6 pb-6"
        viewportRef={null}
      >
        <div className="flex flex-col gap-y-8">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-x-2">
              <Badge className="px-2">1</Badge>
              <Label className="text-muted-foreground">
                My Dream Country to Work:
                <span className="text-red-600 font-semibold"> *</span>
              </Label>
            </div>

            <Controller
              name="preferences.dreamCountries"
              control={control}
              render={({ field }) => {
                return (
                  <ComboBoxPreferredCountries
                    onSelectCountry={(selectedCountry) => {
                      field.onChange([
                        ...field.value,
                        { name: selectedCountry },
                      ]);
                    }}
                    selectedCountries={field.value}
                  />
                );
              }}
            />

            <p className="text-destructive text-sm">
              {
                profileForm.formState.errors.preferences?.dreamCountries
                  ?.message
              }
            </p>
            {/* List applicant's preferred countries */}
            {profileForm.watch(`preferences.dreamCountries`).length > 0 ? (
              <div className="mt-2 flex gap-2">
                {profileForm
                  .watch(`preferences.dreamCountries`)
                  .map((dreamCountry, index) => {
                    return (
                      <div
                        key={index}
                        className="flex justify-between items-center px-2 py-1 text-sm rounded-full border border-input "
                      >
                        <p className="mr-3 text-xs">{dreamCountry.name}</p>

                        <X
                          className="w-4 h-4 cursor-pointer"
                          onClick={() => {
                            profileForm.setValue(
                              `preferences.dreamCountries`,
                              profileForm
                                .getValues(`preferences.dreamCountries`)
                                .filter(
                                  (country) =>
                                    country.name !== dreamCountry.name,
                                ),
                            );
                          }}
                        />
                      </div>
                    );
                  })}
              </div>
            ) : (
              <p className="text-muted-foreground italic text-center">
                Not provided...
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <Badge className="px-2">2</Badge>
              <Label className="text-muted-foreground">
                Preferred Industries
                <span className="text-red-600 font-semibold"> *</span>
              </Label>
            </div>

            <Controller
              name="preferences.preferredIndustries"
              control={profileForm.control}
              render={({ field }) => {
                return (
                  <ComboBoxIndustry
                    onSelectedIndustry={(selectedIndustry) => {
                      profileForm.setValue("preferences.preferredIndustries", [
                        ...profileForm.getValues().preferences
                          .preferredIndustries,
                        { industryName: selectedIndustry },
                      ]);
                    }}
                    selectedIndustries={field.value.map((selectedInd) => {
                      return { name: selectedInd.industryName };
                    })}
                    disabled={false} // onSelectPrefJob={(selectedPrefJob) => {
                    value={""} //   form.setValue("preferredJobs", [
                    //     ...form.getValues().preferredJobs,
                    //     { jobName: selectedPrefJob },
                    //   ]);
                    // }}
                    // selectedPrefJobs={field.value}
                  />
                );
              }}
            />

            <p className="text-destructive text-sm">
              {
                profileForm.formState.errors.preferences?.preferredIndustries
                  ?.message
              }
            </p>

            {profileForm.watch(`preferences.preferredIndustries`).length !=
            0 ? (
              <div className="mt-2 flex flex-wrap gap-2">
                {profileForm
                  .watch(`preferences.preferredIndustries`)
                  .map((prefIndustry, index) => {
                    return (
                      <div
                        key={index}
                        className="flex justify-between items-center space-x-2 px-2 py-1 text-sm rounded-full border border-input "
                      >
                        <p className=" text-xs">{prefIndustry.industryName}</p>

                        <X
                          className="w-4 h-4 cursor-pointer"
                          onClick={() => {
                            profileForm.setValue(
                              `preferences.preferredIndustries`,
                              profileForm
                                .getValues(`preferences.preferredIndustries`)
                                .filter(
                                  (selectedPrefJob) =>
                                    selectedPrefJob.industryName !==
                                    prefIndustry.industryName,
                                ),
                            );
                          }}
                        />
                      </div>
                    );
                  })}
              </div>
            ) : (
              <div>
                <p className="text-muted-foreground italic text-center">
                  Not provided...
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <Badge className="px-2">3</Badge>
              <Label className="text-muted-foreground">
                Preferred Jobs
                <span className="text-red-600 font-semibold"> *</span>
              </Label>
            </div>

            <Controller
              name="preferences.preferredJobs"
              control={profileForm.control}
              render={({ field }) => {
                return (
                  <ComboBoxPreferredJobs
                    onSelectPrefJob={(selectedPrefJob) => {
                      profileForm.setValue("preferences.preferredJobs", [
                        ...profileForm.getValues().preferences.preferredJobs,
                        { jobName: selectedPrefJob },
                      ]);
                    }}
                    selectedPrefJobs={field.value}
                  />
                );
              }}
            />

            <p className="text-destructive text-sm">
              {profileForm.formState.errors.preferences?.preferredJobs?.message}
            </p>

            {profileForm.watch(`preferences.preferredJobs`).length != 0 ? (
              <div className="mt-2 flex gap-2">
                {profileForm
                  .watch(`preferences.preferredJobs`)
                  .map((prefJob, index) => {
                    return (
                      <div
                        key={index}
                        className="flex justify-between items-center px-2 py-1 text-sm rounded-full border border-input "
                      >
                        <p className="mr-3 text-xs">{prefJob.jobName}</p>

                        <X
                          className="w-4 h-4 cursor-pointer"
                          onClick={() => {
                            profileForm.setValue(
                              `preferences.preferredJobs`,
                              profileForm
                                .getValues(`preferences.preferredJobs`)
                                .filter(
                                  (selectedPrefJob) =>
                                    selectedPrefJob.jobName !== prefJob.jobName,
                                ),
                            );
                          }}
                        />
                      </div>
                    );
                  })}
              </div>
            ) : (
              <p className="text-muted-foreground italic text-center">
                Not provided...
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <Badge className="px-2">4</Badge>
              <Label className="text-muted-foreground">
                Preferred Employment Type:
                <span className="text-red-600 font-semibold"> *</span>
              </Label>
            </div>

            <Controller
              name="preferences.preferredEmpType"
              control={control}
              render={({ field }) => {
                return (
                  <ComboBoxPreferredEmploymentType
                    onSelectPrefEmpType={(
                      selectedEmpTypeId,
                      selectedEmpTypeName,
                    ) => {
                      profileForm.setValue("preferences.preferredEmpType", [
                        ...profileForm.getValues(
                          "preferences.preferredEmpType",
                        ),
                        {
                          employmentTypeId: selectedEmpTypeId,
                          employmentTypeName: selectedEmpTypeName,
                        },
                      ]);
                    }}
                    selectedPrefEmpType={field.value}
                  />
                );
              }}
            />

            <p className="text-destructive text-sm">
              {
                profileForm.formState.errors.preferences?.preferredEmpType
                  ?.message
              }
            </p>

            {profileForm.watch(`preferences.preferredEmpType`).length > 0 ? (
              <div className="mt-2 flex gap-2">
                {profileForm
                  .watch(`preferences.preferredEmpType`)
                  .map((prefEmpType, index) => {
                    return (
                      <div
                        key={index}
                        className="flex justify-between items-center px-2 py-1 text-sm rounded-full border border-input "
                      >
                        <p className="mr-3 text-xs">
                          {prefEmpType.employmentTypeName}
                        </p>

                        <X
                          className="w-4 h-4 cursor-pointer"
                          onClick={() => {
                            profileForm.setValue(
                              `preferences.preferredEmpType`,
                              profileForm
                                .getValues(`preferences.preferredEmpType`)
                                .filter(
                                  (selectedPrefEmpType) =>
                                    selectedPrefEmpType.employmentTypeName !==
                                    prefEmpType.employmentTypeName,
                                ),
                            );
                          }}
                        />
                      </div>
                    );
                  })}
              </div>
            ) : (
              <p className="text-muted-foreground italic text-center">
                Not provided...
              </p>
            )}

            {/* <div className="mt-2 flex gap-2">
                <Badge variant="secondary">Part-time</Badge>
                <Badge variant="secondary">Freelance</Badge>
                <Badge variant="secondary">Project Based</Badge>
              </div> */}
          </div>

          <div className="flex flex-col ">
            <div className="flex items-center gap-1 mb-2">
              <Badge className="px-2 ">5</Badge>
              <Label className="text-muted-foreground">
                My Current Salary (optional):
              </Label>
            </div>

            <div className="grid grid-cols-salary-cols-grid mb-3 gap-2">
              <div className="flex flex-col gap-1">
                <Label className="text-muted-foreground mb-2">Currency:</Label>

                <Controller
                  name="preferences.currentSalaryCurrency"
                  control={control}
                  render={({ field }) => {
                    return (
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select here..." />
                        </SelectTrigger>
                        <SelectContent>
                          {mockCurrencies.map((currency) => {
                            return (
                              <SelectItem value={currency.isoCode}>
                                {currency.symbol} ({currency.isoCode})
                              </SelectItem>
                            );
                          })}
                        </SelectContent>
                      </Select>
                    );
                  }}
                />

                <p className="text-destructive text-sm">
                  {
                    profileForm.formState.errors.preferences
                      ?.currentSalaryCurrency?.message
                  }
                </p>
              </div>
              <div className="flex flex-col gap-1">
                <Label className="text-muted-foreground mb-2">From</Label>
                <Controller
                  name="preferences.currentSalaryRangeFrom"
                  control={control}
                  render={({ field }) => {
                    return (
                      <Input
                        type="number"
                        min={0}
                        placeholder="Salary Range (from)"
                        {...field}
                      />
                    );
                  }}
                />
                <p className="text-destructive text-sm">
                  {
                    profileForm.formState.errors.preferences
                      ?.currentSalaryRangeFrom?.message
                  }
                </p>
              </div>

              <div className="flex flex-col gap-1">
                <Label className="text-muted-foreground mb-2">To</Label>
                <Controller
                  name="preferences.currentSalaryRangeTo"
                  control={control}
                  render={({ field }) => {
                    return (
                      <Input
                        type="number"
                        min={0}
                        placeholder="Salary Range (to)"
                        {...field}
                      />
                    );
                  }}
                />

                <p className="text-destructive text-sm">
                  {
                    profileForm.formState.errors.preferences
                      ?.currentSalaryRangeTo?.message
                  }
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <Controller
                name="preferences.currentSalaryType"
                control={control}
                render={({ field }) => {
                  return (
                    <div className="grid grid-cols-2">
                      <div className="flex gap-2">
                        <RadioGroup
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          className="flex "
                        >
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="monthly" id="r1" />
                            <Label htmlFor="r1">Monthly</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="anually" id="r2" />
                            <Label htmlFor="r2">Annually</Label>
                          </div>
                        </RadioGroup>
                      </div>
                    </div>
                  );
                }}
              />
              <p className="text-destructive text-sm">
                {
                  profileForm.formState.errors.preferences?.currentSalaryType
                    ?.message
                }
              </p>
            </div>
          </div>

          <div className="flex flex-col">
            <div className="flex items-center gap-1 mb-2">
              <Badge className="px-2 ">7</Badge>
              <Label className="text-muted-foreground">
                My Expected Salary{" "}
                <span className="text-red-600 font-semibold">*</span>:
              </Label>
            </div>

            <div className="grid grid-cols-salary-cols-grid mb-3 gap-2">
              <div className="flex flex-col gap-1">
                <Label className="text-muted-foreground mb-2">Currency:</Label>
                <Select>
                  <Controller
                    name="preferences.expectedSalaryCurrency"
                    control={control}
                    render={({ field }) => {
                      return (
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select here..." />
                          </SelectTrigger>
                          <SelectContent>
                            {mockCurrencies.map((currency) => {
                              return (
                                <SelectItem value={currency.isoCode}>
                                  {currency.symbol} ({currency.isoCode})
                                </SelectItem>
                              );
                            })}
                          </SelectContent>
                        </Select>
                      );
                    }}
                  />
                </Select>
                <p className="text-destructive text-sm">
                  {
                    profileForm.formState.errors.preferences
                      ?.expectedSalaryCurrency?.message
                  }
                </p>
              </div>
              <div className="flex flex-col gap-1">
                <Label className="text-muted-foreground mb-2">
                  From <span className="text-red-600 font-semibold">*</span>
                </Label>
                <Controller
                  name="preferences.expectedSalaryRangeFrom"
                  control={control}
                  render={({ field }) => {
                    return (
                      <Input
                        type="number"
                        min={0}
                        placeholder="Salary Range (from)"
                        {...field}
                      />
                    );
                  }}
                />

                <p className="text-destructive text-sm">
                  {
                    profileForm.formState.errors.preferences
                      ?.expectedSalaryRangeFrom?.message
                  }
                </p>
              </div>

              <div className="flex flex-col gap-1">
                <Label className="text-muted-foreground mb-2">
                  To <span className="text-red-600 font-semibold">*</span>
                </Label>
                <Controller
                  name="preferences.expectedSalaryRangeTo"
                  control={control}
                  render={({ field }) => {
                    return (
                      <Input
                        type="number"
                        min={0}
                        placeholder="Salary Range (to)"
                        {...field}
                      />
                    );
                  }}
                />
                <p className="text-destructive text-sm">
                  {
                    profileForm.formState.errors.preferences
                      ?.expectedSalaryRangeTo?.message
                  }
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <Controller
                name="preferences.expectedSalaryType"
                control={control}
                render={({ field }) => {
                  return (
                    <div className="grid grid-cols-2">
                      <div className="flex gap-2">
                        <RadioGroup
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          className="flex "
                        >
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="monthly" id="r3" />
                            <Label htmlFor="r3">Monthly</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="anually" id="r4" />
                            <Label htmlFor="r4">Annually</Label>
                          </div>
                        </RadioGroup>
                      </div>
                    </div>
                  );
                }}
              />

              <p className="text-destructive text-sm">
                {
                  profileForm.formState.errors.preferences?.expectedSalaryType
                    ?.message
                }
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="flex flex-col gap-1 mb-5">
              <div className="flex items-center gap-1 mb-2">
                <Badge className="px-2 ">8</Badge>
                <Label className="text-muted-foreground">
                  Availability to Start (Optional):
                </Label>
              </div>

              <Controller
                name="preferences.availabilityToStart"
                control={control}
                render={({ field }) => {
                  return (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="">
                        <SelectValue placeholder="Select your availability to start" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectItem value="immediate">Immediate</SelectItem>
                          <SelectItem value="2-weeks">After 2 weeks</SelectItem>
                          <SelectItem value="1-month">After 1 month</SelectItem>
                          <SelectItem value="2-months">
                            After 2 months
                          </SelectItem>
                          <SelectItem value="3-months">
                            After 3 months
                          </SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  );
                }}
              />

              <p className="text-destructive text-sm">
                {
                  profileForm.formState.errors.preferences?.availabilityToStart
                    ?.message
                }
              </p>
            </div>
          </div>
        </div>

        {actionType === "afterRegistration" ? (
          <div className="flex justify-between items-center gap-2 mt-8">
            <Button
              variant="outline"
              type="button"
              onClick={() => onPrevPage()}
            >
              Previous
            </Button>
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
            <Button onClick={() => onSaveProfile()}>Save</Button>
          </div>
        )}
      </ScrollArea>
    </>
  );
};

export default WorkPreferenceForm;
