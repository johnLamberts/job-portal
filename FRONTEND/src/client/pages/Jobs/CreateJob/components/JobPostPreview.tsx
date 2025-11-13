import {
  CardHeader,
  CardContent,
  Card,
  CardTitle,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";

import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { CreateJobPostFormValues } from "../../components/JobForm";
import { RootState } from "@/redux/store";
import { useSelector } from "react-redux";
import { Badge } from "@/components/ui/badge";
import { _clientProfileService } from "@/services/client/ClientProfile/clientProfileService";
import { useQuery } from "@tanstack/react-query";
import { formatToCurrency } from "@/helpers/currencyFormatter";
import BasicTextEditor from "@/applicants/shared/BasicTextEditor/BasicTextEditor";

// Static Logo
const companyLogo =
  "https://upload.wikimedia.org/wikipedia/commons/f/fa/Apple_logo_black.svg"; // Add a real URL for the company logo

type Props = {
  jobPreview: CreateJobPostFormValues;
  onClickBackBtn: () => void;
  onClickNextBtn: () => void;
  isExpired: boolean;
};

const JobPostPreview = ({
  jobPreview,
  onClickBackBtn,
  onClickNextBtn,
  isExpired,
}: Props) => {
  const companyName = useSelector((state: RootState) => state.auth.user?.email);

  const {
    data: clientInfo,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["clientInfo"],
    queryFn: () => _clientProfileService.getMainProfile(),
    refetchOnWindowFocus: false,
  });

  return (
    <div>
      <CardHeader>
        <div className="flex items-center gap-2">
          {/* <Button variant="ghost" size="icon"> */}
          <div
            className="p-1 rounded hover:bg-secondary cursor-pointer"
            onClick={onClickBackBtn}
          >
            <ChevronLeft size={24} />
          </div>

          {/* </Button> */}
          <CardTitle className="text-xl">Job Post Preview</CardTitle>
        </div>
      </CardHeader>

      <CardContent>
        {/* <ScrollArea className="md:h-[470px] pr-5"> */}
        <Card className="">
          <CardHeader>
            <div className="flex justify-between items-start">
              <div className="flex flex-col">
                <CardTitle className="text-xl font-bold">
                  {jobPreview.jobTitle}
                </CardTitle>
                {!jobPreview.isAdvertisedPrivately ? (
                  <div className="flex items-center">
                    <img
                      src={clientInfo?.companyLogoUrl}
                      alt={`company logo`}
                      className="h-5 w-5 rounded-full mr-2"
                    />
                    <div className="">
                      <CardDescription className="text-base text-muted-foreground font-semibold hover:underline cursor-pointer">
                        {/* Dynamic Company Name */}
                        {companyName}
                      </CardDescription>
                    </div>
                  </div>
                ) : (
                  <CardDescription className="font-semibold">
                    Private Opportunity
                  </CardDescription>
                )}
              </div>
            </div>
          </CardHeader>

          <CardContent className="flex flex-col gap-y-4">
            <div className="w-[80%]">
              <div className="grid grid-cols-[1fr_1fr] gap-5">
                <CardDescription className="font-semibold">
                  Location:
                </CardDescription>
                <CardDescription>{jobPreview.workLocation}</CardDescription>
              </div>
              <div className="grid grid-cols-[1fr_1fr] gap-5">
                <CardDescription className="font-semibold">
                  Work Set-up:
                </CardDescription>
                <CardDescription className="">
                  {jobPreview.workSetup}
                </CardDescription>
              </div>

              <div className="grid grid-cols-[1fr_1fr] gap-5">
                <CardDescription className="font-semibold">
                  Working Schedule:{" "}
                </CardDescription>{" "}
                <CardDescription className="">
                  {jobPreview.workingSchedule}
                </CardDescription>
              </div>

              <div className="grid grid-cols-[1fr_1fr] gap-5">
                <CardDescription className="font-semibold">
                  Working Time:{" "}
                </CardDescription>

                <CardDescription className="">
                  {jobPreview.workingTime}
                </CardDescription>
              </div>

              <div className="grid grid-cols-[1fr_1fr] gap-5">
                <CardDescription className="font-semibold">
                  Days Off:{" "}
                </CardDescription>

                <CardDescription className="">
                  {jobPreview.daysOff}
                </CardDescription>
              </div>

              <div className="grid grid-cols-[1fr_1fr] gap-5">
                <CardDescription className="font-semibold">
                  Required Language:{" "}
                </CardDescription>

                <div className="flex gap-1">
                  {jobPreview.requiredLanguages.map((reqLanguage, index) => (
                    <CardDescription key={reqLanguage.languageName}>
                      {reqLanguage.languageName.trim()}
                      {jobPreview.requiredLanguages.length != index + 1 && ", "}
                    </CardDescription>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-[1fr_1fr] gap-5">
                <CardDescription className="font-semibold">
                  Employment Type:{" "}
                </CardDescription>

                <CardDescription className="">
                  {jobPreview.employmentType}
                </CardDescription>
              </div>

              <div className="grid grid-cols-[1fr_1fr] gap-5">
                <CardDescription className="font-semibold">
                  Salary:{" "}
                </CardDescription>

                <CardDescription>
                  {!jobPreview.monthlySalary.salaryRangeFrom &&
                  !jobPreview.monthlySalary.salaryRangeTo ? (
                    "Negotiable"
                  ) : (
                    <>
                      {formatToCurrency(
                        Number(jobPreview.monthlySalary.salaryRangeFrom),
                        jobPreview.monthlySalary.currency
                      )}
                      {" - "}
                      {formatToCurrency(
                        Number(jobPreview.monthlySalary.salaryRangeTo),
                        jobPreview.monthlySalary.currency
                      )}{" "}
                      monthly
                    </>
                  )}

                  {jobPreview.IsNegotiable == true && " (Negotiable)"}
                </CardDescription>
              </div>
            </div>

            <div className="flex flex-col gap-y-4">
              {/* Qualifications */}
              <div className="flex flex-col gap-y-1">
                <CardDescription className="font-semibold">
                  Qualifications/Requirements:
                </CardDescription>

                {/* <div
                  className="custom-preview flex flex-col w-[70%]"
                  dangerouslySetInnerHTML={{ __html: jobPreview.requirements }}
                ></div> */}
                <BasicTextEditor
                  editorVal={jobPreview.requirements}
                  readonly={true}
                ></BasicTextEditor>
              </div>

              {/* Job Description */}

              <div className="flex flex-col gap-y-1">
                <CardDescription className=" font-semibold">
                  Job Description:
                </CardDescription>

                <BasicTextEditor
                  editorVal={jobPreview.description}
                  readonly={true}
                ></BasicTextEditor>
              </div>

              {/* Benefits */}
              <div className="flex flex-col gap-y-1">
                <CardDescription className=" font-semibold">
                  Benefits:
                </CardDescription>

                <BasicTextEditor
                  editorVal={jobPreview.benefits}
                  readonly={true}
                ></BasicTextEditor>
              </div>

              {/* Hiring Process */}
              <div className="flex flex-col gap-y-1">
                <CardDescription className=" font-semibold">
                  Hiring Process:
                </CardDescription>

                <BasicTextEditor
                  editorVal={jobPreview.hiringProcess}
                  readonly={true}
                ></BasicTextEditor>
              </div>

              {/* Preferred Skills */}
              <CardDescription className=" font-semibold">
                Preferred Skills:
              </CardDescription>

              <div className="flex flex-wrap gap-3 w-[70%]">
                {jobPreview.preferredSkills.map((preferredSkill) => (
                  <Badge variant="outline">{preferredSkill.skillName}</Badge>
                ))}
              </div>

              <CardDescription className=" font-semibold">
                Job Industry Tags:
              </CardDescription>

              <div className="flex flex-wrap gap-3 w-[70%]">
                {jobPreview.jobIndustryTags.map((jobIndustryTag) => (
                  <Badge variant="outline">
                    # {jobIndustryTag.industryName}
                  </Badge>
                ))}
              </div>
            </div>
          </CardContent>

          {/* <CardFooter className="flex justify-end">
        <div className="flex justify-end space-x-3">
          <Button variant="default">Apply</Button>
        </div>
      </CardFooter> */}
        </Card>
        {/* </ScrollArea> */}
      </CardContent>

      <CardFooter className="flex justify-between">
        <Button variant="outline" onClick={onClickBackBtn}>
          <ChevronLeft /> Previous
        </Button>
        <Button onClick={onClickNextBtn}>
          {isExpired ? (
            <>
              Confirm Posting <ChevronRight />
            </>
          ) : (
            <>
              Proceed <ChevronRight />
            </>
          )}
        </Button>
      </CardFooter>
    </div>
  );
};

export default JobPostPreview;
