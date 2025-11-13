import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Dialog, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { daysSincePosted, formatDate } from "@/helpers/dateFormatter";

import { DialogContent } from "@/components/ui/dialog";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { _applicantJobService } from "@/services/applicant/JobService";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { formatToCurrency } from "@/helpers/currencyFormatter";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Spinner } from "@/components/ui/spinner";
import BasicTextEditor from "../BasicTextEditor/BasicTextEditor";
import { cn } from "@/lib/utils";
import { useNavigate } from "react-router-dom";
import MembershipBadge from "@/components/MembershipBadges/MembershipBadge";

type Props = {
  isOpen: boolean;
  jobIdToView: number | null;
  onApplyJob?: (jobId: number) => void;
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
  const navigate = useNavigate();
  const {
    data: jobDetail,
    isLoading,
    error,
  } = useQuery({
    queryFn: () => _applicantJobService.getJobDetailById(jobIdToView!),
    queryKey: ["jobDetail", jobIdToView],
    refetchOnWindowFocus: false,
    enabled: jobIdToView != null,
    staleTime: 1000 * 60 * 5,
  });

  const handleApplyJob = (jobId: number) => {
    if (onApplyJob) {
      onApplyJob(jobId);
    }
  };

  // Get the role of the current user viewing the job detail from redux store
  const userRole = useSelector((state: RootState) => state.auth.role);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[370px] md:max-w-2xl h-[calc(100vh-80px)] md:h-[calc(100vh-30px)] bg-secondary md:p-5 md:pr-0 p-3 rounded">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">Job Details</DialogTitle>
        </DialogHeader>
        <ScrollArea
          className="md:h-[calc(100vh-130px)] md:pr-5"
          viewportRef={null}
        >
          {/* For custom styling in rendering the job description, requirements, benefits and hiring process */}

          {isLoading && (
            <div className="">
              <Card className="rounded h-[calc(100vh-220px)] bg-background p-4">
                <div className="h-full flex flex-col justify-center items-center">
                  <div>Loading</div>
                  <Spinner size={"large"} />
                </div>
              </Card>
            </div>
          )}

          {jobDetail && (
            <div className="pt-4">
              <Card className="relative">
                <CardContent>
                  <Badge
                    variant={"emblem"}
                    className={cn(
                      jobDetail.company?.companyType === "Hiring Company"
                        ? "bg-yellow-300 text-primary"
                        : "bg-primary text-yellow-300",
                      "w-fit rounded-full text-[10px] py-1 px-2 leading-none h-fit",
                      "absolute -top-[10px] left-6",
                    )}
                  >
                    {jobDetail.company?.companyType === "Hiring Company"
                      ? "Employer"
                      : jobDetail.company?.companyType}
                  </Badge>
                  <CardHeader>
                    <div className="flex flex-col md:flex-row justify-between items-start gap-2">
                      <div className="flex items-center gap-2">
                        {/* <img
                src={job.companyLogo}
                alt={`${jobDetail.companyLogo} logo`}
                className="h-8 w-8 rounded-full mr-2"
              /> */}
                        {!jobDetail.isAdvertisePrivately && (
                          <Avatar
                            // style={{ width: "55px", height: "55px" }}
                            className="h-10 w-10 cursor-pointer relative"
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
                          <CardDescription className="text-lg font-bold">
                            {jobDetail.title}
                          </CardDescription>
                          <CardDescription
                            className={`text-base font-semibold  flex flex-col`}
                            onClick={() => {
                              if (jobDetail.isAdvertisePrivately) return;
                              navigate(`/companies/${jobDetail.company?.id}`);
                            }}
                          >
                            <p className="hover:underline cursor-pointer">
                              {jobDetail.isAdvertisePrivately
                                ? "Confidential Hiring"
                                : jobDetail.company?.name}
                            </p>
                            <MembershipBadge
                              membershipType={jobDetail.company?.membershipType}
                            />
                          </CardDescription>{" "}
                        </div>
                      </div>
                      {/* <div className="flex flex-col">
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
                  </div> */}

                      <div className="flex flex-col gap-y-1 min-w-fit">
                        <CardDescription>
                          Date Posted:{" "}
                          {jobDetail &&
                            formatDate(new Date(jobDetail?.createDate))}
                        </CardDescription>

                        <CardDescription className="text-right">
                          {jobDetail && daysSincePosted(jobDetail.createDate)}
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div>
                      <div className="flex justify-between items-center">
                        <CardDescription className="">
                          <span className="font-semibold">Location:</span>{" "}
                          {jobDetail?.workLocation}
                        </CardDescription>
                      </div>

                      <CardDescription className="">
                        <span className="font-semibold">Work Set-up: </span>{" "}
                        {jobDetail?.setup}
                      </CardDescription>

                      <CardDescription className="">
                        <span className="font-semibold">
                          Working Schedule:{" "}
                        </span>{" "}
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
                        <span className="font-semibold">
                          Required Language:{" "}
                        </span>
                        {jobDetail.requiredLanguages
                          .map((rl) => rl.languageName.trim())
                          .join(", ")
                          .trim()}
                      </CardDescription>

                      <CardDescription className="">
                        <span className="font-semibold">Employment Type: </span>
                        {jobDetail?.employmentType}
                      </CardDescription>

                      <CardDescription className="">
                        <span className="font-semibold">Salary: </span>
                        {/* {jobDetail.monthlySalaryCurrency &&
                        jobDetail.monthlySalaryRangeFrom &&
                        jobDetail.monthlySalaryRangeTo
                          ? `${formatToCurrency(
                              jobDetail.monthlySalaryRangeFrom,
                              jobDetail.monthlySalaryCurrency
                            )} - ${formatToCurrency(
                              jobDetail.monthlySalaryRangeTo,
                              jobDetail.monthlySalaryCurrency
                            )} monthly`
                          : null} */}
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

                        {jobDetail && (
                          <BasicTextEditor
                            className="text-sm"
                            readonly={true}
                            editorVal={jobDetail.requirements}
                          />
                        )}
                        {/* <div */}
                        {/*   className="custom-preview flex flex-col md:w-[70%]" */}
                        {/*   dangerouslySetInnerHTML={{ */}
                        {/*     __html: jobDetail ? jobDetail.requirements : "", */}
                        {/*   }} */}
                        {/* ></div> */}
                      </div>

                      {/* Job Description */}

                      <div className="flex flex-col gap-y-1">
                        <CardDescription className=" font-semibold">
                          Job Description:
                        </CardDescription>

                        {jobDetail && (
                          <BasicTextEditor
                            className="text-sm"
                            readonly={true}
                            editorVal={jobDetail.description}
                          />
                        )}
                        {/* <div */}
                        {/*   className="custom-preview flex flex-col md:w-[70%]" */}
                        {/*   dangerouslySetInnerHTML={{ */}
                        {/*     __html: jobDetail ? jobDetail.description : "", */}
                        {/*   }} */}
                        {/* ></div> */}
                      </div>

                      {/* Benefits */}
                      <div className="flex flex-col gap-y-1">
                        <CardDescription className=" font-semibold">
                          Benefits:
                        </CardDescription>

                        {jobDetail && (
                          <BasicTextEditor
                            className="text-sm"
                            readonly={true}
                            editorVal={jobDetail.benefits}
                          />
                        )}
                        {/* <div */}
                        {/*   className="custom-preview flex flex-col md:w-[70%]" */}
                        {/*   dangerouslySetInnerHTML={{ */}
                        {/*     __html: jobDetail ? jobDetail.benefits : "", */}
                        {/*   }} */}
                        {/* ></div> */}
                      </div>

                      {/* Hiring Process */}
                      <div className="flex flex-col gap-y-1">
                        <CardDescription className=" font-semibold">
                          Hiring Process:
                        </CardDescription>

                        {jobDetail && (
                          <BasicTextEditor
                            className="text-sm"
                            readonly={true}
                            editorVal={jobDetail.hiringProcess}
                          />
                        )}
                        {/* <div */}
                        {/*   className="custom-preview flex flex-col md:w-[70%]" */}
                        {/*   dangerouslySetInnerHTML={{ */}
                        {/*     __html: jobDetail ? jobDetail.hiringProcess : "", */}
                        {/*   }} */}
                        {/* ></div> */}
                      </div>

                      {/* Preferred Skills */}
                      <CardDescription className=" font-semibold">
                        Preferred Skills:
                      </CardDescription>

                      <div className="flex flex-wrap gap-3 md:w-[70%]">
                        {jobDetail?.preferredSkills.map((preferredSkill) => (
                          <Badge key={preferredSkill.id} variant="outline">
                            {preferredSkill.skillName}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="flex justify-end">
                    {userRole === "Applicant" && (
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
                    )}
                  </CardFooter>
                </CardContent>
              </Card>
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

export default JobDetailDialog;
