import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  SelectGroup,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { z } from "zod";

import ComboBoxPreferredCountries from "@/applicants/shared/ComboBox/ComboBoxPreferredCountries";
import { Controller, FormProvider, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Edit2, X } from "lucide-react";
import ComboBoxPreferredJobs from "@/applicants/shared/ComboBox/ComboBoxPreferredJobs";
import ComboBoxPreferredEmploymentType from "@/applicants/shared/ComboBox/ComboBoxPreferredEmploymentType";
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getApplicantWorkPreferences,
  updateApplicantWorkPreferences,
} from "@/services/applicant/applicantProfileService";
import {
  IApplicantWorkPreferenceResponse,
  ICreateApplicantWorkPreferenceRequest,
} from "@/models/applicantModels/IApplicantInformation";

import { Spinner } from "@/components/ui/spinner";
import { mockCurrencies } from "@/applicants/data/data";
import { toast } from "sonner";
import ComboBoxIndustry from "@/client/shared/ComboBoxIndustry";
import { AxiosError } from "axios";

// Work Preference Form Schema

const workPreferenceFormSchema = z
  .object({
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
    preferredIndustries: z
      .array(
        z.object({
          id: z.number().optional(),
          industryName: z.string(),
        }),
      )
      .min(1, "Select atleast one preferred industry"),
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
    currentSalaryType: z
      .string()
      .min(1, "Select current salary type")
      .optional()
      .nullable(),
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
      // .min(1, "Please select your answer here")
      .optional(),
  })
  .superRefine((val, ctx) => {
    if (val.expectedSalaryRangeFrom > val.expectedSalaryRangeTo) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["expectedSalaryRangeTo"],
        message: "Value cannot be lower than value from",
      });
    }

    if (Math.sign(val.expectedSalaryRangeTo) === -1) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["expectedSalaryRangeTo"],
        message: "Value cannot be a negative value",
      });
    }
    if (Math.sign(val.expectedSalaryRangeFrom) === -1) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["expectedSalaryRangeFrom"],
        message: "Value cannot be a negative value",
      });
    }
    if (
      val.currentSalaryRangeFrom &&
      Math.sign(val.currentSalaryRangeFrom) === -1
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["currentSalaryRangeFrom"],
        message: "Value cannot be a negative value",
      });
    }
    if (
      val.currentSalaryRangeTo &&
      Math.sign(val.currentSalaryRangeTo) === -1
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["currentSalaryRangeTo"],
        message: "Value cannot be a negative value",
      });
    }

    if (
      // val.currentSalaryType &&
      val.currentSalaryRangeTo &&
      // val.currentSalaryCurrency &&
      val.currentSalaryRangeFrom &&
      val.currentSalaryRangeFrom > val.currentSalaryRangeTo
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["currentSalaryRangeTo"],
        message: "Value cannot be lower than value from",
      });
    }
  });

type WorkPreferenceFormValues = z.infer<typeof workPreferenceFormSchema>;

type Props = {};

const WorkPreference = (props: Props) => {
  const [isEditing, setIsEditing] = useState(false);

  const form = useForm<WorkPreferenceFormValues>({
    resolver: zodResolver(workPreferenceFormSchema),
    defaultValues: {
      dreamCountries: [],
      preferredJobs: [],
      preferredIndustries: [],
      preferredEmpType: [],
      currentSalaryCurrency: undefined,
      currentSalaryRangeFrom: undefined,
      currentSalaryRangeTo: undefined,
      expectedSalaryCurrency: undefined,
      expectedSalaryRangeFrom: undefined,
      expectedSalaryRangeTo: undefined,
    },
  });

  const {
    data: applicantWorkPreferences,
    isLoading,
    error,
  } = useQuery({
    queryFn: getApplicantWorkPreferences,
    queryKey: ["applicantWorkPreference"],
    staleTime: 1000 * 60 * 5, // Data is considered fresh for 5 minutes

    refetchOnWindowFocus: true,
  });

  useEffect(() => {
    if (applicantWorkPreferences) {
      console.log("ApplicantWorkPreferences: ", applicantWorkPreferences);
      form.reset(populateFormValues(applicantWorkPreferences));
    }
  }, [applicantWorkPreferences, isEditing]);

  const populateFormValues = (
    applicantWorkPreferences: IApplicantWorkPreferenceResponse,
  ) => {
    console.log(
      "Inside applicantWOrkPReference population of values: ",
      applicantWorkPreferences,
    );
    const toFormSchema: WorkPreferenceFormValues = {
      dreamCountries: [],
      preferredJobs: [],
      preferredIndustries: [],
      preferredEmpType: [],
      currentSalaryCurrency: undefined,
      currentSalaryRangeFrom: 0,
      currentSalaryRangeTo: 0,
      currentSalaryType: undefined,
      expectedSalaryCurrency: "",
      expectedSalaryRangeFrom: 0,
      expectedSalaryRangeTo: 0,
      expectedSalaryType: "",
      availabilityToStart: "",
    };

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
      },
    );

    toFormSchema.preferredIndustries =
      applicantWorkPreferences.preferredIndustries.map((prefIndustry) => {
        const preferredIndustry = {
          id: prefIndustry.id,
          industryName: prefIndustry.industryName,
        };
        return preferredIndustry;
      });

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

    toFormSchema.currentSalaryType = applicantWorkPreferences.currentSalaryType;

    toFormSchema.expectedSalaryCurrency =
      applicantWorkPreferences.expectedSalaryCurrency;

    toFormSchema.expectedSalaryRangeFrom =
      applicantWorkPreferences.expectedSalaryRangeFrom;

    toFormSchema.expectedSalaryRangeTo =
      applicantWorkPreferences.expectedSalaryRangeTo;

    toFormSchema.expectedSalaryType =
      applicantWorkPreferences.expectedSalaryType;

    toFormSchema.availabilityToStart =
      applicantWorkPreferences.availabilityToStart;

    return toFormSchema;
  };

  const currentFormValues = useWatch(form);
  console.log(currentFormValues);

  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: updateApplicantWorkPreferences,
    onSuccess: (response) => {
      toast.success(response.message);
      queryClient.invalidateQueries({
        queryKey: ["applicantWorkPreferences", "applicantProfile"],
      });
      queryClient.refetchQueries();
      setIsEditing(false);
    },
    onError: (data) => {
      console.log(data);
      if ((data as AxiosError).status === 304) {
        toast.warning("No changes were made");
      } else {
        toast.error(data.message);
      }
    },
  });
  const handleWorkPrefFormSubmit = (formData: WorkPreferenceFormValues) => {
    console.log("Form to be submitted: ", formData);
    const updatedApplicantWorkPreference: ICreateApplicantWorkPreferenceRequest =
      {
        updatedApplicantPrefLocations: formData.dreamCountries.map(
          (dreamCountry) => {
            return { id: dreamCountry.id, locationName: dreamCountry.name };
          },
        ),
        updatedApplicantPrefJobs: formData.preferredJobs.map((preferredJob) => {
          return { id: preferredJob.id, jobName: preferredJob.jobName };
        }),
        updatedApplicantPrefIndustries: formData.preferredIndustries.map(
          (preferredIndustry) => {
            return {
              id: preferredIndustry.id,
              industryName: preferredIndustry.industryName,
            };
          },
        ),
        updatedApplicantPrefEmpTypes: formData.preferredEmpType.map(
          (preferredEmpType) => {
            return {
              id: preferredEmpType.id,
              employmentTypeId: preferredEmpType.employmentTypeId,
              employmentTypeName: preferredEmpType.employmentTypeName,
            };
          },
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
    mutation.mutate(updatedApplicantWorkPreference);
  };

  if (error?.name == "AxiosError") {
    // if (error.message.includes("401")) {
    //   window.location.href = "/";
    //   return;
    // }
  }

  if (isLoading) {
    return (
      <div className="h-[calc(100vh-129px)] flex flex-col justify-center items-center bg-background border border-border mt-1 rounded-md shadow-sm">
        <div>Loading</div>
        <Spinner size={"large"} />
      </div>
    );
  }

  if (!isLoading) {
    return (
      <ScrollArea
        className="h-[calc(100vh-129px)] bg-background border border-border rounded-lg px-6 py-4 shadow-sm "
        viewportRef={null}
      >
        <FormProvider {...form}>
          <form
            onSubmit={form.handleSubmit(
              (data) => {
                handleWorkPrefFormSubmit(data);
              },
              (errors) => {
                console.log(errors);
              },
            )}
          >
            <div className="flex flex-col gap-y-6">
              <div className="flex justify-between items-start">
                <div className="w-[60%] space-y-1">
                  <h3 className="flex justify-start text-2xl font-bold">
                    Work Preferences
                  </h3>
                  <p className="text-muted-foreground text-sm">
                    The following questions would help us to tailor job
                    recommendations for you. Read each question to identify the
                    answer that best describes your preference.
                  </p>
                </div>

                {isEditing ? (
                  <div className="flex flex-col sm:flex-row gap-2">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setIsEditing(false);
                        form.reset({
                          dreamCountries: [],
                          preferredJobs: [],
                          preferredIndustries: [],
                          preferredEmpType: [],
                          currentSalaryCurrency: undefined,
                          currentSalaryRangeFrom: undefined,
                          currentSalaryRangeTo: undefined,
                          expectedSalaryCurrency: undefined,
                          expectedSalaryRangeFrom: undefined,
                          expectedSalaryRangeTo: undefined,
                        });
                      }}
                    >
                      Cancel
                    </Button>

                    <Button type="submit" disabled={mutation.isPending}>
                      Save
                      <Spinner
                        className="text-white"
                        show={mutation.isPending}
                      />
                    </Button>
                  </div>
                ) : (
                  <Button variant={"ghost"} onClick={() => setIsEditing(true)}>
                    <Edit2 />
                  </Button>
                )}
              </div>
              <div className="flex flex-col gap-y-8">
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-x-2">
                    <Badge className="px-2">1</Badge>
                    <Label className="text-muted-foreground">
                      My Dream Country to Work:
                      <span className="text-red-600 font-semibold"> *</span>
                    </Label>
                  </div>

                  {isEditing ? (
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
                  ) : null}

                  <p className="text-destructive text-sm">
                    {form.formState.errors.dreamCountries?.message}
                  </p>
                  {/* List applicant's preferred countries */}
                  {form.watch(`dreamCountries`).length > 0 ? (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {form
                        .watch(`dreamCountries`)
                        .map((dreamCountry, index) => {
                          return (
                            <div
                              key={index}
                              className="flex justify-between items-center space-x-2 px-2 py-1 text-sm rounded-full border border-input "
                            >
                              <p className=" text-xs">{dreamCountry.name}</p>
                              {isEditing ? (
                                <X
                                  className="w-4 h-4 cursor-pointer"
                                  onClick={() => {
                                    form.setValue(
                                      `dreamCountries`,
                                      form
                                        .getValues(`dreamCountries`)
                                        .filter(
                                          (country) =>
                                            country.name !== dreamCountry.name,
                                        ),
                                    );
                                  }}
                                />
                              ) : null}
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
                    <Badge className="px-2">2</Badge>
                    <Label className="text-muted-foreground">
                      Preferred Industries
                      <span className="text-red-600 font-semibold"> *</span>
                    </Label>
                  </div>

                  {isEditing ? (
                    <Controller
                      name="preferredIndustries"
                      control={form.control}
                      render={({ field }) => {
                        return (
                          <ComboBoxIndustry
                            onSelectedIndustry={(selectedIndustry) => {
                              form.setValue("preferredIndustries", [
                                ...form.getValues().preferredIndustries,
                                { industryName: selectedIndustry },
                              ]);
                            }}
                            selectedIndustries={field.value.map(
                              (selectedInd) => {
                                return { name: selectedInd.industryName };
                              },
                            )}
                            disabled={!isEditing} // onSelectPrefJob={(selectedPrefJob) => {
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
                  ) : null}

                  <p className="text-destructive text-sm">
                    {form.formState.errors.preferredIndustries?.message}
                  </p>

                  {form.watch(`preferredIndustries`).length != 0 ? (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {form
                        .watch(`preferredIndustries`)
                        .map((prefIndustry, index) => {
                          return (
                            <div
                              key={index}
                              className="flex justify-between items-center space-x-2 px-2 py-1 text-sm rounded-full border border-input "
                            >
                              <p className=" text-xs">
                                {prefIndustry.industryName}
                              </p>

                              {isEditing ? (
                                <X
                                  className="w-4 h-4 cursor-pointer"
                                  onClick={() => {
                                    form.setValue(
                                      `preferredIndustries`,
                                      form
                                        .getValues(`preferredIndustries`)
                                        .filter(
                                          (selectedPrefJob) =>
                                            selectedPrefJob.industryName !==
                                            prefIndustry.industryName,
                                        ),
                                    );
                                  }}
                                />
                              ) : null}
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

                  {isEditing ? (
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
                  ) : null}

                  <p className="text-destructive text-sm">
                    {form.formState.errors.preferredJobs?.message}
                  </p>

                  {form.watch(`preferredJobs`).length != 0 ? (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {form.watch(`preferredJobs`).map((prefJob, index) => {
                        return (
                          <div
                            key={index}
                            className="flex justify-between items-center space-x-2 px-2 py-1 text-sm rounded-full border border-input "
                          >
                            <p className=" text-xs">{prefJob.jobName}</p>

                            {isEditing ? (
                              <X
                                className="w-4 h-4 cursor-pointer"
                                onClick={() => {
                                  form.setValue(
                                    `preferredJobs`,
                                    form
                                      .getValues(`preferredJobs`)
                                      .filter(
                                        (selectedPrefJob) =>
                                          selectedPrefJob.jobName !==
                                          prefJob.jobName,
                                      ),
                                  );
                                }}
                              />
                            ) : null}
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
                    <Badge className="px-2">4</Badge>
                    <Label className="text-muted-foreground">
                      Preferred Employment Type:
                      <span className="text-red-600 font-semibold"> *</span>
                    </Label>
                  </div>

                  {isEditing ? (
                    <Controller
                      name="preferredEmpType"
                      control={form.control}
                      render={({ field }) => {
                        return (
                          <ComboBoxPreferredEmploymentType
                            onSelectPrefEmpType={(
                              selectedEmpTypeId,
                              selectedEmpTypeName,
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
                  ) : null}
                  <p className="text-destructive text-sm">
                    {form.formState.errors.preferredEmpType?.message}
                  </p>

                  {form.watch(`preferredEmpType`).length > 0 ? (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {form
                        .watch(`preferredEmpType`)
                        .map((prefEmpType, index) => {
                          return (
                            <div
                              key={index}
                              className="flex justify-between items-center space-x-2 px-2 py-1 text-sm rounded-full border border-input "
                            >
                              <p className="text-xs">
                                {prefEmpType.employmentTypeName}
                              </p>

                              {isEditing ? (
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
                                            prefEmpType.employmentTypeName,
                                        ),
                                    );
                                  }}
                                />
                              ) : null}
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
                              disabled={!isEditing}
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
                      <Label className="text-muted-foreground mb-2">
                        From{" "}
                      </Label>
                      <Controller
                        name="currentSalaryRangeFrom"
                        control={form.control}
                        render={({ field }) => {
                          return (
                            <Input
                              disabled={!isEditing}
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
                      {/* {isEditing ? ( */}
                      <Controller
                        name="currentSalaryRangeTo"
                        control={form.control}
                        render={({ field }) => {
                          return (
                            <Input
                              type="number"
                              placeholder="Salary Range (to)"
                              disabled={!isEditing}
                              {...field}
                            />
                          );
                        }}
                      />
                      {/* ) : (
                        <p className="border-b border-border pb-2">
                          {form.getValues("currentSalaryRangeTo")}
                        </p>
                      )} */}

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
                                value={field.value}
                                disabled={!isEditing}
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
                    <Badge className="px-2 ">6</Badge>
                    <Label className="text-muted-foreground">
                      My Expected Salary:
                      <span className="text-red-600 font-semibold"> *</span>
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
                                disabled={!isEditing}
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
                        From{" "}
                        <span className="text-red-600 font-semibold">*</span>
                      </Label>
                      <Controller
                        name="expectedSalaryRangeFrom"
                        control={form.control}
                        render={({ field }) => {
                          return (
                            <Input
                              type="number"
                              placeholder="Salary Range (from)"
                              disabled={!isEditing}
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
                              disabled={!isEditing}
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
                                value={field.value}
                                disabled={!isEditing}
                                className="flex"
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
                      {form.formState.errors.expectedSalaryType?.message}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="flex flex-col gap-1 mb-5">
                    <div className="flex items-center gap-1 mb-2">
                      <Badge className="px-2 ">7</Badge>
                      <Label className="text-muted-foreground">
                        Availability to Start (optional):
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
                            disabled={!isEditing}
                          >
                            <SelectTrigger className="">
                              <SelectValue placeholder="Select your availability to start" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectGroup>
                                <SelectItem value="immediate">
                                  Immediate
                                </SelectItem>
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
              </div>
            </div>
          </form>
        </FormProvider>
      </ScrollArea>
    );
  }
};

export default WorkPreference;
