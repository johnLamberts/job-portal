import { useCallback, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import { Separator } from "@/components/ui/separator";

import { ChevronLeft, ChevronRight } from "lucide-react";

import Editor from "react-simple-wysiwyg";

import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, FormProvider, useForm } from "react-hook-form";

import ComboBoxCountry from "@/client/shared/ComboBoxCountry";
import ComboBoxLanguage from "@/applicants/shared/ComboBox/ComboBoxLanguage";

import JobPostPreview from "./components/JobPostPreview";

import { useMutation } from "@tanstack/react-query";
import { ICreateJobRequest } from "@/models/clientModels/Job/ICreateJob";
import { _clientjobService } from "@/services/client/JobService";
import { toast } from "sonner";

import { useNavigate } from "react-router-dom";

import ComboBoxSkills from "@/client/shared/ComboBoxSkills";
import { mockCurrencies } from "@/applicants/data/data";
import ComboBoxIndustry from "@/client/shared/ComboBoxIndustry";

type Props = {};

export const CreateJobFormSchema = z.object({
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
  workingTime: z
    .string({
      message: "Please select the working time",
    })
    .optional()
    .nullable(),
  daysOff: z.string().optional().nullable(),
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
  monthlySalary: z.object({
    currency: z.string().optional(),
    salaryRangeFrom: z.preprocess((val) => {
      const parsed = parseInt(val as string);
      return isNaN(parsed) ? undefined : parsed;
    }, z.number().optional()),
    salaryRangeTo: z.preprocess((val) => {
      const parsed = parseInt(val as string);
      return isNaN(parsed) ? undefined : parsed;
    }, z.number().optional()),
  }),

  requirements: z
    .string({
      message: "Please provide the relevant requirements for this job post",
    })
    .refine(
      // For refining and validating rich text
      (val) => {
        if (val.includes("div")) {
          const splitTextByDiv = val.split("div>");

          const inputText = splitTextByDiv[1].split("</");

          if (inputText.includes("<br>")) {
            return false;
          }
          return true;
        }

        if (val.includes("<br>")) {
          const inputText = val.split("<br>");
          return inputText[0].length > 0;
        }

        return val.length > 0;
      },
      { message: "Please provide the relevant requirements for this job post" }
    ),
  description: z
    .string({
      message: "Please provide a description for this job post",
    })
    .min(1, "Please provide a description for this job post")
    .refine(
      // For refining and validating rich text
      (val) => {
        if (val.includes("<p>")) {
          const splitTextByDiv = val.split("p>");

          const inputText = splitTextByDiv[1].split("</");

          if (inputText.includes("<br>")) {
            return false;
          }
          return true;
        }

        if (val.includes("<br>")) {
          const inputText = val.split("<br>");
          return inputText[0].length > 0;
        }

        return val.length > 0;
      },
      {
        message: "Please provide a description for this job post",
      }
    ),

  benefits: z
    .string({ message: "Please indicate the benefits" })
    .min(1, "Please indicate the benefits")
    .refine(
      // For refining and validating rich text
      (val) => {
        if (val.includes("div")) {
          const splitTextByDiv = val.split("div>");

          const inputText = splitTextByDiv[1].split("</");

          if (inputText.includes("<br>")) {
            return false;
          }
          return true;
        }

        if (val.includes("<br>")) {
          const inputText = val.split("<br>");
          return inputText[0].length > 0;
        }

        return val.length > 0;
      },
      {
        message: "Please indicate the benefits",
      }
    ),

  hiringProcess: z
    .string({ message: "Please indicate the hiring process." })
    .min(1, "Please indicate the hiring process")
    .refine(
      // For refining and validating rich text
      (val) => {
        if (val.includes("div")) {
          const splitTextByDiv = val.split("div>");

          const inputText = splitTextByDiv[1].split("</");

          if (inputText.includes("<br>")) {
            return false;
          }
          return true;
        }

        if (val.includes("<br>")) {
          const inputText = val.split("<br>");
          return inputText[0].length > 0;
        }

        return val.length > 0;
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
});
interface MonthsCredit {
  id: number;
  month: number;
  creditDeduction: number;
}
export const mockMonthsCredit: MonthsCredit[] = [
  {
    id: 1,
    month: 1,
    creditDeduction: 1,
  },
  {
    id: 2,
    month: 3,
    creditDeduction: 2,
  },
  {
    id: 3,
    month: 6,
    creditDeduction: 3,
  },
  {
    id: 4,
    month: 12,
    creditDeduction: 5,
  },
];
export type CreateJobPostFormValues = z.infer<typeof CreateJobFormSchema>;

const CreateJobPost = (props: Props) => {
  const form = useForm<CreateJobPostFormValues>({
    resolver: zodResolver(CreateJobFormSchema),
    defaultValues: {
      monthlySalary: {
        currency: undefined,
        salaryRangeFrom: undefined,
        salaryRangeTo: undefined,
      },
      isAdvertisedPrivately: false,
      requiredLanguages: [],
      preferredSkills: [],
      jobIndustryTags: [],
      workingTime: undefined,
      daysOff: undefined,
      requirements: `<ul> <li>Bachelor’s degre in [Field of Study] or equivalent experience</li> <li>[Number] years of experience in [Skill/Field]</li> <li>Proficiency in [Specific Tools/Technologies]</li> <li>Strong [Soft Skill, e.g., communication, problem-solving] skills</li> <li>[Optional Certifications] (e.g., PMP, CPA, etc.)</li> </ul>`,
      description: ` <p>We are seeking a [Job Title] to join our team at [Company Name] 😊</p>
    <h4>Responsibilities:</h4>
    <ul>
      <li>Oversee [specific responsibility, e.g., project management]</li>
      <li>Collaborate with [team or department] to achieve [objective]</li>
      <li>Manage [specific tasks or areas of expertise]</li>
      <li>Develop and implement [strategies, processes, etc.]</li>
    </ul>
    <p>The ideal candidate will have [specific qualities or experience].</p>`,
      benefits: `<ul>
      <li>Competitive salary and bonuses ✔</li>
      <li>Comprehensive health, dental, and vision insurance</li>
      <li>Paid time off (PTO) and holidays</li>
      <li>Retirement plans with company match</li>
      <li>Professional development and training opportunities</li>
      <li>Flexible work hours or remote work options</li>
    </ul>`,

      hiringProcess: ` <ol>
      <li>Submit your application through [platform or website link].😉</li>
      <li>Initial screening interview with [HR/recruiter name].</li>
      <li>Technical assessment or test related to [specific skill].</li>
      <li>Final interview with [hiring manager/team].</li>
      <li>Offer letter and onboarding process.</li>
    </ol>`,
    },
  });
  const initialCredits = 10;
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null);
  const [remainingCredits, setRemainingCredits] = useState(initialCredits);
  const handleMonthChange = (month: string) => {
    const selected = mockMonthsCredit.find(
      (item) => item.month === Number(month)
    );
    if (selected) {
      setSelectedMonth(selected.month);
      setRemainingCredits(initialCredits - selected.creditDeduction);
    }
  };

  const navigate = useNavigate();

  const [currentPage, setCurrentPage] = useState(1);

  const handleCheckJobPreview = (formData: CreateJobPostFormValues) => {
    console.log(formData);
    setCurrentPage((current) => current + 1);
  };

  const handleBackBtnClick = useCallback(() => {
    setCurrentPage(currentPage - 1);
  }, [currentPage]);

  const handleNextBtnClick = useCallback(() => {
    setCurrentPage(currentPage + 1);
  }, [currentPage]);

  const mutation = useMutation({
    mutationFn: _clientjobService.postJob,
    onSuccess: async (response) => {
      console.log(response);
      toast.success("Job was posted successfully!");
      navigate("/client/posted-jobs");
    },
    onError: (error: any) => {
      toast.error(error.response.message);
    },
  });

  const handleCreateJobPost = () => {
    console.log("Current form data validity:", form.formState.errors);
    if (form.formState.errors) {
      // Transform the form data into ICreateJobRequest object shape
      const newJobRequest: ICreateJobRequest = {
        title: form.getValues().jobTitle,
        workLocation: form.getValues().workLocation,
        country: form.getValues().country,
        setup: form.getValues().workSetup,
        workingSchedule: form.getValues().workingSchedule,
        workingTime: form.getValues().workingTime ?? "",
        daysOff: form.getValues().daysOff ?? "",
        requiredLanguages: form.getValues().requiredLanguages,
        employmentType: form.getValues().employmentType,
        monthlySalaryCurrency: form.getValues().monthlySalary.currency,
        monthlySalaryRangeFrom: form
          .getValues()
          .monthlySalary.salaryRangeFrom?.toString(),
        monthlySalaryRangeTo: form
          .getValues()
          .monthlySalary.salaryRangeTo?.toString(),
        requirements: form.getValues().requirements,
        description: form.getValues().description,
        benefits: form.getValues().benefits,
        hiringProcess: form.getValues().hiringProcess,
        preferredSkills: form.getValues().preferredSkills,
        jobIndustryTags: form.getValues().jobIndustryTags,
        IsAdvertisePrivately: form.getValues("isAdvertisedPrivately")
          ? true
          : false,
        Expiration: selectedMonth,
      };

      console.log("ready to go!", newJobRequest);
      mutation.mutate(newJobRequest);
    }
  };

  return (
    <div className="p-4">
      <div className="flex justify-between items-center grid-cols-2 mb-4">
        <h2 className="text-xl font-semibold ">Create Job Posting</h2>
      </div>

      <div className="flex justify-center">
        <Card className="w-[65%]">
          {currentPage === 1 ? (
            <div>
              <CardHeader>
                <CardTitle className="text-xl">Job Information</CardTitle>
              </CardHeader>

              <FormProvider {...form}>
                <form onSubmit={form.handleSubmit(handleCheckJobPreview)}>
                  <CardContent className="flex flex-col gap-5">
                    <div className="flex flex-col gap-2">
                      <Label>
                        Job Title:{" "}
                        <span className="text-red-600 font-semibold">*</span>
                      </Label>
                      <Controller
                        name="jobTitle"
                        control={form.control}
                        render={({ field }) => {
                          return (
                            <Input
                              value={field.value ?? ""}
                              onChange={field.onChange}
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
                          Country:{" "}
                          <span className="text-red-600 font-semibold">*</span>
                        </Label>

                        <Controller
                          name="country"
                          control={form.control}
                          render={({ field }) => {
                            return (
                              <ComboBoxCountry
                                value={field.value}
                                onSelectCountry={field.onChange}
                                disabled={false} // or set to true based on your requirement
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
                              >
                                <SelectTrigger className="">
                                  <SelectValue placeholder="Please Select Work Set-up" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectGroup>
                                    <SelectLabel>Work Set-up</SelectLabel>
                                    <SelectItem value="On-site">
                                      On-site
                                    </SelectItem>
                                    <SelectItem value="Hybrid">
                                      Hybrid
                                    </SelectItem>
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

                      <div>
                        <Label>
                          Working Schedule:{" "}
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
                              >
                                <SelectTrigger className="">
                                  <SelectValue placeholder="Please Select Working Schedule" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectGroup>
                                    <SelectLabel>Working Schedule</SelectLabel>
                                    <SelectItem value="Dayshift">
                                      Dayshift
                                    </SelectItem>
                                    <SelectItem value="NightShift">
                                      Nightshift
                                    </SelectItem>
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
                        <Label>Working Time (optional): </Label>
                        <Controller
                          name="workingTime"
                          control={form.control}
                          render={({ field }) => {
                            return (
                              <Input
                                value={field.value ?? ""}
                                onChange={field.onChange}
                                type="text"
                                placeholder="(e.g) 8:00 AM - 5:00 PM"
                              />
                            );
                          }}
                        />

                        <p className="text-sm text-destructive">
                          {form.formState.errors.workingTime?.message}
                        </p>
                      </div>

                      <div>
                        <Label>Days Off (optional):</Label>
                        <Controller
                          name="daysOff"
                          control={form.control}
                          render={({ field }) => {
                            return (
                              <Input
                                value={field.value ?? ""}
                                onChange={field.onChange}
                                type="text"
                                placeholder="(e.g) Weekend"
                              />
                            );
                          }}
                        />
                        <p className="text-sm text-destructive-foreground">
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
                            form
                              .watch("requiredLanguages")
                              .map((language, index) => {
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
                                                lang.languageName !=
                                                language.languageName
                                            )
                                        );
                                      }}
                                    >
                                      ✕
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
                                  value={undefined}
                                  selectedLanguages={field.value ?? []}
                                  onSelectItem={(selectedLanguage) => {
                                    console.log(selectedLanguage);
                                    !form
                                      .getValues("requiredLanguages")
                                      .some(
                                        (existingLang) =>
                                          existingLang.languageName ==
                                          selectedLanguage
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
                                  <SelectItem value="Part-time">
                                    Part-time
                                  </SelectItem>
                                  <SelectItem value="Contract">
                                    Contract
                                  </SelectItem>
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
                      <Label>Monthly Salary (optional): </Label>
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
                            {
                              form.formState.errors.monthlySalary?.currency
                                ?.message
                            }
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
                                type="number"
                                placeholder="(From) Salary Range"
                              />
                            )}
                          />
                          <p className="text-sm text-destructive">
                            {
                              form.formState.errors.monthlySalary
                                ?.salaryRangeFrom?.message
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
                                type="number"
                                placeholder="(To) Salary Range"
                              />
                            )}
                          />
                          <p className="text-sm text-destructive">
                            {
                              form.formState.errors.monthlySalary?.salaryRangeTo
                                ?.message
                            }
                          </p>
                        </div>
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
                          experience your ideal candidate should have. Providing
                          detailed requirements helps attract the right
                          applicants and reduces mismatched applications. (You
                          can use or modify the provided template).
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
                          <Editor
                            containerProps={{
                              style: {
                                resize: "vertical",
                                height: "230px",
                              },
                            }}
                            value={field.value}
                            onChange={field.onChange}
                            onPaste={(e) => {
                              const clipboardItems = Array.from(
                                e.clipboardData?.items ?? []
                              );
                              const hasImageFile = clipboardItems.some((item) =>
                                item.type.startsWith("image/")
                              );
                              const html =
                                e.clipboardData?.getData("text/html") || "";
                              const hasImageTag =
                                /<img\s+[^>]*src=["']data:image\/|<img\s/i.test(
                                  html
                                );

                              if (hasImageFile || hasImageTag) {
                                e.preventDefault();
                                toast.info("Pasting images is not allowed!");
                              }
                            }}
                          />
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
                          Guide: Provide a thorough and engaging description of
                          the role. Highlight key responsibilities and
                          expectations to help candidates understand the scope
                          of the job. A well-written job description increases
                          application quality. (You can use or modify the
                          provided template).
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
                          <Editor
                            containerProps={{
                              style: {
                                resize: "vertical",
                                height: "230px",
                              },
                            }}
                            value={field.value}
                            onChange={field.onChange}
                            onPaste={(e) => {
                              const clipboardItems = Array.from(
                                e.clipboardData?.items ?? []
                              );
                              const hasImageFile = clipboardItems.some((item) =>
                                item.type.startsWith("image/")
                              );
                              const html =
                                e.clipboardData?.getData("text/html") || "";
                              const hasImageTag =
                                /<img\s+[^>]*src=["']data:image\/|<img\s/i.test(
                                  html
                                );

                              if (hasImageFile || hasImageTag) {
                                e.preventDefault();
                                toast.info("Pasting images is not allowed!");
                              }
                            }}
                          />
                        )}
                      />
                      <p className="text-sm text-destructive">
                        {form.formState.errors.description?.message}
                      </p>
                    </div>

                    <div className="flex flex-col gap-2">
                      <div>
                        <Label>
                          Benefits{" "}
                          <span className="text-red-600 font-semibold">*</span>
                        </Label>
                        <CardDescription className="italic text-sm">
                          Guide: List the perks and benefits offered to
                          employees, such as health insurance, bonuses, or
                          flexible working hours. Including these details makes
                          your job posting more appealing and competitive. (You
                          can use or modify the provided template).
                        </CardDescription>
                      </div>

                      <Controller
                        name="benefits"
                        control={form.control}
                        render={({ field }) => (
                          <Editor
                            containerProps={{
                              style: {
                                resize: "vertical",
                                height: "190px",
                              },
                            }}
                            value={field.value}
                            onChange={field.onChange}
                            onPaste={(e) => {
                              const clipboardItems = Array.from(
                                e.clipboardData?.items ?? []
                              );
                              const hasImageFile = clipboardItems.some((item) =>
                                item.type.startsWith("image/")
                              );
                              const html =
                                e.clipboardData?.getData("text/html") || "";
                              const hasImageTag =
                                /<img\s+[^>]*src=["']data:image\/|<img\s/i.test(
                                  html
                                );

                              if (hasImageFile || hasImageTag) {
                                e.preventDefault();
                                toast.info("Pasting images is not allowed!");
                              }
                            }}
                          />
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
                          Guide: Outline the steps candidates can expect after
                          applying, such as interviews or tests. Transparent
                          hiring processes build trust and encourage
                          applications from serious candidates. (You can use or
                          modify the provided template).
                        </CardDescription>
                      </div>

                      <Controller
                        name="hiringProcess"
                        control={form.control}
                        render={({ field }) => (
                          <Editor
                            containerProps={{
                              style: {
                                resize: "vertical",
                                height: "190px",
                              },
                            }}
                            value={field.value}
                            onChange={field.onChange}
                            onPaste={(e) => {
                              const clipboardItems = Array.from(
                                e.clipboardData?.items ?? []
                              );
                              const hasImageFile = clipboardItems.some((item) =>
                                item.type.startsWith("image/")
                              );
                              const html =
                                e.clipboardData?.getData("text/html") || "";
                              const hasImageTag =
                                /<img\s+[^>]*src=["']data:image\/|<img\s/i.test(
                                  html
                                );

                              if (hasImageFile || hasImageTag) {
                                e.preventDefault();
                                toast.info("Pasting images is not allowed!");
                              }
                            }}
                          />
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
                            form
                              .watch("preferredSkills")
                              .map((skill, index) => {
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
                                            .filter(
                                              (ps) =>
                                                ps.skillName != skill.skillName
                                            )
                                        );
                                      }}
                                    >
                                      ✕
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
                                  selectedSkills={
                                    form.getValues().preferredSkills
                                  }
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
                        💡: Adding relevant industry tags helps your job post
                        reach the right applicants. These tags improve
                        visibility by making the job discoverable to candidates
                        actively seeking roles in the specified industries.
                      </CardDescription>
                      <div className="flex justify-between items-start">
                        <div className="flex flex-wrap gap-2">
                          {form.watch("jobIndustryTags") &&
                            form
                              .watch("jobIndustryTags")
                              .map((industryTag, index) => {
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
                                                jit.industryName !=
                                                industryTag.industryName
                                            )
                                        );
                                      }}
                                    >
                                      ✕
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
                                  disabled={false}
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
                                value={field.value ? "true" : "false"}
                                onValueChange={field.onChange}
                              >
                                <SelectTrigger className="w-fit">
                                  <SelectValue defaultValue="false" />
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
            </div>
          ) : null}

          {currentPage === 2 ? (
            <JobPostPreview
              jobPreview={form.getValues()}
              onClickBackBtn={handleBackBtnClick}
              onClickNextBtn={handleNextBtnClick}
              isExpired={false}
            />
          ) : null}

          {currentPage === 3 ? (
            <div>
              <CardHeader>
                <CardTitle className="text-xl">Job Ad Credit Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3 items-center">
                  <div className="text-center">
                    <CardDescription className="text-base font-semibold">
                      Current Job Ad Credits
                    </CardDescription>
                  </div>
                  <div className="text-center">
                    <CardDescription className="text-base font-semibold">
                      {initialCredits}
                    </CardDescription>
                  </div>
                  <div className="text-center">
                    <CardDescription className="text-base font-semibold">
                      Select Month{" "}
                      <span className="text-sm text-gray-500">
                        <small>(Expiration Date)</small>
                      </span>
                    </CardDescription>
                  </div>
                  <div className="text-center">
                    <CardDescription>
                      <Select onValueChange={handleMonthChange}>
                        <SelectTrigger className="w-60 mx-auto">
                          <SelectValue placeholder="Select Month" />
                        </SelectTrigger>
                        <SelectContent>
                          {mockMonthsCredit.map((item) => (
                            <SelectItem
                              key={item.id}
                              value={String(item.month)}
                            >
                              {item.month} {item.month > 1 ? "months" : "month"}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </CardDescription>
                  </div>
                  <div className="text-center">
                    <CardDescription className="text-base font-semibold">
                      Posting Deduction
                    </CardDescription>
                  </div>
                  <div className="text-center">
                    <CardDescription className="text-base font-semibold">
                      {selectedMonth
                        ? mockMonthsCredit.find(
                            (item) => item.month === selectedMonth
                          )?.creditDeduction
                        : "-"}
                    </CardDescription>
                  </div>
                </div>

                <Separator className="my-4" />

                <div className="grid grid-cols-2">
                  <div className="text-center">
                    <CardDescription className="text-base font-semibold">
                      Remaining Credits after Posting
                    </CardDescription>
                  </div>
                  <div className="text-center">
                    <CardDescription className="text-base font-semibold">
                      {remainingCredits}
                    </CardDescription>
                  </div>
                </div>
              </CardContent>

              <CardFooter className="flex justify-between">
                <Button
                  variant="outline"
                  onClick={() => {
                    setCurrentPage((prev) => prev - 1);
                  }}
                >
                  <ChevronLeft /> Back to Job Posting Preview
                </Button>
                <Button onClick={handleCreateJobPost}>
                  Proceed <ChevronRight />
                </Button>
              </CardFooter>
            </div>
          ) : null}
        </Card>
      </div>
    </div>
  );
};

export default CreateJobPost;
