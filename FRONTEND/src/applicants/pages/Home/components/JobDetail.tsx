import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { daysSincePosted } from "@/helpers/dateFormatter";

import {
  BriefcaseBusiness,
  Building,
  Calendar,
  Clock,
  Coins,
  MapPin,
  SunDim,
  ThumbsUp,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { _applicantJobService } from "@/services/applicant/JobService";
import { Spinner } from "@/components/ui/spinner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatToCurrency } from "@/helpers/currencyFormatter";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { RootState } from "@/redux/store";
import { useSelector } from "react-redux";
import BasicTextEditor from "@/applicants/shared/BasicTextEditor/BasicTextEditor";
import ConfirmationDialogModal from "@/applicants/shared/Dialogs/ConfirmationDialogModal";
import { useState } from "react";
import MembershipBadge from "@/components/MembershipBadges/MembershipBadge";

// const jobDetail = {
//   id: 1,
//   title: "Software Engineer",
//   industry: "Information Technology",
//   description: "Develop and maintain web applications.",
//   detailedDescription:
//     "As a Software Engineer, you will be responsible for developing and maintaining web applications. You will work closely with cross-functional teams to define, design, and ship new features. The role requires strong technical skills, a knack for problem-solving, and an understanding of best practices in software development.",
//   date: "2024-11-11",
//   location: "San Francisco, CA",
//   shift: "Dayshift",
//   salary: "$100,000 - $120,000",
//   employmentType: "Full-time",
//   companyName: "Tech Innovations Inc.",
//   companyLogo:
//     "https://upload.wikimedia.org/wikipedia/commons/f/fa/Apple_logo_black.svg", // Add a real URL for the company logo
// };

type Props = {
  jobIdToView: number | undefined;
  onApplyJob: (jobId: number) => void;
  isPendingMutation: boolean;
  handleSaveJob: (jobId: number) => void;
  handleUnsaveJob: (jobId: number) => void;
};

const JobDetail = ({
  jobIdToView,
  onApplyJob,
  isPendingMutation,
  handleUnsaveJob,
  handleSaveJob,
}: Props) => {
  const { accessToken: authenticated, role } = useSelector(
    (state: RootState) => state.auth
  );

  const [isUnsaveConfirmationModalOpen, setIsUnsaveConfirmationModalOpen] =
    useState(false);
  const {
    data: jobDetail,
    isLoading,
    error,
  } = useQuery({
    queryFn: () => _applicantJobService.getJobDetailById(jobIdToView),
    queryKey: ["jobDetail", jobIdToView],
    enabled: jobIdToView != undefined,
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 5,
  });

  return (
    <div className="hidden lg:block bg-background p-5 rounded-lg shadow-sm border border-border h-fit">
      <h3 className="text-xl font-bold mb-4">Job Details</h3>

      <div>
        {isLoading && (
          <div className="h-full flex flex-col justify-center items-center">
            <div>Loading</div>
            <Spinner size={"large"} />
          </div>
        )}

        {jobDetail && (
          <div className={` p-[2px] rounded-xl mb-4 bg-primary-gradient`}>
            <Card className="bg-active-card relative">
              <Badge
                variant={"emblem"}
                className={cn(
                  jobDetail.company?.companyType === "Hiring Company"
                    ? "bg-yellow-300 text-primary"
                    : "bg-primary text-yellow-300",
                  "w-fit rounded-full text-[10px] py-1 px-2 leading-none h-fit",
                  "absolute -top-[10px] left-6"
                )}
              >
                {jobDetail.company?.companyType === "Hiring Company"
                  ? "Employer"
                  : jobDetail.company?.companyType}
              </Badge>
              <CardHeader className="">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-1">
                    {/* Conditionally render logo with fall back */}
                    {/* <img
                src={jobDetail.company?.name}
                alt={`${jobDetail.company?.name} logo`}
                className="h-10 w- rounded-full mr-2"
              /> */}
                    {!jobDetail.isAdvertisePrivately && (
                      <Avatar
                        // style={{ width: "55px", height: "55px" }}
                        className="h-8 w-8 cursor-pointer relative"
                      >
                        <AvatarImage
                          src={jobDetail.company?.logoUrl}
                          alt="@shadcn"
                          className="w-auto h-auto"
                        />
                        <AvatarFallback className="font-semibold text-sm">
                          {jobDetail.company?.name
                            .split(" ")[0][0]
                            .toUpperCase()}{" "}
                          {jobDetail.company?.name.split(" ")[1] != null
                            ? jobDetail.company?.name
                                .split(" ")[1][0]
                                .toUpperCase()
                            : jobDetail.company?.name
                                .split(" ")[0][1]
                                .toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                    )}

                    <div className="flex flex-col">
                      <CardTitle className="text-lg font-bold">
                        {jobDetail.title}
                      </CardTitle>
                      <CardDescription
                        className={`text-base font-semibold  flex flex-col`}
                      >
                        <div className="flex gap-2 items-center">
                          <p className="hover:underline cursor-pointer">
                            {jobDetail.isAdvertisePrivately
                              ? "Confidential Hiring"
                              : jobDetail.company?.name}
                          </p>
                        </div>
                        <MembershipBadge
                          membershipType={jobDetail.company?.membershipType}
                        />
                      </CardDescription>{" "}
                    </div>
                  </div>

                  {authenticated &&
                  role === "Client" ? null : !jobDetail.isSaved ? (
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="outline"
                            size="icon"
                            disabled={isPendingMutation}
                            aria-label="Bookmark this job"
                            className="hover:scale-110 transition-transform ease-in-out "
                            onClick={() => handleSaveJob(jobDetail.id)}
                          >
                            <ThumbsUp className="h-12 w-12" />
                            <span className="sr-only">Save</span>
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Save</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  ) : (
                    <Button
                      variant="default"
                      size="icon"
                      disabled={isPendingMutation}
                      aria-label="Un bookmark this job"
                      className="hover:scale-110 transition-transform ease-in-out "
                      onClick={() => handleUnsaveJob(jobDetail.id)}
                    >
                      <ThumbsUp className="h-12 w-12" />
                      <span className="sr-only">Remove from Saved</span>
                    </Button>
                  )}
                </div>
              </CardHeader>
              {/* className="md:h-[calc(100vh-270px)] " */}
              <ScrollArea
                // className="max-h-[calc(100vh+85px)]"
                viewportRef={null}
              >
                <CardContent className="max-h-[calc(100vh+85px)]">
                  <div className="grid grid-cols-2 gap-1 mb-1">
                    <div className="flex items-center">
                      <Coins className="mr-2 h-10" />
                      <p className="font-semibold text-sm">
                        {/* {jobDetail.monthlySalaryCurrency &&
                        jobDetail.monthlySalaryRangeFrom &&
                        jobDetail.monthlySalaryRangeTo
                          ? `${formatToCurrency(
                              jobDetail.monthlySalaryRangeFrom,
                              jobDetail.monthlySalaryCurrency,
                            )} - ${formatToCurrency(
                              jobDetail.monthlySalaryRangeTo,
                              jobDetail.monthlySalaryCurrency,
                            )} `
                          : "Salary not provided"} */}
                        {!jobDetail.monthlySalaryRangeFrom &&
                        !jobDetail.monthlySalaryRangeTo ? (
                          "Negotiable"
                        ) : (
                          <>
                            {formatToCurrency(
                              Number(jobDetail.monthlySalaryRangeFrom ?? 0),
                              jobDetail.monthlySalaryCurrency
                            )}
                            {" - "}
                            {formatToCurrency(
                              Number(jobDetail.monthlySalaryRangeTo ?? 0),
                              jobDetail.monthlySalaryCurrency
                            )}{" "}
                            Monthly
                          </>
                        )}{" "}
                        {jobDetail.isNegotiable == true && "(Negotiable)"}
                      </p>
                    </div>

                    <div className="flex items-center">
                      <MapPin className="mr-2 h-10" />
                      <p className="font-semibold text-sm">
                        {jobDetail.workLocation}, {jobDetail.country}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 mb-1">
                    <div className="flex items-center">
                      <Building className="mr-2 h-10" />
                      <p className="font-semibold text-sm">
                        {jobDetail.company?.industry}
                      </p>
                    </div>

                    <div className="flex items-center">
                      <BriefcaseBusiness className="mr-2 h-10" />
                      <p className="font-semibold text-sm">
                        {jobDetail.employmentType}
                      </p>
                    </div>
                  </div>

                  <Separator className="my-2 bg-input" />
                  <div className="grid grid-cols-2 gap-2 mb-1">
                    <div className="flex items-center">
                      <Calendar className="mr-2 h-10" />
                      <p className="font-semibold text-sm">
                        {jobDetail.workingSchedule}
                      </p>
                    </div>

                    <div className="flex items-center">
                      <Clock className="mr-2 h-10" />
                      <p className="font-semibold text-sm">
                        {jobDetail.workingTime}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 mb-1">
                    <div className="flex items-center">
                      <SunDim className="mr-2 h-10" />
                      <p className="font-semibold text-sm">
                        {jobDetail.daysOff}
                      </p>
                    </div>

                    <div className="flex items-center">
                      <BriefcaseBusiness className="mr-2" />
                      <p className="font-semibold text-sm">{jobDetail.setup}</p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <CardDescription className="font-semibold">
                      Required Language/s:{" "}
                    </CardDescription>
                    <div className="flex flex-wrap gap-2 items-center">
                      {jobDetail.requiredLanguages.map((language) => (
                        <Badge
                          key={language.id}
                          className="border border-border"
                        >
                          {language.languageName}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <Separator className="my-4 " />

                  {/* For custom styling in rendering the job description, requirements, benefits and hiring process */}

                  {/* Quaifications */}
                  <CardDescription className="mt-4 font-semibold">
                    Qualifications/Requirements:
                  </CardDescription>

                  <BasicTextEditor
                    readonly
                    className="h-fit"
                    editorVal={jobDetail.requirements}
                  />

                  {/* Job Description */}

                  <Separator className="my-4 " />

                  <CardDescription className=" font-semibold">
                    Job Description:
                  </CardDescription>

                  <BasicTextEditor
                    readonly
                    className="h-fit"
                    editorVal={jobDetail.description}
                  />

                  <Separator className="my-4 " />

                  {/* Benefits */}
                  <CardDescription className="font-semibold">
                    Benefits:
                  </CardDescription>

                  <BasicTextEditor
                    readonly
                    className="h-fit"
                    editorVal={jobDetail.benefits}
                  />

                  <Separator className="my-4 " />

                  {/* Hiring Process */}

                  <CardDescription className=" font-semibold">
                    Hiring Process:
                  </CardDescription>

                  <BasicTextEditor
                    readonly
                    className="h-fit"
                    editorVal={jobDetail.hiringProcess}
                  />

                  <Separator className="my-4 " />

                  <div className="flex flex-col gap-y-1">
                    <CardDescription className=" font-semibold">
                      Preferred Skills:
                    </CardDescription>

                    <div className="flex flex-wrap gap-x-2 items-center">
                      {jobDetail.preferredSkills.map((pSkill) => (
                        <Badge variant={"outline"}>{pSkill.skillName}</Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </ScrollArea>
              <CardFooter className="flex justify-between items-end mt-4">
                <CardDescription className="font-semibold italic">
                  Posted {daysSincePosted(jobDetail.createDate)}
                </CardDescription>
                <div className="flex justify-end space-x-3">
                  {!jobDetail.hasApplied ? (
                    <Button
                      size={"sm"}
                      // className="bg-primary-btn-gradient border border-gray-500"
                      onClick={() => onApplyJob(jobDetail.id)}
                    >
                      Apply
                    </Button>
                  ) : (
                    <Button
                      size={"sm"}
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
          </div>
        )}
      </div>
      <ConfirmationDialogModal
        title={"Unsave Job"}
        description={"Are you sure you want to unsave this job?"}
        isOpen={isUnsaveConfirmationModalOpen}
        onOpenChange={setIsUnsaveConfirmationModalOpen}
        onConfirm={() => handleUnsaveJob(jobIdToView!)}
        confirmationText={"Unsave Job"}
      />
    </div>
  );
};

export default JobDetail;
