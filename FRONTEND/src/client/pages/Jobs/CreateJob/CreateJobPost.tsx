import { useCallback, useEffect, useState } from "react";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";

import JobPostPreview from "./components/JobPostPreview";

import { useMutation, useQuery } from "@tanstack/react-query";
import { ICreateJobRequest } from "@/models/clientModels/Job/ICreateJob";
import { _clientjobService } from "@/services/client/JobService";
import { toast } from "sonner";

import { useNavigate } from "react-router-dom";

import { AxiosError } from "axios";
import JobAdCreditSummary from "./components/JobAdCreditSummary";

import JobForm, {
  CreateJobFormSchema,
  CreateJobPostFormValues,
} from "../components/JobForm";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { _creditService } from "@/services/client/Credit/CreditService";

type Props = {};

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
      // workingTimeFrom: ``,
      // workingTimeTo: ``,
      daysOff: undefined,
      requirements: ``,
      description: ``,
      benefits: ``,
      hiringProcess: ``,
    },
  });
  const initialCredits = 10;
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null);
  const [remainingCredits, setRemainingCredits] = useState(initialCredits);
  const [activeJobCredits, setActiveJobCredits] = useState(0);
  const [isOpen, setIsOpen] = useState<boolean>(false);

  const {
    data: activeCredits,
    isActiveCreditsLoading,
    activeCreditsError,
  } = useQuery({
    queryKey: ["jobAdCredits"],
    queryFn: _creditService.getActiveCredits,
  });

  useEffect(() => {
    if (activeCredits) {
      const jobCredits = activeCredits.reduce(
        (sum, credit) =>
          sum + (credit.jobAdCredits - credit.consumedJobAdCredits),
        0
      );

      setActiveJobCredits(jobCredits);
      if (jobCredits === 0) {
        setIsOpen(true);
      }
      console.log("jobCredits", jobCredits);
    }
  }, [activeCredits]);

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

    // var concatWorkingTime = `${to12Hour(
    //   form.getValues().workingTimeFrom
    // )} - ${to12Hour(form.getValues().workingTimeTo)}`;

    // form.setValue("workingTime", concatWorkingTime);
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
    onError: (error: AxiosError<{ message: string }>) => {
      toast.error(error?.response?.data.message);
    },
  });

  const to12Hour = (time: string) => {
    const [hour, minute] = time.split(":").map(Number);
    const period = hour >= 12 ? "PM" : "AM";
    const hour12 = hour % 12 === 0 ? 12 : hour % 12;
    return `${hour12.toString().padStart(2, "0")}:${minute
      .toString()
      .padStart(2, "0")} ${period}`;
  };

  const handleCreateJobPost = (selectedMonth: number) => {
    console.log("Current form data validity:", form.formState.errors);
    if (form.formState.errors && selectedMonth != 0) {
      // Transform the form data into ICreateJobRequest object shape

      // var concatWorkingTime = `${to12Hour(
      //   form.getValues().workingTimeFrom
      // )} - ${to12Hour(form.getValues().workingTimeTo)}`;

      const newJobRequest: ICreateJobRequest = {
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
        IsAdvertisePrivately: form.getValues("isAdvertisedPrivately")
          ? true
          : false,
        monthExpiration: selectedMonth,
      };

      console.log("ready to go!", newJobRequest);
      mutation.mutate(newJobRequest);
    }
  };

  return (
    <div className="p-4">
      <div className="flex justify-between items-center grid-cols- mb-4">
        <h2 className="text-xl font-semibold ">Create Job Posting</h2>
      </div>

      <div className="flex justify-center">
        <Card className="w-[65%]">
          {currentPage === 1 ? (
            <div>
              <CardHeader>
                <CardTitle className="text-xl">Job Information</CardTitle>
              </CardHeader>

              <JobForm
                form={form}
                actions={"create"}
                jobPostToEdit={undefined}
                onNextPage={() => setCurrentPage(currentPage + 1)}
              />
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
            <JobAdCreditSummary
              onClickPreviousPage={() => setCurrentPage((prev) => prev - 1)}
              onProceedPosting={handleCreateJobPost}
              isMutationPending={mutation.isPending}
              selectedMonth={selectedMonth}
              onSelectMonth={setSelectedMonth}
            />
          ) : null}
        </Card>
      </div>
    </div>
  );
};

export default CreateJobPost;
