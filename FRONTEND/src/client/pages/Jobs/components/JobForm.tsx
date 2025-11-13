import { CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

import { ChevronRight, X } from "lucide-react";

import { Controller, FormProvider, UseFormReturn } from "react-hook-form";

import ComboBoxCountry from "@/client/shared/ComboBoxCountry";
import ComboBoxLanguage from "@/applicants/shared/ComboBox/ComboBoxLanguage";

import ComboBoxSkills from "@/client/shared/ComboBoxSkills";
import { mockCurrencies } from "@/applicants/data/data";
import ComboBoxIndustry from "@/client/shared/ComboBoxIndustry";
import { z } from "zod";
import { useEffect } from "react";
import { IJobDetailResponse } from "@/models/clientModels/Job/IJobResponse";
import BasicTextEditor from "@/applicants/shared/BasicTextEditor/BasicTextEditor";

const workingTimeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;

// const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/i;
// const phoneRegex =
// /(\+?\d{1,4}[\s-]?)?(\(?\d{2,4}\)?[\s-]?)?\d{3,4}[\s-]?\d{3,4}/g;
// const urlRegex =
// /(https?:\/\/)?(www\.)?[a-zA-Z0-9-]+\.[a-zA-Z]{2,}([\/\w.-]*)*/gi;

// Function to determine if a text string contains email, url, or phone number
const phonePatterns = {
  // US/Canada formats
  usStandard: /\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b/g,
  usWithCountry: /\b(\+1|1)[-.\s]?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b/g,
  usParentheses: /\b\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b/g,

  // International formats
  international: /\+\d{1,3}[-.\s]?\(?\d{1,4}\)?[-.\s]?\d{1,4}[-.\s]?\d{1,9}/g,

  // European formats
  european: /\b\d{2,4}[-.\s]?\d{2,4}[-.\s]?\d{2,4}[-.\s]?\d{2,4}\b/g,

  // UK format
  uk: /\b(\+44|0)\d{2,4}[-.\s]?\d{3,4}[-.\s]?\d{3,4}\b/g,

  // Extension numbers
  withExtension:
    /\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}[-.\s]?(ext|x|extension)[-.\s]?\d{2,5}\b/gi,
};

const containsContactInfo = (text: string) => {
  if (!text) return false;

  const lower = text.toLowerCase();

  const emailDomains = [
    "gmail",
    "yahoo",
    "outlook",
    "hotmail",
    "protonmail",
    "icloud",
    "aol",
    "zoho",
    "gmx",
    "mail",
  ];

  const hasFullEmail = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/.test(lower);

  const hasPartialEmail = emailDomains.some((domain) =>
    new RegExp(`@\\s*${domain}\\b`).test(lower)
  );

  const hasWebsite =
    /(https?:\/\/|www\.|[a-z0-9-]+\.(com|net|org|info|biz|ph|co|io|gov|edu|me))/.test(
      lower
    );
  const hasPhone = Object.values(phonePatterns).some((pattern) =>
    pattern.test(text)
  );

  const spelledOutDigits =
    /\b(zero|one|two|three|four|five|six|seven|eight|nine)(\s+(zero|one|two|three|four|five|six|seven|eight|nine)){6,}\b/i.test(
      lower
    );
  return (
    hasFullEmail ||
    hasPartialEmail ||
    hasWebsite ||
    hasPhone ||
    spelledOutDigits
  );

  //return emailRegex.test(text) || phoneRegex.test(text) || urlRegex.test(text);
};

type Props = {
  form: UseFormReturn<CreateJobPostFormValues, any, undefined>;
  actions: "create" | "edit";
  hasUpdated?: boolean;
  isDisabled?: boolean;
  jobPostToEdit: IJobDetailResponse | undefined;
  onNextPage: () => void;
};

export const CreateJobFormSchema = z
  .object({
    jobTitle: z
      .string({
        message: "Please enter the relevant job title for this job",
      })
      .min(1, "Please enter the relevant job title for this job"),
    workLocation: z
      .string({
        message: "Please enter the work location/address for this job",
      })
      .min(1, "Please enter the work location/address for this job"),
    country: z
      .string({
        message: "Please enter the country",
      })
      .min(1, "Please enter the country"),

    workSetup: z
      .string({
        message: "Please select the job work set-up",
      })
      .min(1, "Please select the job work set-up"),
    workingSchedule: z
      .string({
        message: "Please select the work schedule",
      })
      .min(1, "Please select the work schedule"),
    workingTime: z.string({
      message: "Please set working time!",
    }),

    // workingTimeFrom: z
    //   .string({
    //     message: "Please enter the start of working time",
    //   })
    //   .regex(workingTimeRegex, {
    //     message: "Invalid format. Use 12-hour format like '8:00 AM - 5:00 PM",
    //   }),
    // workingTimeTo: z
    //   .string({
    //     message: "Please enter the end of working time",
    //   })
    //   .regex(workingTimeRegex, {
    //     message: "Invalid format. Use 12-hour format like '8:00 AM - 5:00 PM",
    //   }),
    // .optional()
    // .nullable()
    daysOff: z.string({
      message: "Please enter Day off.",
    }),
    // .optional()
    // .nullable()
    requiredLanguages: z
      .array(
        z.object({
          languageName: z.string(),
        })
      )
      .min(1, "Please select at least one language requirement for this job."),
    employmentType: z
      .string({
        message: "Please select the employment type",
      })
      .min(1, "Please select the employment type"),

    monthlySalary: z
      .object({
        currency: z.string(),
        salaryRangeFrom: z.preprocess(
          (val) => {
            const parsed = parseInt(val as string);
            return isNaN(parsed) ? undefined : parsed;
          },
          z
            .number()
            .optional()
            .refine((val) => val === undefined || val > 0, {
              message: "Salary 'From' must be greater than 0",
            })
        ),

        salaryRangeTo: z.preprocess(
          (val) => {
            const parsed = parseInt(val as string);
            return isNaN(parsed) ? undefined : parsed;
          },
          z
            .number()
            .optional()
            .refine((val) => val === undefined || val > 0, {
              message: "Salary 'To' must be greater than 0",
            })
        ),
      })
      .superRefine((data, ctx) => {
        const { salaryRangeFrom, salaryRangeTo } = data;

        // Case 1: Only one provided
        if (
          (salaryRangeFrom && !salaryRangeTo) ||
          (!salaryRangeFrom && salaryRangeTo)
        ) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message:
              "Both 'From' and 'To' must be provided together or left empty",
            path: ["salaryRangeFrom"],
          });
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message:
              "Both 'From' and 'To' must be provided together or left empty",
            path: ["salaryRangeTo"],
          });
        }

        // Case 2: Both provided but invalid
        if (salaryRangeFrom !== undefined && salaryRangeTo !== undefined) {
          if (salaryRangeTo <= salaryRangeFrom) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: "Salary 'To' must be greater than 'From'",
              path: ["salaryRangeTo"],
            });
          }
        }
      })
      .optional(),
    IsNegotiable: z.boolean().optional(),
    requirements: z
      .string({
        message: "Please provide the relevant requirements for this job post",
      })
      .min(1, "Please indicate the requirements for this job post")
      .max(4000, "Sorry, the content is too long.")
      .refine(
        // For refining and validating rich text
        (val) => {
          console.error(val);
          const splittedString = val.split(">");
          console.log("After split", splittedString);
          const hasTextContent = splittedString.some(
            (st) => st[0] !== "<" && st.length != 0
          );
          console.log(hasTextContent);

          if (!hasTextContent) {
            return false;
          }
          return true;
          // console.warn(removedHtmlTag);
          // if (val.includes("div")) {
          //   const splitTextByDiv = val.split("div>");

          //   const inputText = splitTextByDiv[1].split("</");

          //   if (inputText.includes("<br>")) {
          //     return false;
          //   }
          //   return true;
          // }

          // if (val.includes("<p>")) {
          //   const splitTextByDiv = val.split("p>");

          //   const inputText = splitTextByDiv[1].split("</");

          //   if (inputText.includes("<br>")) {
          //     return false;
          //   }
          //   return true;
          // }

          // if (val.includes("<br>")) {
          //   const inputText = val.split("<br>");
          //   return inputText[0].length > 0;
          // }
          // return val.length > 0;
        },
        {
          message: "Please provide the relevant requirements for this job post",
        }
      ),
    description: z
      .string({
        message: "Please provide a description for this job post",
      })
      .min(1, "Please provide a description for this job post")
      .max(4000, "Sorry, the content is too long.")
      .refine(
        // For refining and validating rich text
        (val) => {
          console.error(val);
          const splittedString = val.split(">");
          console.log("After split", splittedString);
          const hasTextContent = splittedString.some(
            (st) => st[0] !== "<" && st.length != 0
          );
          console.log(hasTextContent);

          if (!hasTextContent) {
            return false;
          }
          return true;
          // if (val.includes("div")) {
          //   const splitTextByDiv = val.split("div>");

          //   const inputText = splitTextByDiv[1].split("</");

          //   if (inputText.includes("<br>")) {
          //     return false;
          //   }
          //   return true;
          // }

          // if (val.includes("<p>")) {
          //   const splitTextByDiv = val.split("p>");

          //   const inputText = splitTextByDiv[1].split("</");

          //   if (inputText.includes("<br>")) {
          //     return false;
          //   }
          //   return true;
          // }

          // if (val.includes("<br>")) {
          //   const inputText = val.split("<br>");
          //   return inputText[0].length > 0;
          // }

          // return val.length > 0;
        },
        {
          message: "Please provide a description for this job post",
        }
      ),

    benefits: z
      .string({ message: "Please indicate the benefits" })
      .min(1, "Please indicate the benefits")
      .max(4000, "Sorry, the content is too long.")
      .refine(
        // For refining and validating rich text
        (val) => {
          console.error(val);
          const splittedString = val.split(">");
          console.log("After split", splittedString);
          const hasTextContent = splittedString.some(
            (st) => st[0] !== "<" && st.length != 0
          );
          console.log(hasTextContent);

          if (!hasTextContent) {
            return false;
          }
          return true;
          // if (val.includes("<div>")) {
          //   const splitTextByDiv = val.split("div>");

          //   const inputText = splitTextByDiv[1].split("</");

          //   if (inputText.includes("<br>")) {
          //     return false;
          //   }
          //   return true;
          // }

          // if (val.includes("<p>")) {
          //   const splitTextByDiv = val.split("p>");

          //   const inputText = splitTextByDiv[1].split("</");

          //   if (inputText.includes("<br>")) {
          //     return false;
          //   }
          //   return true;
          // }

          // if (val.includes("<br>")) {
          //   const inputText = val.split("<br>");
          //   return inputText[0].length > 0;
          // }

          // return val.length > 0;
        },
        {
          message: "Please indicate the benefits",
        }
      ),

    hiringProcess: z
      .string({ message: "Please indicate the hiring process." })
      .min(1, "Please indicate the hiring process")
      .max(4000, "Sorry, the content is too long.")
      .refine(
        // For refining and validating rich text
        (val) => {
          console.error(val);
          const splittedString = val.split(">");
          console.log("After split", splittedString);
          const hasTextContent = splittedString.some(
            (st) => st[0] !== "<" && st.length != 0
          );
          console.log(hasTextContent);

          if (!hasTextContent) {
            return false;
          }
          return true;
          // if (val.includes("div")) {
          //   const splitTextByDiv = val.split("div>");

          //   const inputText = splitTextByDiv[1].split("</");

          //   if (inputText.includes("<br>")) {
          //     return false;
          //   }
          //   return true;
          // }

          // if (val.includes("<p>")) {
          //   const splitTextByDiv = val.split("p>");

          //   const inputText = splitTextByDiv[1].split("</");

          //   if (inputText.includes("<br>")) {
          //     return false;
          //   }
          //   return true;
          // }

          // if (val.includes("<br>")) {
          //   const inputText = val.split("<br>");
          //   return inputText[0].length > 0;
          // }

          // return val.length > 0;
        },
        {
          message: "Please indicate the hiring process.",
        }
      ),
    preferredSkills: z
      .array(
        z.object({
          skillName: z.string({ message: "Invalid skill" }),
        })
      )
      .min(1, "Please select atleast one skill required for this job"),

    jobIndustryTags: z
      .array(
        z.object({
          industryName: z.string({ message: "Invalid Tag" }),
        })
      )
      .min(1, "Please select atleast one industry tag for this job."),

    isAdvertisedPrivately: z.preprocess(
      (val) => (val === "true" ? true : false),
      z.boolean()
    ),
  })
  .superRefine((data, ctx) => {
    if (containsContactInfo(data.requirements)) {
      ctx.addIssue({
        code: "custom",
        path: ["requirements"],
        message:
          "Posting contact info (email, phone, or website) is not allowed.",
      });
    }

    if (containsContactInfo(data.description)) {
      ctx.addIssue({
        code: "custom",
        path: ["description"],
        message:
          "Posting contact info (email, phone, or website) is not allowed.",
      });
    }

    if (containsContactInfo(data.hiringProcess)) {
      ctx.addIssue({
        code: "custom",
        path: ["hiringProcess"],
        message:
          "Posting contact info (email, phone, or website) is not allowed.",
      });
    }

    if (containsContactInfo(data.benefits)) {
      ctx.addIssue({
        code: "custom",
        path: ["benefits"],
        message:
          "Posting contact info (email, phone, or website) is not allowed.",
      });
    }

    return;
  });

export type CreateJobPostFormValues = z.infer<typeof CreateJobFormSchema>;

const to12Hour = (time: string) => {
  const [hour, minute] = time.split(":").map(Number);
  const period = hour >= 12 ? "PM" : "AM";
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12}:${minute.toString().padStart(2, "0")} ${period}`;
};

const to24Hour = (time: string) => {
  const hourMin = time.trim().split(" ")[0];
  const [hour, minute] = hourMin.split(":").map(Number);
  const period = time.trim().split(" ")[1];
  let hour24 = period == "PM" ? hour + 12 : hour;
  const formattedHour24 = hour24 < 10 ? `0${hour24}` : hour24;
  return `${formattedHour24}:${minute.toString().padStart(2, "0")}`;
};

const JobForm = ({
  form,
  actions,
  jobPostToEdit,
  hasUpdated,
  isDisabled,
  onNextPage,
}: Props) => {
  useEffect(() => {
    if (actions == "edit" && jobPostToEdit && !hasUpdated) {
      console.log(jobPostToEdit);
      //console.log("workingTimeFrom: ", jobPostToEdit.workingTime?.split("-"));

      // Set values for workingTimeFrom and workingTimeTo

      // const derivedWorkingTimeFrom = to24Hour(
      //   jobPostToEdit.workingTime?.split("-")[0] || ""
      // );
      // const derivedWorkingTimeTo = to24Hour(
      //   jobPostToEdit.workingTime?.split("-")[1] || ""
      // );

      // populate form fields
      form.reset({
        jobTitle: jobPostToEdit.title,
        workLocation: jobPostToEdit.workLocation,
        country: jobPostToEdit.country,
        workSetup: jobPostToEdit.setup,
        workingSchedule: jobPostToEdit.workingSchedule,
        workingTime: jobPostToEdit.workingTime,
        daysOff: jobPostToEdit.daysOff,
        employmentType: jobPostToEdit.employmentType,
        isAdvertisedPrivately: jobPostToEdit.isAdvertisePrivately,
        monthlySalary: {
          currency:
            typeof jobPostToEdit.monthlySalaryCurrency === "string"
              ? jobPostToEdit.monthlySalaryCurrency
              : jobPostToEdit.monthlySalaryCurrency?.toString() ?? undefined,
          salaryRangeFrom:
            jobPostToEdit.monthlySalaryRangeFrom != null
              ? Number(jobPostToEdit.monthlySalaryRangeFrom)
              : undefined,
          salaryRangeTo:
            jobPostToEdit.monthlySalaryRangeTo != null
              ? Number(jobPostToEdit.monthlySalaryRangeTo)
              : undefined,
        },
        IsNegotiable: jobPostToEdit.isNegotiable,
        requiredLanguages: jobPostToEdit.requiredLanguages,
        preferredSkills: jobPostToEdit.preferredSkills,
        jobIndustryTags: jobPostToEdit.jobIndustryTags,
        requirements: jobPostToEdit.requirements,
        description: jobPostToEdit.description,
        benefits: jobPostToEdit.benefits,
        hiringProcess: jobPostToEdit.hiringProcess,
      });
    }
  }, [actions, jobPostToEdit]);

  const handleCheckJobPreview = (formData: CreateJobPostFormValues) => {
    console.log(formData);

    // var concatWorkingTime = `${to12Hour(
    //   form.getValues().workingTimeFrom
    // )} - ${to12Hour(form.getValues().workingTimeTo)}`;

    // form.setValue("workingTime", concatWorkingTime);
    onNextPage();
  };

  const editorConfig = {
    toolbar: [
      "bold",
      "italic",
      "underline",
      "|",
      "h1",
      "h2",
      "|",
      "link",
      "image",
    ],
    // Other configurations like image upload handlers, styling options, etc.
  };

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(handleCheckJobPreview)}>
        <CardContent className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <Label>
              Job Title: <span className="text-red-600 font-semibold">*</span>
            </Label>
            <Controller
              name="jobTitle"
              control={form.control}
              render={({ field }) => {
                return (
                  <Input
                    value={field.value ?? ""}
                    onChange={field.onChange}
                    disabled={isDisabled}
                    type="text"
                    placeholder="Type your job title here..."
                  />
                );
              }}
            />
            <p className="text-sm text-destructive">
              {form.formState.errors.jobTitle?.message}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-2">
              <Label>
                Work Location/Address:{" "}
                <span className="text-red-600 font-semibold">*</span>
              </Label>
              <Controller
                name="workLocation"
                control={form.control}
                render={({ field }) => {
                  return (
                    <Input
                      value={field.value}
                      onChange={field.onChange}
                      disabled={isDisabled}
                      type="text"
                      placeholder="Type the work location here..."
                    />
                  );
                }}
              />
              <p className="text-sm text-destructive">
                {form.formState.errors.workLocation?.message}
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <Label>
                Country: <span className="text-red-600 font-semibold">*</span>
              </Label>

              <Controller
                name="country"
                control={form.control}
                render={({ field }) => {
                  return (
                    <ComboBoxCountry
                      value={field.value}
                      onSelectCountry={field.onChange}
                      disabled={isDisabled ?? false} // or set to true based on your requirement
                    />
                  );
                }}
              />

              <p className="text-sm text-destructive">
                {form.formState.errors.country?.message}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-2">
              <Label>
                Work Set-up:{" "}
                <span className="text-red-600 font-semibold">*</span>
              </Label>

              <Controller
                name="workSetup"
                control={form.control}
                render={({ field }) => {
                  return (
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                      disabled={isDisabled}
                    >
                      <SelectTrigger className="">
                        <SelectValue placeholder="Please Select Work Set-up" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectLabel>Work Set-up</SelectLabel>
                          <SelectItem value="On-site">On-site</SelectItem>
                          <SelectItem value="Hybrid">Hybrid</SelectItem>
                          <SelectItem value="Work from Home">
                            Work from Home
                          </SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  );
                }}
              />

              <p className="text-sm text-destructive">
                {form.formState.errors.workSetup?.message}
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <Label>
                Working Schedul:{" "}
                <span className="text-red-600 font-semibold">*</span>
              </Label>

              <Controller
                name="workingSchedule"
                control={form.control}
                render={({ field }) => {
                  return (
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                      disabled={isDisabled}
                    >
                      <SelectTrigger className="">
                        <SelectValue placeholder="Please Select Working Schedule" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectLabel>Working Schedule</SelectLabel>
                          <SelectItem value="Dayshift">Dayshift</SelectItem>
                          <SelectItem value="NightShift">Nightshift</SelectItem>
                          <SelectItem value="Shifting">Shifting</SelectItem>
                          <SelectItem value="Flexible">Flexible</SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  );
                }}
              />

              <p className="text-sm text-destructive">
                {form.formState.errors.workingSchedule?.message}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-2">
              <Label>
                Working Time
                <span className="text-red-600 font-semibold">*</span>
              </Label>
              <div className="flex items-center gap-x-4 ">
                <Controller
                  name="workingTime"
                  control={form.control}
                  render={({ field }) => {
                    return (
                      <Input
                        value={field.value}
                        onChange={field.onChange}
                        disabled={isDisabled}
                        type="text"
                        placeholder="If you enter hours (e.g., 9:00 AM - 5:00 PM), include the timezone"
                      />
                    );
                  }}
                />
              </div>

              <div>
                <p className="text-sm text-destructive">
                  {form.formState.errors.workingTime?.message}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <Label>
                Days Off: <span className="text-red-600 font-semibold">*</span>
              </Label>
              <Controller
                name="daysOff"
                control={form.control}
                render={({ field }) => {
                  return (
                    <Input
                      value={field.value ?? ""}
                      onChange={field.onChange}
                      disabled={isDisabled}
                      type="text"
                      placeholder="(e.g) Weekend"
                    />
                  );
                }}
              />
              <p className="text-sm text-destructive">
                {form.formState.errors.daysOff?.message}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label>
              Required Languages:{" "}
              <span className="text-red-600 font-semibold">*</span>
            </Label>
            <div className="flex justify-between items-start">
              <div className="flex flex-wrap gap-2">
                {form.watch("requiredLanguages") &&
                  form.watch("requiredLanguages").map((language, index) => {
                    return (
                      <Badge
                        className="cursor-pointer"
                        variant={"outline"}
                        key={index}
                      >
                        {language.languageName}
                        <div
                          className="ml-3 text-xs"
                          onClick={() => {
                            form.setValue(
                              "requiredLanguages",
                              form
                                .getValues("requiredLanguages")
                                .filter(
                                  (lang) =>
                                    lang.languageName != language.languageName
                                )
                            );
                          }}
                        >
                          {!isDisabled && <X className="h-4" />}
                        </div>
                      </Badge>
                    );
                  })}
              </div>
              <Controller
                name="requiredLanguages"
                control={form.control}
                render={({ field }) => {
                  return (
                    <div>
                      <ComboBoxLanguage
                        disabled={isDisabled}
                        value={undefined}
                        selectedLanguages={field.value ?? []}
                        onSelectItem={(selectedLanguage) => {
                          console.log(selectedLanguage);
                          !form
                            .getValues("requiredLanguages")
                            .some(
                              (existingLang) =>
                                existingLang.languageName == selectedLanguage
                            )
                            ? field.onChange([
                                ...form.getValues().requiredLanguages,
                                {
                                  languageName: selectedLanguage,
                                },
                              ])
                            : null;
                        }}
                      />
                    </div>
                  );
                }}
              />
            </div>
            <p className="text-sm text-destructive">
              {form.formState.errors.requiredLanguages?.message}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <Label>
              Employment Type:{" "}
              <span className="text-red-600 font-semibold">*</span>
            </Label>

            <Controller
              name="employmentType"
              control={form.control}
              render={({ field }) => {
                return (
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={isDisabled}
                  >
                    <SelectTrigger className="">
                      <SelectValue placeholder="Please Select Employment Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectLabel>Employment Type</SelectLabel>
                        <SelectItem value="Permanent Full-time">
                          Permanent Full-time
                        </SelectItem>
                        <SelectItem value="Part-time">Part-time</SelectItem>
                        <SelectItem value="Contract">Contract</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                );
              }}
            />

            <p className="text-sm text-destructive">
              {form.formState.errors.employmentType?.message}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <Label>
              Monthly Salary:{" "}
              {/* <span className="text-red-600 font-semibold">*</span> */
              /*salary is negotiable kaya optional */}
            </Label>
            <div className="grid grid-cols-salary-grid gap-3">
              <div className="flex flex-col gap-y-2">
                <Controller
                  name="monthlySalary.currency"
                  control={form.control}
                  render={({ field }) => {
                    return (
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                        disabled={isDisabled}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Currency" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectLabel>Currency</SelectLabel>
                            {mockCurrencies.map((currency) => (
                              <SelectItem
                                key={currency.id}
                                value={currency.isoCode}
                              >
                                {currency.isoCode} ({currency.symbol})
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    );
                  }}
                />
                <p className="text-sm text-destructive">
                  {form.formState.errors.monthlySalary?.currency?.message}
                </p>
              </div>

              <div className="flex flex-col gap-y-2">
                <Controller
                  name="monthlySalary.salaryRangeFrom"
                  control={form.control}
                  render={({ field }) => (
                    <Input
                      value={field.value}
                      onChange={field.onChange}
                      disabled={isDisabled}
                      type="number"
                      placeholder="(From) Salary Range"
                    />
                  )}
                />
                <p className="text-sm text-destructive">
                  {
                    form.formState.errors.monthlySalary?.salaryRangeFrom
                      ?.message
                  }
                </p>
              </div>

              <div className="flex flex-col gap-y-2">
                <Controller
                  name="monthlySalary.salaryRangeTo"
                  control={form.control}
                  render={({ field }) => (
                    <Input
                      value={field.value}
                      onChange={field.onChange}
                      disabled={isDisabled}
                      type="number"
                      placeholder="(To) Salary Range"
                    />
                  )}
                />
                <p className="text-sm text-destructive">
                  {form.formState.errors.monthlySalary?.salaryRangeTo?.message}
                </p>
              </div>
            </div>
            <div>
              <Controller
                name="IsNegotiable"
                control={form.control}
                render={({ field }) => (
                  <div className="flex items-center gap-2">
                    <Input
                      type="checkbox"
                      checked={field.value}
                      onChange={(e) => {
                        field.onChange(e.target.checked);
                      }}
                      className="w-5 h-5"
                    />
                    <label>Is negotiable (Optional)</label>
                  </div>
                )}
              ></Controller>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div>
              <Label>
                Qualifications/Requirements :{" "}
                <span className="text-red-600 font-semibold">*</span>
              </Label>
              <CardDescription className="italic text-sm">
                Guide: Clearly outline the qualifications, skills, and
                experience your ideal candidate should have. Providing detailed
                requirements helps attract the right applicants and reduces
                mismatched applications. (You can use or modify the provided
                template).
              </CardDescription>
            </div>

            {/* {!form.getFieldState("requirements").invalid && (
                                <div className="flex justify-end">
                                  <Button
                                    variant={"outline"}
                                    size={"sm"}
                                    onClick={() =>
                                      form.setValue("requirements", "")
                                    }
                                  >
                                    <ClipboardX /> Clear Text Field
                                  </Button>
                                </div>
                              )} */}

            <Controller
              name="requirements"
              control={form.control}
              render={({ field }) => (
                <BasicTextEditor
                  editorVal={field.value}
                  valSetter={field.onChange}
                  readonly={isDisabled}
                  // className="border border-border"
                  placeholder="Bachelor’s degre in [Field of Study] or equivalent experience [Number] years of experience in [Skill/Field] Proficiency in [Specific Tools/Technologies] Strong [Soft Skill, e.g., communication, problem-solving] skills[Optional Certifications] (e.g., PMP, CPA, etc.)"
                  onPaste={(e) => {
                    e.preventDefault();
                    const text = e.clipboardData.getData("text/plain");
                    document.execCommand("insertText", false, text);
                  }}
                />
                // <Editor
                //   id="requirements-editor"
                //   containerProps={{
                //     style: {
                //       height: "230px",
                //       position: "relative",
                //       overflowY: "scroll",
                //     },
                //   }}
                //   placeholder="Bachelor’s degre in [Field of Study] or equivalent experience [Number] years of experience in [Skill/Field] Proficiency in [Specific Tools/Technologies] Strong [Soft Skill, e.g., communication, problem-solving] skills[Optional Certifications] (e.g., PMP, CPA, etc.)"
                //   value={field.value}
                //   onChange={field.onChange}
                // disabled={isDisabled}
                // ></Editor>
              )}
            />

            <p className="text-sm text-destructive">
              {form.formState.errors.requirements?.message}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <div>
              <Label>
                Job Description{" "}
                <span className="text-red-600 font-semibold">*</span>
              </Label>
              <CardDescription className="italic text-sm">
                Guide: Provide a thorough and engaging description of the role.
                Highlight key responsibilities and expectations to help
                candidates understand the scope of the job. A well-written job
                description increases application quality.
              </CardDescription>
            </div>

            {/* {!form.getFieldState("description").invalid && (
                                <div className="flex justify-end">
                                  <Button
                                    variant={"outline"}
                                    size={"sm"}
                                    onClick={() => form.setValue("description", "")}
                                  >
                                    <ClipboardX /> Clear Text Field
                                  </Button>
                                </div>
                              )} */}

            <Controller
              name="description"
              control={form.control}
              render={({ field }) => (
                <BasicTextEditor
                  editorVal={field.value}
                  valSetter={field.onChange}
                  readonly={isDisabled}
                  placeholder="We are seeking a [Job Title] to join our team at [Company Name] Responsibilities: Oversee [specific responsibility, e.g., project management] Collaborate with [team or department] to achieve [objective]Manage [specific tasks or areas of expertise] Develop and implement [strategies, processes, etc.]   The ideal candidate will have [specific qualities or experience]."
                  onPaste={(e) => {
                    e.preventDefault();
                    const text = e.clipboardData.getData("text/plain");
                    document.execCommand("insertText", false, text);
                  }}
                />
                // <Editor
                //   containerProps={{
                //     style: {
                //       resize: "vertical",
                //       height: "230px",
                //       overflowY: "scroll",
                //     },
                //   }}
                //   placeholder="We are seeking a [Job Title] to join our team at [Company Name] ??�Responsibilities: Oversee [specific responsibility, e.g., project management] Collaborate with [team or department] to achieve [objective]Manage [specific tasks or areas of expertise] Develop and implement [strategies, processes, etc.]   The ideal candidate will have [specific qualities or experience]."
                //   value={field.value}
                //   onChange={field.onChange}
                // disabled={isDisabled}
                //   onPaste={(e) => {
                //     e.preventDefault();
                //     const text = e.clipboardData.getData("text/plain");
                //     document.execCommand("insertText", false, text);
                //   }}
                // />
              )}
            />
            <p className="text-sm text-destructive">
              {form.formState.errors.description?.message}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <div>
              <Label>
                Benefits <span className="text-red-600 font-semibold">*</span>
              </Label>
              <CardDescription className="italic text-sm">
                Guide: List the perks and benefits offered to employees, such as
                health insurance, bonuses, or flexible working hours. Including
                these details makes your job posting more appealing and
                competitive. (You can use or modify the provided template).
              </CardDescription>
            </div>

            <Controller
              name="benefits"
              control={form.control}
              render={({ field }) => (
                <BasicTextEditor
                  editorVal={field.value}
                  valSetter={field.onChange}
                  readonly={isDisabled}
                  placeholder="We offer a competitive salary and bonuses, comprehensive health, dental, and vision insurance, paid time off and holidays, retirement plans with company match, professional development and training opportunities, and flexible work hours or remote work options."
                  onPaste={(e) => {
                    e.preventDefault();
                    const text = e.clipboardData.getData("text/plain");
                    document.execCommand("insertText", false, text);
                  }}
                />
                // <Editor
                //   containerProps={{
                //     style: {
                //       resize: "vertical",
                //       height: "190px",
                //       overflowY: "scroll",
                //     },
                //   }}
                //   placeholder="Competitive salary and bonuses �? Comprehensive health, dental, and vision insurance Paid time off (PTO) and holidays Retirement plans with company match Professional development and training opportunities Flexible work hours or remote work options"
                //   value={field.value}
                //   onChange={field.onChange}
                // disabled={isDisabled}
                // />
              )}
            />

            <p className="text-sm text-destructive">
              {form.formState.errors.benefits?.message}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <div>
              <Label>
                Hiring Process{" "}
                <span className="text-red-600 font-semibold">*</span>
              </Label>
              <CardDescription className="italic text-sm">
                Guide: Outline the steps candidates can expect after applying,
                such as interviews or tests. Transparent hiring processes build
                trust and encourage applications from serious candidates.
              </CardDescription>
            </div>

            <Controller
              name="hiringProcess"
              control={form.control}
              render={({ field }) => (
                <BasicTextEditor
                  editorVal={field.value}
                  valSetter={field.onChange}
                  readonly={isDisabled}
                  placeholder="Submit your application through [platform or website link]. The hiring process includes an initial screening interview with [HR/recruiter name], a technical assessment or test related to [specific skill], a final interview with [hiring manager/team], and finally, the offer letter and onboarding process."
                  onPaste={(e) => {
                    e.preventDefault();
                    const text = e.clipboardData.getData("text/plain");
                    document.execCommand("insertText", false, text);
                  }}
                />
                // <Editor
                //   containerProps={{
                //     style: {
                //       resize: "vertical",
                //       height: "190px",
                //       overflowY: "scroll",
                //     },
                //   }}
                //   placeholder=" Submit your application through [platform or website link].??? Initial screening interview with [HR/recruiter name]. Technical assessment or test related to [specific skill].Final interview with [hiring manager/team]. Offer letter and onboarding process. "
                //   value={field.value}
                //   onChange={field.onChange}
                // disabled={isDisabled}
                // />
              )}
            />
            <p className="text-sm text-destructive">
              {form.formState.errors.hiringProcess?.message}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <Label>
              Preferred Skills:{" "}
              <span className="text-red-600 font-semibold">*</span>
            </Label>
            <div className="flex justify-between items-start">
              <div className="flex flex-wrap gap-2">
                {form.watch("preferredSkills") &&
                  form.watch("preferredSkills").map((skill, index) => {
                    return (
                      <Badge
                        className="cursor-pointer"
                        variant={"outline"}
                        key={index}
                      >
                        {skill.skillName}
                        <div
                          className="ml-3 text-xs"
                          onClick={() => {
                            form.setValue(
                              "preferredSkills",
                              form
                                .getValues("preferredSkills")
                                .filter((ps) => ps.skillName != skill.skillName)
                            );
                          }}
                        >
                          {!isDisabled && <X className="h-4" />}
                        </div>
                      </Badge>
                    );
                  })}
              </div>

              <div>
                <Controller
                  name="preferredSkills"
                  control={form.control}
                  render={({ field }) => {
                    return (
                      <ComboBoxSkills
                        disabled={isDisabled}
                        onSelectSkill={(skillName) =>
                          !form
                            .getValues("preferredSkills")
                            .some(
                              (existingSkill) =>
                                existingSkill.skillName === skillName
                            )
                            ? field.onChange([
                                ...form.getValues().preferredSkills,
                                {
                                  skillName: skillName,
                                },
                              ])
                            : null
                        }
                        selectedSkills={form.getValues().preferredSkills}
                      />
                    );
                  }}
                />
              </div>
            </div>
            <p className="text-sm text-destructive">
              {form.formState.errors.preferredSkills?.message}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <Label>
              Add Job Industry Tags:{" "}
              <span className="text-red-600 font-semibold">*</span>
            </Label>
            <CardDescription className="italic text-sm">
              Adding relevant industry tags helps your job post reach the right
              applicants. These tags improve visibility by making the job
              discoverable to candidates actively seeking roles in the specified
              industries.
            </CardDescription>
            <div className="flex justify-between items-start">
              <div className="flex flex-wrap gap-2">
                {form.watch("jobIndustryTags") &&
                  form.watch("jobIndustryTags").map((industryTag, index) => {
                    return (
                      <Badge
                        className="cursor-pointer"
                        variant={"outline"}
                        key={index}
                      >
                        {industryTag.industryName}
                        <div
                          className="ml-3 text-xs"
                          onClick={() => {
                            form.setValue(
                              "jobIndustryTags",
                              form
                                .getValues("jobIndustryTags")
                                .filter(
                                  (jit) =>
                                    jit.industryName != industryTag.industryName
                                )
                            );
                          }}
                        >
                          {!isDisabled && <X className="h-4" />}
                        </div>
                      </Badge>
                    );
                  })}
              </div>

              <div>
                <Controller
                  name="jobIndustryTags"
                  control={form.control}
                  render={({ field }) => {
                    return (
                      <ComboBoxIndustry
                        value={""}
                        disabled={isDisabled}
                        onSelectedIndustry={(selectedIndustry) => {
                          form.setValue("jobIndustryTags", [
                            ...form.getValues("jobIndustryTags"),
                            { industryName: selectedIndustry },
                          ]);
                        }}
                        selectedIndustries={form
                          .getValues("jobIndustryTags")
                          .map((jit) => {
                            return { name: jit.industryName };
                          })}
                      />
                    );
                  }}
                />
              </div>
            </div>
            <p className="text-sm text-destructive">
              {form.formState.errors.jobIndustryTags?.message}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <Label>Advertise Privately (optional): </Label>
              <Controller
                name="isAdvertisedPrivately"
                control={form.control}
                render={({ field }) => {
                  return (
                    <Select
                      value={field.value == true ? "true" : "false"}
                      disabled={isDisabled}
                      onValueChange={(val) =>
                        val == "true"
                          ? form.setValue("isAdvertisedPrivately", true)
                          : form.setValue("isAdvertisedPrivately", false)
                      }
                    >
                      <SelectTrigger className="w-fit">
                        <SelectValue
                          defaultValue={field.value == true ? "true" : "false"}
                        />
                      </SelectTrigger>
                      <SelectContent className="w-fit">
                        <SelectGroup>
                          <SelectItem value="false">No</SelectItem>
                          <SelectItem value="true">Yes</SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  );
                }}
              />
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex justify-end">
          <Button type="submit">
            Preview <ChevronRight />
          </Button>
        </CardFooter>
      </form>
    </FormProvider>
  );
};

export default JobForm;
