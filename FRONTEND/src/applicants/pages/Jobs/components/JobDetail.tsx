import BasicTextEditor from "@/applicants/shared/BasicTextEditor/BasicTextEditor";
import ConfirmationDialogModal from "@/applicants/shared/Dialogs/ConfirmationDialogModal";
import MembershipBadge from "@/components/MembershipBadges/MembershipBadge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { formatToCurrency } from "@/helpers/currencyFormatter";
import { daysSincePosted } from "@/helpers/dateFormatter";
import { cn } from "@/lib/utils";
import { IJobDetailResponse } from "@/models/applicantModels/IJob";
import { RootState } from "@/redux/store";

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
import { ComponentProps, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

type Props = ComponentProps<"div"> & {
  jobDetail: IJobDetailResponse;
  onApply: (jobId: number) => void;
  isPendingMutation: boolean;
  handleSaveJob: (jobId: number) => void;
  handleUnsaveJob: (jobId: number) => void;
};

const JobDetail = ({
  jobDetail,
  onApply,
  isPendingMutation,
  handleSaveJob,
  handleUnsaveJob,
  ...rest
}: Props) => {
  const { accessToken: authenticated, role } = useSelector(
    (state: RootState) => state.auth
  );
  const [isUnsaveConfirmationModalOpen, setIsUnsaveConfirmationModalOpen] =
    useState(false);
  const navigate = useNavigate();

  const handleOpenApplyDialog = (jobId: number) => {
    onApply(jobId);
  };

  return (
    <div {...rest}>
      {jobDetail && (
        <Card className="h-full bg-active-card relative">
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
                {/* <img
                src={job.companyLogo}
                alt={`${jobDetail.companyLogo} logo`}
                className="h-8 w-8 rounded-full mr-2"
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
                      {jobDetail.company?.name.split(" ")[0][0].toUpperCase()}{" "}
                      {jobDetail.company?.name.split(" ")[1] != null
                        ? jobDetail.company?.name.split(" ")[1][0].toUpperCase()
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
                    className={`text-base font-semibold`}
                    onClick={() => {
                      if (jobDetail.isAdvertisePrivately) return;
                      navigate(`/companies/${jobDetail.company?.id}`);
                    }}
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
                  </CardDescription>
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
                  onClick={() => setIsUnsaveConfirmationModalOpen(true)}
                >
                  <ThumbsUp className="h-12 w-12" />
                  <span className="sr-only">Remove from Saved</span>
                </Button>
              )}
            </div>
          </CardHeader>
          <ScrollArea className="h-[80%] " viewportRef={null}>
            <CardContent>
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
                      "Salary is negotiable"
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
                    {jobDetail.isNegotiable == true && <span className="italic">(Negotiable)</span>}
                  </p>
                </div>

                <div className="flex items-center">
                  <MapPin className="mr-2 h-10" />
                  <p className="font-semibold text-sm">
                    {`${jobDetail.workLocation}, ${jobDetail.country}`}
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
                  <p className="font-semibold text-sm">{jobDetail.daysOff}</p>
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
                    <Badge key={language.id} className="border border-border">
                      {language.languageName}
                    </Badge>
                  ))}
                </div>
              </div>

              <Separator className="my-4 " />

              {/* Quaifications */}
              <CardDescription className="mt-4 font-semibold">
                Qualifications/Requirements:
              </CardDescription>

              <BasicTextEditor readonly editorVal={jobDetail.requirements} />

              {/* Job Description */}

              <Separator className="my-4 " />

              <CardDescription className=" font-semibold">
                Job Description:
              </CardDescription>

              <BasicTextEditor readonly editorVal={jobDetail.description} />

              <Separator className="my-4 " />

              {/* Benefits */}
              <CardDescription className="font-semibold">
                Benefits:
              </CardDescription>

              <BasicTextEditor readonly editorVal={jobDetail.benefits} />

              <Separator className="my-4 " />

              {/* Hiring Process */}

              <CardDescription className=" font-semibold">
                Hiring Process:
              </CardDescription>

              <BasicTextEditor readonly editorVal={jobDetail.hiringProcess} />

              <Separator className="my-4 " />

              {/* Hiring Process */}

              <div className="flex flex-col gap-y-1">
                <CardDescription className=" font-semibold">
                  Preferred Skills:
                </CardDescription>

                <div className="flex flex-wrap gap-x-2 items-center">
                  {jobDetail.preferredSkills.map((pSkill) => (
                    <Badge variant={"secondary"}>{pSkill.skillName}</Badge>
                  ))}
                </div>
              </div>
            </CardContent>

            <CardFooter className="flex justify-between items-end">
              <CardDescription className="font-semibold italic">
                Posted {daysSincePosted(jobDetail.createDate)}
              </CardDescription>
              <div className="flex justify-end space-x-3">
                {authenticated &&
                role === "Client" ? null : !jobDetail.hasApplied ? (
                  <Button
                    size={"sm"}
                    onClick={() => handleOpenApplyDialog(jobDetail.id)}
                  >
                    Apply
                  </Button>
                ) : (
                  <Button size={"sm"} variant={"outline"} disabled>
                    Applied
                  </Button>
                )}
              </div>
            </CardFooter>
          </ScrollArea>
        </Card>
      )}
      <ConfirmationDialogModal
        title={"Unsave Job"}
        description={"Are you sure you want to unsave this job?"}
        isOpen={isUnsaveConfirmationModalOpen}
        onOpenChange={setIsUnsaveConfirmationModalOpen}
        onConfirm={() => handleUnsaveJob(jobDetail.id)}
        confirmationText={"Unsave Job"}
      />
    </div>
  );
};

export default JobDetail;
