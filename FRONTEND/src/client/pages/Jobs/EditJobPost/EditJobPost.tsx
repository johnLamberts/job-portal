import { useCallback, useEffect, useState } from "react";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import JobPostPreview from "../CreateJob/components/JobPostPreview";

import { useMutation, useQuery } from "@tanstack/react-query";
import {
  ICreateJobRequest,
  IUpdateJobPostRequest,
} from "@/models/clientModels/Job/ICreateJob";
import { _clientjobService } from "@/services/client/JobService";
import { toast } from "sonner";
import { useNavigate, useParams } from "react-router-dom";

import NotFound from "../NotFound/NotFound";
import { Switch } from "@/components/ui/switch";
import JobForm, {
  CreateJobFormSchema,
  CreateJobPostFormValues,
} from "../components/JobForm";
import { IJobDetailResponse } from "@/models/clientModels/Job/IJobResponse";
import { to12Hour } from "@/helpers/dateFormatter";
import { AxiosError } from "axios";
import JobAdCreditSummary from "../CreateJob/components/JobAdCreditSummary";
import { Button } from "@/components/ui/button";

type Props = {
  isReposting?: boolean;
};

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

const EditJobPost = ({ isReposting }: Props) => {
  const form = useForm<CreateJobPostFormValues>({
    resolver: zodResolver(CreateJobFormSchema),
    defaultValues: {
      monthlySalary: {
        currency: undefined,
        salaryRangeFrom: undefined,
        salaryRangeTo: undefined,
      },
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
  const navigate = useNavigate();

  const initialCredits = 10;
  const [jobPostDetails, setJobPostDetails] = useState<IJobDetailResponse>();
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
  // Get job id via route parameters
  const { jobId } = useParams<{ jobId?: string }>();
  // Convert jobId to a number
  const jobIdNumber = jobId ? parseInt(jobId, 10) : null;

  const {
    data: jobPostToEdit,
    isLoading,
    error,
  } = useQuery({
    queryFn: () => _clientjobService.getJobDetailToEdit(jobIdNumber),
    queryKey: ["jobDetailToEdit"],
    retry: false,
  });
  const isExpired = jobPostToEdit
    ? new Date(jobPostToEdit.expirationDate) < new Date()
    : false;
  const [enabled, setEnabled] = useState(isExpired);

  useEffect(() => {
    if (jobPostToEdit) {
      const expired = new Date(jobPostToEdit.expirationDate) < new Date();
      setEnabled(expired);
      setJobPostDetails(jobPostToEdit);
    }
  }, [jobPostToEdit]);

  //   if (jobPostToEdit) {
  //     console.log(jobPostToEdit);
  //     // populate form fields
  //     form.reset({
  //       jobTitle: jobPostToEdit.title,
  //       workLocation: jobPostToEdit.workLocation,
  //       country: jobPostToEdit.country,
  //       workSetup: jobPostToEdit.setup,
  //       workingSchedule: jobPostToEdit.workingSchedule,
  //       workingTime: jobPostToEdit.workingTime,
  //       daysOff: jobPostToEdit.daysOff,
  //       employmentType: jobPostToEdit.employmentType,
  //       monthlySalary: {
  //         currency: jobPostToEdit.monthlySalaryCurrency,
  //         salaryRangeFrom: Number(jobPostToEdit.monthlySalaryRangeFrom),
  //         salaryRangeTo: Number(jobPostToEdit.monthlySalaryRangeTo),
  //       },
  //       requiredLanguages: jobPostToEdit.requiredLanguages,
  //       preferredSkills: jobPostToEdit.preferredSkills,
  //       jobIndustryTags: jobPostToEdit.jobIndustryTags,
  //       requirements: jobPostToEdit.requirements,
  //       description: jobPostToEdit.description,
  //       benefits: jobPostToEdit.benefits,
  //       hiringProcess: jobPostToEdit.hiringProcess,
  //     });
  //   }
  // }, [jobPostToEdit]);

  const [hasUpdated, setHasUpdated] = useState(false);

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
    onMutate: () => {
      toast.loading("updating job ad... Please wait", { id: "update-job" });
    },
    mutationFn: ({
      jobId,
      request,
    }: {
      jobId: number;
      request: IUpdateJobPostRequest;
    }) => _clientjobService.updateJobPost(jobId, request),
    onSuccess: async (response) => {
      // console.log(response);
      toast.dismiss("update-job");
      toast.success("Job was updated successfully!");
      navigate("/client/posted-jobs");
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.dismiss("update-job");
      //console.log(error.response.data.message);
      toast.error(error.response?.data.message);
    },
  });

  const repostJobMutation = useMutation({
    mutationFn: _clientjobService.postJob,
    onSuccess: async (res) => {
      toast.success("Job was reposted successfully!");
      navigate("/client/posted-jobs");
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.error(error.response?.data.message);
    },
  });

  const handleEditJobPost = () => {
    console.log("Current form data validity:", form.formState.errors);
    if (form.formState.errors && jobIdNumber && !isReposting) {
      // var concatWorkingTime = `${to12Hour(
      //   form.getValues().workingTimeFrom
      // )} - ${to12Hour(form.getValues().workingTimeTo)}`;

      // Transform the form data into IUpdateJobPostRequest object shape
      const updateJobRequest: IUpdateJobPostRequest = {
        jobId: jobIdNumber,
        title: form.getValues().jobTitle,
        workLocation: form.getValues().workLocation,
        country: form.getValues().country,
        setup: form.getValues().workSetup,
        workingSchedule: form.getValues().workingSchedule,
        workingTime: form.getValues().workingTime,
        daysOff: form.getValues().daysOff ?? "",
        requiredLanguages: form.getValues().requiredLanguages,
        employmentType: form.getValues().employmentType,
        monthlySalaryCurrency: form.getValues().monthlySalary?.currency,
        monthlySalaryRangeFrom: form.getValues().monthlySalary?.salaryRangeFrom
          ? Number(form.getValues().monthlySalary.salaryRangeFrom)
          : null,

        monthlySalaryRangeTo: form.getValues().monthlySalary?.salaryRangeTo
          ? Number(form.getValues().monthlySalary.salaryRangeTo)
          : null,
        isNegotiable: form.getValues().IsNegotiable || false,
        requirements: form.getValues().requirements,
        description: form.getValues().description,
        benefits: form.getValues().benefits,
        hiringProcess: form.getValues().hiringProcess,
        preferredSkills: form.getValues().preferredSkills,
        jobIndustryTags: form.getValues().jobIndustryTags,
        IsAdvertisePrivately: form.getValues().isAdvertisedPrivately,
        monthExpiration: isExpired ? selectedMonth : 0,
      };

      mutation.mutate({ jobId: jobIdNumber, request: updateJobRequest });
    }
  };

  const handleRepost = () => {
    if (jobIdNumber && isReposting) {
      // var concatWorkingTime = `${to12Hour(
      //   form.getValues().workingTimeFrom
      // )} - ${to12Hour(form.getValues().workingTimeTo)}`;

      const jobToRepost: ICreateJobRequest = {
        title: form.getValues().jobTitle,
        workLocation: form.getValues().workLocation,
        country: form.getValues().country,
        setup: form.getValues().workSetup,
        workingSchedule: form.getValues().workingSchedule,
        workingTime: form.getValues().workingTime,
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
        monthExpiration: selectedMonth,
      };

      repostJobMutation.mutate(jobToRepost);
    }
  };

  if (error) {
    return <NotFound />;
  }

  return (
    <div className="p-4">
      <div className="flex justify-between items-center grid-cols-2 mb-4">
        <div>
          <h2 className="text-xl font-semibold ">
            {!isReposting ? "Edit Job Post" : "Repost Job"}
          </h2>
          {isReposting && (
            <Button
              className="mt-2"
              variant="default"
              onClick={() => {
                navigate(-1);
              }}
            >
              Back
            </Button>
          )}
        </div>
      </div>

      <div className="flex justify-center">
        <Card className="w-[65%]">
          {currentPage === 1 ? (
            <div>
              <CardHeader className="grid grid-cols-2 gap-3 items-center">
                <div>
                  <CardTitle className="text-xl">Job Information</CardTitle>
                </div>
                {jobPostToEdit && jobPostToEdit.expirationDate && (
                  <div className="text-end relative group">
                    {new Date(jobPostToEdit.expirationDate) < new Date() ? (
                      <>
                        <Switch
                          checked={!enabled}
                          onCheckedChange={(checked) => {
                            setEnabled(!checked);
                          }}
                        />
                        <div className="absolute right-0 bottom-full mb-2 hidden group-hover:block bg-gray-700 text-white text-xs rounded py-1 px-2">
                          Edit
                        </div>
                      </>
                    ) : null}
                  </div>
                )}
              </CardHeader>
              <JobForm
                form={form}
                actions={"edit"}
                jobPostToEdit={jobPostDetails}
                hasUpdated={hasUpdated}
                isDisabled={enabled}
                onNextPage={() => {
                  setCurrentPage(currentPage + 1);
                  setHasUpdated(true);
                }}
              />
            </div>
          ) : null}

          {isExpired ? (
            <>
              {currentPage === 2 ? (
                <JobPostPreview
                  jobPreview={form.getValues()}
                  onClickBackBtn={handleBackBtnClick}
                  onClickNextBtn={handleNextBtnClick}
                  isExpired={isExpired}
                />
              ) : null}

              {currentPage === 3 ? (
                <JobAdCreditSummary
                  onClickPreviousPage={() => setCurrentPage((prev) => prev - 1)}
                  onProceedPosting={handleRepost}
                  isMutationPending={repostJobMutation.isPending}
                  selectedMonth={selectedMonth}
                  onSelectMonth={setSelectedMonth}
                />
              ) : // <div>
              //   <CardHeader>
              //     <CardTitle className="text-xl">
              //       Job Ad Credit Summary
              //     </CardTitle>
              //   </CardHeader>
              //   <CardContent>
              //     <div className="grid grid-cols-2 gap-3 items-center">
              //       <div className="text-center">
              //         <CardDescription className="text-base font-semibold">
              //           Current Job Ad Credits
              //         </CardDescription>
              //       </div>
              //       <div className="text-center">
              //         <CardDescription className="text-base font-semibold">
              //           {initialCredits}
              //         </CardDescription>
              //       </div>
              //       <div className="text-center">
              //         <CardDescription className="text-base font-semibold">
              //           Select Month{" "}
              //           <span className="text-sm text-gray-500">
              //             <small>(Expiration Date)</small>
              //           </span>
              //         </CardDescription>
              //       </div>
              //       <div className="text-center">
              //         <CardDescription>
              //           <Select onValueChange={handleMonthChange}>
              //             <SelectTrigger className="w-60 mx-auto">
              //               <SelectValue placeholder="Select Month" />
              //             </SelectTrigger>
              //             <SelectContent>
              //               {mockMonthsCredit.map((item) => (
              //                 <SelectItem
              //                   key={item.id}
              //                   value={String(item.month)}
              //                 >
              //                   {item.month}{" "}
              //                   {item.month > 1 ? "months" : "month"}
              //                 </SelectItem>
              //               ))}
              //             </SelectContent>
              //           </Select>
              //         </CardDescription>
              //       </div>
              //       <div className="text-center">
              //         <CardDescription className="text-base font-semibold">
              //           Posting Deduction
              //         </CardDescription>
              //       </div>
              //       <div className="text-center">
              //         <CardDescription className="text-base font-semibold">
              //           {selectedMonth
              //             ? mockMonthsCredit.find(
              //                 (item) => item.month === selectedMonth
              //               )?.creditDeduction
              //             : "-"}
              //         </CardDescription>
              //       </div>
              //     </div>

              //     <Separator className="my-4" />

              //     <div className="grid grid-cols-2">
              //       <div className="text-center">
              //         <CardDescription className="text-base font-semibold">
              //           Remaining Credits after Posting
              //         </CardDescription>
              //       </div>
              //       <div className="text-center">
              //         <CardDescription className="text-base font-semibold">
              //           {remainingCredits}
              //         </CardDescription>
              //       </div>
              //     </div>
              //   </CardContent>

              //   <CardFooter className="flex justify-between">
              //     <Button
              //       variant="outline"
              //       onClick={() => {
              //         setCurrentPage((prev) => prev - 1);
              //       }}
              //     >
              //       <ChevronLeft /> Back to Job Posting Preview
              //     </Button>
              //     <Button onClick={handleRepost}>
              //       Proceed <ChevronRight />
              //     </Button>
              //   </CardFooter>
              // </div>
              null}
            </>
          ) : (
            <>
              {currentPage === 2 ? (
                <JobPostPreview
                  jobPreview={form.getValues()}
                  onClickBackBtn={handleBackBtnClick}
                  onClickNextBtn={handleEditJobPost}
                  isExpired={enabled}
                />
              ) : null}
            </>
          )}
        </Card>
      </div>
    </div>
  );
};

export default EditJobPost;
