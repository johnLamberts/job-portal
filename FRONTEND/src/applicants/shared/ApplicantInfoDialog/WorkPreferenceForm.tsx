import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, FormProvider, useForm, useWatch } from "react-hook-form";
import { useEffect, useState } from "react";
import ComboBoxPreferredCountries from "../ComboBox/ComboBoxPreferredCountries";
import ComboBoxPreferredJobs from "../ComboBox/ComboBoxPreferredJobs";
import ComboBoxPreferredEmploymentType from "../ComboBox/ComboBoxPreferredEmploymentType";
import { X } from "lucide-react";
import {
  IApplicantWorkPreferenceResponse,
  ICreateApplicantWorkPreferenceRequest,
} from "@/models/applicantModels/IApplicantInformation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getApplicantWorkPreferences,
  updateApplicantWorkPreferences,
} from "@/services/applicant/applicantProfileService";
import { aC, dr } from "node_modules/@fullcalendar/core/internal-common";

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
      })
    )
    .min(1, "Select atleast one dream country"),
  preferredJobs: z
    .array(
      z.object({
        id: z.number().optional(),
        jobName: z.string(),
      })
    )
    .min(1, "Select atleast one preferred job"),
  preferredEmpType: z
    .array(
      z.object({
        id: z.number().optional(),
        employmentTypeId: z.number(),
        employmentTypeName: z.string(),
      })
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
      .optional()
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
      .optional()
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
    })
  ),
  expectedSalaryRangeTo: z.preprocess(
    (val) => {
      const parsed = parseInt(val as string);
      return isNaN(parsed) ? undefined : parsed;
    },
    z.number({
      message: "Please input your expected salary range",
    })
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
  onNextPage: (data: ICreateApplicantWorkPreferenceRequest) => void; // This prop is used during registration for clicking "Next" btn
  onPrevPage: () => void; // This prop is used during registration for clicking "Prev" btn

  actionType: "afterRegistration" | "update"; // whether this modal is used after registration or for updating profile
  currentFormValues: ICreateApplicantWorkPreferenceRequest | undefined;

  onSaveProfile: () => void; // This prop is used when updating profile

  onCancelProfileUpdate: () => void; // This prop is used when canceling profile update
};

const WorkPreferenceForm = ({
  onNextPage,
  onPrevPage,
  actionType,
  currentFormValues,
  onSaveProfile,
  onCancelProfileUpdate,
}: Props) => {
  const form = useForm<WorkPreferenceFormValues>({
    resolver: zodResolver(workPreferenceFormSchema),
    defaultValues: {
      dreamCountries: [],
      preferredJobs: [],
      preferredEmpType: [],
      currentSalaryCurrency: undefined,
      currentSalaryRangeFrom: undefined,
      currentSalaryRangeTo: undefined,
      expectedSalaryCurrency: undefined,
      expectedSalaryRangeFrom: undefined,
      expectedSalaryRangeTo: undefined,
    },
  });

  const formStateValues = useWatch(form);
  console.log(formStateValues);
  console.error(form.formState.errors);

  const {
    data: applicantWorkPreferences,
    isLoading,
    error,
  } = useQuery({
    queryFn: getApplicantWorkPreferences,
    queryKey: ["applicantWorkPreferences"],
  });

  useEffect(() => {
    if (actionType === "afterRegistration" && currentFormValues !== undefined) {
      form.reset(populateFormValues(undefined, currentFormValues));
    } else {
      if (actionType === "update" && applicantWorkPreferences) {
        form.reset(populateFormValues(applicantWorkPreferences, undefined));
      }
    }
  }, [applicantWorkPreferences]);

  const populateFormValues = (
    applicantWorkPreferences: IApplicantWorkPreferenceResponse | undefined,
    currentFormValues: ICreateApplicantWorkPreferenceRequest | undefined
  ) => {
    const toFormSchema: WorkPreferenceFormValues = {
      dreamCountries: [],
      preferredJobs: [],
      preferredEmpType: [],
      currentSalaryCurrency: "",
      currentSalaryRangeFrom: 0,
      currentSalaryRangeTo: 0,
      currentSalaryType: "",
      expectedSalaryCurrency: "",
      expectedSalaryRangeFrom: 0,
      expectedSalaryRangeTo: 0,
      expectedSalaryType: "",
      availabilityToStart: undefined,
    };

    if (actionType === "afterRegistration" && currentFormValues !== undefined) {
      // Transform and populate dream countries field
      toFormSchema.dreamCountries =
        currentFormValues.updatedApplicantPrefLocations.map((prefLocation) => {
          const dreamCountry: {
            name: string;
            id?: number | undefined;
          } = { id: undefined, name: prefLocation.locationName };

          return dreamCountry;
        });

      // Transform and populate applicant preferred jobs
      toFormSchema.preferredJobs =
        currentFormValues.updatedApplicantPrefJobs.map((prefJob) => {
          const preferredJob = {
            id: undefined,
            jobName: prefJob.jobName,
          };

          return preferredJob;
        });

      // Transform and populate applicant preferred employment type
      toFormSchema.preferredEmpType =
        currentFormValues.updatedApplicantPrefEmpTypes.map((prefEmpType) => {
          return {
            id: undefined,
            employmentTypeId: prefEmpType.employmentTypeId,
            employmentTypeName: prefEmpType.employmentTypeName,
          };
        });

      toFormSchema.currentSalaryCurrency =
        currentFormValues.currentSalaryCurrency;

      toFormSchema.currentSalaryRangeFrom =
        currentFormValues.currentSalaryRangeFrom;

      toFormSchema.currentSalaryRangeTo =
        currentFormValues.currentSalaryRangeTo;

      toFormSchema.currentSalaryType = currentFormValues.currentSalaryType;

      toFormSchema.expectedSalaryCurrency =
        currentFormValues.expectedSalaryCurrency;

      toFormSchema.expectedSalaryRangeFrom =
        currentFormValues.expectedSalaryRangeFrom;

      toFormSchema.expectedSalaryRangeTo =
        currentFormValues.expectedSalaryRangeTo;

      toFormSchema.expectedSalaryType = currentFormValues.expectedSalaryType;

      toFormSchema.availabilityToStart = currentFormValues.availabilityToStart;

      return toFormSchema;
    }

    if (actionType === "update" && applicantWorkPreferences) {
      // Transform and populate dream countries field
      toFormSchema.dreamCountries =
        applicantWorkPreferences.preferredLocations.map((prefLocation) => {
          const dreamCountry: {
            name: string;
            id?: number | undefined;
          } = { id: undefined, name: prefLocation.locationName };

          return dreamCountry;
        });

      // Transform and populate applicant preferred jobs
      toFormSchema.preferredJobs = applicantWorkPreferences.preferredJobs.map(
        (prefJob) => {
          const preferredJob = {
            id: undefined,
            jobName: prefJob.jobName,
          };

          return preferredJob;
        }
      );

      // Transform and populate applicant preferred employment type
      toFormSchema.preferredEmpType =
        applicantWorkPreferences.preferredEmploymentTypes.map((prefEmpType) => {
          return {
            id: undefined,
            employmentTypeId: prefEmpType.employmentTypeId,
            employmentTypeName: prefEmpType.employmentTypeName,
          };
        });

      toFormSchema.currentSalaryCurrency =
        applicantWorkPreferences.currentSalaryCurrency;

      toFormSchema.currentSalaryRangeFrom =
        applicantWorkPreferences.currentSalaryRangeFrom;

      toFormSchema.currentSalaryRangeTo =
        applicantWorkPreferences.currentSalaryRangeTo;

      toFormSchema.currentSalaryType =
        applicantWorkPreferences.currentSalaryType;

      toFormSchema.expectedSalaryCurrency =
        applicantWorkPreferences.expectedSalaryCurrency;

      toFormSchema.expectedSalaryRangeFrom =
        applicantWorkPreferences.expectedSalaryRangeFrom;

      toFormSchema.expectedSalaryRangeTo =
        applicantWorkPreferences.expectedSalaryRangeTo;

      toFormSchema.expectedSalaryType =
        applicantWorkPreferences.expectedSalaryType;

      return toFormSchema;
    }
  };

  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: updateApplicantWorkPreferences,
    onSuccess: async (response) => {
      await queryClient.invalidateQueries({
        queryKey: ["applicantWorkPreference"] as const,
      });
      console.log(response);
    },
  });

  const handleWorkPrefFormSubmit = (formData: WorkPreferenceFormValues) => {
    // Set the values
    const applicantWorkPreference: ICreateApplicantWorkPreferenceRequest = {
      updatedApplicantPrefLocations: formData.dreamCountries.map(
        (dreamCountry) => {
          return { id: dreamCountry.id, locationName: dreamCountry.name };
        }
      ),
      updatedApplicantPrefJobs: formData.preferredJobs.map((preferredJob) => {
        return { id: preferredJob.id, jobName: preferredJob.jobName };
      }),
      updatedApplicantPrefEmpTypes: formData.preferredEmpType.map(
        (preferredEmpType) => {
          return {
            id: preferredEmpType.id,
            employmentTypeId: preferredEmpType.employmentTypeId,
            employmentTypeName: preferredEmpType.employmentTypeName,
          };
        }
      ),
      currentSalaryCurrency: formData.currentSalaryCurrency,
      currentSalaryRangeFrom: formData.currentSalaryRangeFrom,
      currentSalaryRangeTo: formData.currentSalaryRangeTo,
      currentSalaryType: formData.currentSalaryType,
      expectedSalaryCurrency: formData.expectedSalaryCurrency,
      expectedSalaryRangeFrom: formData.expectedSalaryRangeFrom,
      expectedSalaryRangeTo: formData.expectedSalaryRangeTo,
      expectedSalaryType: formData.expectedSalaryType,
      availabilityToStart: formData.availabilityToStart,
    };

    if (actionType === "afterRegistration") {
      console.log("Current work pref form values: ", applicantWorkPreference);
      onNextPage(applicantWorkPreference);
    } else {
      console.log(
        "work pref form values to send in api: ",
        applicantWorkPreference
      );
      mutation.mutate(applicantWorkPreference);
    }
  };
  return (
    <>
      <div className="mt-3 pr-6">
        <DialogTitle className="text-center flex justify-center items-center gap-3 text-2xl font-bold mb-2">
          Work Preferences
        </DialogTitle>
        <DialogDescription className="text-center text-muted-foreground text-sm">
          The following questions will help you identify your work preferences.
          Read each question to identify the answer that best describes your
          preference.
        </DialogDescription>
      </div>
      <ScrollArea
        className="h-[calc(100vh-340px)] mt-4 pr-6 pb-6"
        viewportRef={null}
      >
        <FormProvider {...form}>
          <form
            onSubmit={form.handleSubmit(handleWorkPrefFormSubmit)}
            className="flex flex-col gap-y-8"
          >
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-x-2">
                <Badge className="px-2">1</Badge>
                <Label className="text-muted-foreground">
                  My Dream Country to Work:
                </Label>
              </div>

              <Controller
                name="dreamCountries"
                control={form.control}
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
                {form.formState.errors.dreamCountries?.message}
              </p>
              {/* List applicant's preferred countries */}
              {form.watch(`dreamCountries`).length > 0 ? (
                <div className="mt-2 flex gap-2">
                  {form.watch(`dreamCountries`).map((dreamCountry, index) => {
                    return (
                      <div
                        key={index}
                        className="flex justify-between items-center px-2 py-1 text-sm rounded-full border border-input "
                      >
                        <p className="mr-3 text-xs">{dreamCountry.name}</p>

                        <X
                          className="w-4 h-4 cursor-pointer"
                          onClick={() => {
                            form.setValue(
                              `dreamCountries`,
                              form
                                .getValues(`dreamCountries`)
                                .filter(
                                  (country) =>
                                    country.name !== dreamCountry.name
                                )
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
                <Label className="text-muted-foreground">Preferred Jobs</Label>
              </div>

              <Controller
                name="preferredJobs"
                control={form.control}
                render={({ field }) => {
                  return (
                    <ComboBoxPreferredJobs
                      onSelectPrefJob={(selectedPrefJob) => {
                        form.setValue("preferredJobs", [
                          ...form.getValues().preferredJobs,
                          { jobName: selectedPrefJob },
                        ]);
                      }}
                      selectedPrefJobs={field.value}
                    />
                  );
                }}
              />

              <p className="text-destructive text-sm">
                {form.formState.errors.preferredJobs?.message}
              </p>

              {form.watch(`preferredJobs`).length != 0 ? (
                <div className="mt-2 flex gap-2">
                  {form.watch(`preferredJobs`).map((prefJob, index) => {
                    return (
                      <div
                        key={index}
                        className="flex justify-between items-center px-2 py-1 text-sm rounded-full border border-input "
                      >
                        <p className="mr-3 text-xs">{prefJob.jobName}</p>

                        <X
                          className="w-4 h-4 cursor-pointer"
                          onClick={() => {
                            form.setValue(
                              `preferredJobs`,
                              form
                                .getValues(`preferredJobs`)
                                .filter(
                                  (selectedPrefJob) =>
                                    selectedPrefJob.jobName !== prefJob.jobName
                                )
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
                <Badge className="px-2">3</Badge>
                <Label className="text-muted-foreground">
                  Preferred Employment Type (optional):
                </Label>
              </div>

              <Controller
                name="preferredEmpType"
                control={form.control}
                render={({ field }) => {
                  return (
                    <ComboBoxPreferredEmploymentType
                      onSelectPrefEmpType={(
                        selectedEmpTypeId,
                        selectedEmpTypeName
                      ) => {
                        form.setValue("preferredEmpType", [
                          ...form.getValues("preferredEmpType"),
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
                {form.formState.errors.preferredEmpType?.message}
              </p>

              {form.watch(`preferredEmpType`).length > 0 ? (
                <div className="mt-2 flex gap-2">
                  {form.watch(`preferredEmpType`).map((prefEmpType, index) => {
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
                            form.setValue(
                              `preferredEmpType`,
                              form
                                .getValues(`preferredEmpType`)
                                .filter(
                                  (selectedPrefEmpType) =>
                                    selectedPrefEmpType.employmentTypeName !==
                                    prefEmpType.employmentTypeName
                                )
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
                <Badge className="px-2 ">4</Badge>
                <Label className="text-muted-foreground">
                  My Current Salary (optional):
                </Label>
              </div>

              <div className="grid grid-cols-salary-cols-grid mb-3 gap-2">
                <div className="flex flex-col gap-1">
                  <Label className="text-muted-foreground mb-2">
                    Currency:
                  </Label>

                  <Controller
                    name="currentSalaryCurrency"
                    control={form.control}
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
                    {form.formState.errors.currentSalaryCurrency?.message}
                  </p>
                </div>
                <div className="flex flex-col gap-1">
                  <Label className="text-muted-foreground mb-2">From</Label>
                  <Controller
                    name="currentSalaryRangeFrom"
                    control={form.control}
                    render={({ field }) => {
                      return (
                        <Input
                          type="number"
                          placeholder="Salary Range (from)"
                          {...field}
                        />
                      );
                    }}
                  />
                  <p className="text-destructive text-sm">
                    {form.formState.errors.currentSalaryRangeFrom?.message}
                  </p>
                </div>

                <div className="flex flex-col gap-1">
                  <Label className="text-muted-foreground mb-2">To</Label>
                  <Controller
                    name="currentSalaryRangeTo"
                    control={form.control}
                    render={({ field }) => {
                      return (
                        <Input
                          type="number"
                          placeholder="Salary Range (to)"
                          {...field}
                        />
                      );
                    }}
                  />

                  <p className="text-destructive text-sm">
                    {form.formState.errors.currentSalaryRangeTo?.message}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <Controller
                  name="currentSalaryType"
                  control={form.control}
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
                  {form.formState.errors.currentSalaryType?.message}
                </p>
              </div>
            </div>

            <div className="flex flex-col">
              <div className="flex items-center gap-1 mb-2">
                <Badge className="px-2 ">5</Badge>
                <Label className="text-muted-foreground">
                  My Expected Salary{" "}
                  <span className="text-red-600 font-semibold">*</span>:
                </Label>
              </div>

              <div className="grid grid-cols-salary-cols-grid mb-3 gap-2">
                <div className="flex flex-col gap-1">
                  <Label className="text-muted-foreground mb-2">
                    Currency:
                  </Label>
                  <Select>
                    <Controller
                      name="expectedSalaryCurrency"
                      control={form.control}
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
                    {form.formState.errors.expectedSalaryCurrency?.message}
                  </p>
                </div>
                <div className="flex flex-col gap-1">
                  <Label className="text-muted-foreground mb-2">
                    From <span className="text-red-600 font-semibold">*</span>
                  </Label>
                  <Controller
                    name="expectedSalaryRangeFrom"
                    control={form.control}
                    render={({ field }) => {
                      return (
                        <Input
                          type="number"
                          placeholder="Salary Range (from)"
                          {...field}
                        />
                      );
                    }}
                  />

                  <p className="text-destructive text-sm">
                    {form.formState.errors.expectedSalaryRangeFrom?.message}
                  </p>
                </div>

                <div className="flex flex-col gap-1">
                  <Label className="text-muted-foreground mb-2">
                    To <span className="text-red-600 font-semibold">*</span>
                  </Label>
                  <Controller
                    name="expectedSalaryRangeTo"
                    control={form.control}
                    render={({ field }) => {
                      return (
                        <Input
                          type="number"
                          placeholder="Salary Range (to)"
                          {...field}
                        />
                      );
                    }}
                  />
                  <p className="text-destructive text-sm">
                    {form.formState.errors.expectedSalaryRangeTo?.message}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <Controller
                  name="expectedSalaryType"
                  control={form.control}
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
                  {form.formState.errors.expectedSalaryType?.message}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="flex flex-col gap-1 mb-5">
                <div className="flex items-center gap-1 mb-2">
                  <Badge className="px-2 ">6</Badge>
                  <Label className="text-muted-foreground">
                    Availability to Start:
                  </Label>
                </div>

                <Controller
                  name="availabilityToStart"
                  control={form.control}
                  render={({ field }) => {
                    return (
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <SelectTrigger className="">
                          <SelectValue placeholder="Select your availability to start" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectItem value="immediate">Immediate</SelectItem>
                            <SelectItem value="2-weeks">
                              After 2 weeks
                            </SelectItem>
                            <SelectItem value="1-month">
                              After 1 month
                            </SelectItem>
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
                  {form.formState.errors.availabilityToStart?.message}
                </p>
              </div>
            </div>

            {actionType === "afterRegistration" ? (
              <div className="flex justify-between items-center gap-2 mt-8">
                <Button variant="outline" onClick={() => onPrevPage()}>
                  Previous
                </Button>
                <Button type="submit">Next</Button>
              </div>
            ) : (
              <div className="flex justify-end items-center gap-2 mt-8">
                {/* This will be changed in to cancel */}
                <Button
                  variant="outline"
                  onClick={() => onCancelProfileUpdate()}
                >
                  Cancel
                </Button>
                <Button onClick={() => onSaveProfile()}>Save</Button>
              </div>
            )}
          </form>
        </FormProvider>
      </ScrollArea>
    </>
  );
};

export default WorkPreferenceForm;
