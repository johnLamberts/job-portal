import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Dialog, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { daysSincePosted, formatDate } from "@/helpers/dateFormatter";

import { DialogContent } from "@/components/ui/dialog";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { _applicantJobService } from "@/services/applicant/JobService";
import { formatToCurrency } from "@/helpers/currencyFormatter";

type Props = {
  isOpen: boolean;
  jobIdToView: number | null;
  onApplyJob: (jobId: number) => void;
  onOpenChange: (open: boolean) => void;
  onViewAppliedApplicant?: () => void;
};

const mockJobDetail = {
  id: 1,
  title: "Software Engineer",
  description: "Develop and maintain web applications.",
  detailedDescription:
    "As a Software Engineer, you will be responsible for developing and maintaining web applications. You will work closely with cross-functional teams to define, design, and ship new features. The role requires strong technical skills, a knack for problem-solving, and an understanding of best practices in software development.",
  date: "2024-11-11",
  location: "San Francisco, CA",
  salary: "$100,000 - $120,000",
  employmentType: "Full-time",
  companyName: "Tech Innovations Inc.",
  companyLogo:
    "https://upload.wikimedia.org/wikipedia/commons/f/fa/Apple_logo_black.svg", // Add a real URL for the company logo
};

const JobDetailDialog = ({
  isOpen,
  onOpenChange,
  jobIdToView,
  onApplyJob,
  onViewAppliedApplicant,
}: Props) => {
  const {
    data: jobDetail,
    isLoading,
    error,
  } = useQuery({
    queryFn: () => _applicantJobService.getJobDetailById(jobIdToView),
    queryKey: ["jobDetail", jobIdToView],
    refetchOnWindowFocus: false,
    enabled: jobIdToView != null,
    staleTime: 1000 * 60 * 5,
  });

  const handleApplyJob = (jobId: number) => {
    onApplyJob(jobId);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl h-[calc(100vh-30px)] bg-secondary p-5 pr-0 rounded">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">Job Details</DialogTitle>
        </DialogHeader>
        <ScrollArea
          className="md:h-[calc(100vh-130px)] pr-5"
          viewportRef={null}
        >
          {/* For custom styling in rendering the job description, requirements, benefits and hiring process */}
          <style>
            {`
            .custom-preview h1 {
                font-size: 1.5rem;
            }
            .custom-preview h4 {
                font-size: 14px;
            }
            .custom-preview p {
                color: #374151;
                font-size: 14px;
            }
            .custom-preview ul {
                margin-left: 20px;
                list-style-type: disc;
            }
            .custom-preview ol {
                margin-left: 20px;
                list-style-type: decimal;
            }

            .custom-preview li{
                font-size: 14px;
            }
            .custom-preview b {
                font-weight: 500; /* Corrected for semi-bold */
            }
            .custom-preview i {
                font-style: italic;
            }
            `}
          </style>

          {jobDetail && (
            <Card className="">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div className="flex flex-col">
                    <CardTitle className="text-xl font-bold">
                      {jobDetail?.title}
                    </CardTitle>
                    <div className="flex items-center">
                      <img
                        src={mockJobDetail?.companyLogo}
                        alt={`${mockJobDetail.companyLogo} logo`}
                        className="h-5 w-5 rounded-full mr-2"
                      />
                      <div className="">
                        <CardDescription className="text-base text-muted-foreground font-semibold hover:underline cursor-pointer">
                          {jobDetail?.company?.name}
                        </CardDescription>
                      </div>
                    </div>
                  </div>
                  <CardDescription>
                    Date Posted:{" "}
                    {jobDetail && formatDate(new Date(jobDetail?.createDate))}
                  </CardDescription>
                </div>
              </CardHeader>

              <CardContent>
                <div>
                  <div className="flex justify-between items-center">
                    <CardDescription className="">
                      <span className="font-semibold">Location:</span>{" "}
                      {jobDetail?.workLocation}
                    </CardDescription>
                    <CardDescription>
                      {daysSincePosted(jobDetail.createDate)}
                    </CardDescription>
                  </div>

                  <CardDescription className="">
                    <span className="font-semibold">Work Set-up: </span>{" "}
                    {jobDetail?.setup}
                  </CardDescription>

                  <CardDescription className="">
                    <span className="font-semibold">Working Schedule: </span>{" "}
                    {jobDetail?.workingSchedule}
                  </CardDescription>

                  <CardDescription className="">
                    <span className="font-semibold">Working Time: </span>
                    {jobDetail?.workingTime}
                  </CardDescription>

                  <CardDescription className="">
                    <span className="font-semibold">Days Off: </span>
                    {jobDetail?.daysOff}
                  </CardDescription>

                  <CardDescription className="">
                    <span className="font-semibold">Required Language: </span>
                    {jobDetail?.requiredLanguages.map((reqLanguage) => (
                      <p key={reqLanguage.languageName}>
                        {reqLanguage.languageName},{" "}
                      </p>
                    ))}
                  </CardDescription>

                  <CardDescription className="">
                    <span className="font-semibold">Employment Type: </span>
                    {jobDetail?.employmentType}
                  </CardDescription>

                  {/* <CardDescription className="">
                    <span className="font-semibold">Salary: </span>
                    {jobDetail?.monthlySalaryCurrency}{" "}
                    {jobDetail?.monthlySalaryRangeFrom} -{" "}
                    {jobDetail?.monthlySalaryRangeFrom}
                    Monthly
                  </CardDescription> */}
                  <CardDescription>
                    {!jobDetail.monthlySalaryRangeFrom &&
                    !jobDetail.monthlySalaryRangeTo ? (
                      "Negotiable"
                    ) : (
                      <>
                        {formatToCurrency(
                          Number(jobDetail.monthlySalaryRangeFrom ?? 0),
                          jobDetail.monthlySalaryCurrency,
                        )}
                        {" - "}
                        {formatToCurrency(
                          Number(jobDetail.monthlySalaryRangeTo ?? 0),
                          jobDetail.monthlySalaryCurrency,
                        )}{" "}
                        Monthly
                      </>
                    )}
                  </CardDescription>
                </div>

                <div className="flex flex-col gap-y-4">
                  {/* Qualifications */}
                  <div className="flex flex-col gap-y-1">
                    <CardDescription className="font-semibold">
                      Qualifications/Requirements:
                    </CardDescription>

                    <div
                      className="custom-preview flex flex-col w-[70%]"
                      dangerouslySetInnerHTML={{
                        __html: jobDetail ? jobDetail.requirements : "",
                      }}
                    ></div>
                  </div>

                  {/* Job Description */}

                  <div className="flex flex-col gap-y-1">
                    <CardDescription className=" font-semibold">
                      Job Description:
                    </CardDescription>

                    <div
                      className="custom-preview flex flex-col w-[70%]"
                      dangerouslySetInnerHTML={{
                        __html: jobDetail ? jobDetail.description : "",
                      }}
                    ></div>
                  </div>

                  {/* Benefits */}
                  <div className="flex flex-col gap-y-1">
                    <CardDescription className=" font-semibold">
                      Benefits:
                    </CardDescription>

                    <div
                      className="custom-preview flex flex-col w-[70%]"
                      dangerouslySetInnerHTML={{
                        __html: jobDetail ? jobDetail.benefits : "",
                      }}
                    ></div>
                  </div>

                  {/* Hiring Process */}
                  <div className="flex flex-col gap-y-1">
                    <CardDescription className=" font-semibold">
                      Hiring Process:
                    </CardDescription>

                    <div
                      className="custom-preview flex flex-col w-[70%]"
                      dangerouslySetInnerHTML={{
                        __html: jobDetail ? jobDetail.hiringProcess : "",
                      }}
                    ></div>
                  </div>

                  {/* Preferred Skills */}
                  <CardDescription className=" font-semibold">
                    Preferred Skills:
                  </CardDescription>

                  <div className="flex flex-wrap gap-3 w-[70%]">
                    {jobDetail?.preferredSkills.map((preferredSkill) => (
                      <Badge variant="outline">
                        {preferredSkill.skillName}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>

              <CardFooter className="flex justify-end">
                <div className="flex justify-end space-x-3">
                  {!jobDetail.hasApplied ? (
                    <Button
                      // className="bg-primary-btn-gradient border border-gray-500"
                      onClick={() => {
                        handleApplyJob(jobDetail.id);
                      }}
                    >
                      Apply
                    </Button>
                  ) : (
                    <Button
                      // className="bg-primary-btn-gradient border border-gray-500"
                      variant={"outline"}
                      disabled
                    >
                      Applied
                    </Button>
                  )}
                </div>
              </CardFooter>
            </Card>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

export default JobDetailDialog;
