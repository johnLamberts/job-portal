import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { daysSincePosted } from "@/helpers/dateFormatter";
import {
  Building,
  Coins,
  MapPin,
  MessageSquareText,
  ThumbsUp,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import { IJobResponse } from "@/models/applicantModels/IJob";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { AvatarImage } from "@radix-ui/react-avatar";
import { formatToCurrency } from "@/helpers/currencyFormatter";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { RootState } from "@/redux/store";
import { useSelector } from "react-redux";
import BasicTextEditor from "@/applicants/shared/BasicTextEditor/BasicTextEditor";
import { useState } from "react";
import ConfirmationDialogModal from "@/applicants/shared/Dialogs/ConfirmationDialogModal";
import MembershipBadge from "@/components/MembershipBadges/MembershipBadge";

type Props = {
  job: IJobResponse;
  selectedJobId: number | null | undefined;
  onOpenApplyDialog: (jobIdToApply: number) => void;
  onViewJobDetail: (selectedJob: IJobResponse) => void;
  isPendingMutation: boolean;
  handleSaveJob: (jobId: number) => void;
  handleUnsaveJob: (jobId: number) => void;
};

const JobCard = ({
  job,
  selectedJobId,
  onOpenApplyDialog,
  onViewJobDetail,
  isPendingMutation,
  handleUnsaveJob,
  handleSaveJob,
}: Partial<Props>) => {
  const navigate = useNavigate();
  const { accessToken: authenticated, role } = useSelector(
    (state: RootState) => state.auth
  );
  const [isUnsaveConfirmationModalOpen, setIsUnsaveConfirmationModalOpen] =
    useState(false);

  const handleCardClick = () => {
    onViewJobDetail?.(job!);
  };

  const handleOpenApplyDialog = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    onOpenApplyDialog?.(job?.id!);
  };

  console.log("jos: ", job);
  return (
    <div className={`pt-2 p-[2px] rounded-xl mb-4 h-fit `}>
      {" "}
      <Card
        key={job?.id!}
        onClick={handleCardClick}
        className={`relative ${
          job?.id! === selectedJobId
            ? "bg-active-card shadow-md shadow-primary"
            : "bg-card"
        } text-foreground hover:cursor-pointer hover:border-primary hover:shadow-md hover:shadow-primary transition-shadow duration-200 space-y-3`}
      >
        <Badge
          variant={"emblem"}
          className={cn(
            job?.company?.companyType === "Hiring Company"
              ? "bg-yellow-300 text-primary"
              : "bg-primary text-yellow-300",
            "w-fit rounded-full text-[10px] py-1 px-2 leading-none h-fit",
            "absolute -top-[10px] left-6"
          )}
        >
          {job?.company?.companyType === "Hiring Company"
            ? "Employer"
            : job?.company?.companyType}
        </Badge>
        <CardContent className="py-3 px-3 space-y-3">
          <section className="flex justify-between items-start">
            <div className="flex items-center gap-1">
              {/* <img
                src={job.companyLogo}
                alt={`${jobDetail.companyLogo} logo`}
                className="h-8 w-8 rounded-full mr-2"
              /> */}
              {!job?.isAdvertisePrivately && (
                <Avatar
                  // style={{ width: "55px", height: "55px" }}
                  className="h-8 w-8 cursor-pointer relative"
                >
                  <AvatarImage
                    src={job?.company?.logoUrl}
                    alt="@shadcn"
                    className="w-auto h-auto"
                  />
                  <AvatarFallback className="font-semibold text-sm">
                    {job?.company?.name.split(" ")[0][0].toUpperCase()}{" "}
                    {job?.company?.name.split(" ")[1] != null
                      ? job?.company?.name.split(" ")[1][0].toUpperCase()
                      : job?.company?.name.split(" ")[0][1].toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              )}

              <div className="flex flex-col">
                <CardDescription className="text-lg font-bold">
                  {job?.title}
                </CardDescription>

                <CardDescription
                  className={`text-base font-semibold flex flex-col`}
                  onClick={(e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    if (job?.isAdvertisePrivately) return;
                    navigate(`/companies/${job?.company?.id}`);
                  }}
                >
                  <div className="flex gap-2 items-center">
                    <p className="hover:underline cursor-pointer">
                      {job?.isAdvertisePrivately
                        ? "Confidential Hiring"
                        : job?.company?.name}
                    </p>
                  </div>
                  <MembershipBadge
                    membershipType={job?.company?.membershipType}
                  />
                </CardDescription>
              </div>
            </div>

            {authenticated && role === "Client" ? null : !job?.isSaved ? (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="outline"
                      disabled={isPendingMutation}
                      size="icon"
                      aria-label="Bookmark this job"
                      className="hover:scale-110 transition-transform ease-in-out "
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSaveJob?.(job?.id!);
                      }}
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
                onClick={() => {
                  setIsUnsaveConfirmationModalOpen(true);
                }}
              >
                <ThumbsUp className="h-12 w-12" />
                <span className="sr-only">Remove from Saved</span>
              </Button>
            )}
          </section>

          <div className="space-y-3">
            <section className="grid grid-cols-2">
              <div className="flex items-center ">
                <Coins className="mr-2 h-8" />
                <p className="font-semibold text-sm">
                  {/* {job.monthlysalarycurrency &&
                  job.monthlysalaryrangefrom &&
                  job.monthlysalaryrangeto
                    ? `${formattocurrency(
                        job.monthlysalaryrangefrom,
                        job.monthlysalarycurrency,
                      )} - ${formattocurrency(
                        job.monthlysalaryrangeto,
                        job.monthlysalarycurrency,
                      )} `
                    : "salary not provided"} */}
                  {!job?.monthlySalaryRangeFrom &&
                  !job?.monthlySalaryRangeTo ? (
                    "Salary is negotiable"
                  ) : (
                    <>
                      {formatToCurrency(
                        Number(job?.monthlySalaryRangeFrom ?? 0),
                        job?.monthlySalaryCurrency
                      )}
                      {" - "}
                      {formatToCurrency(
                        Number(job?.monthlySalaryRangeTo ?? 0),
                        job?.monthlySalaryCurrency
                      )}{" "}
                      Monthly
                    </>
                  )}{" "}
                  {job?.isNegotiable == true && "(Negotiable)"}
                </p>
              </div>
              <div className="flex items-center ">
                <MapPin className="mr-2 h-8" />
                <p className="font-semibold text-sm">
                  {job?.workLocation}, {job?.country}
                </p>
              </div>
              <div className="flex items-center ">
                <MessageSquareText className="mr-2 h-8" />
                <p className="font-semibold text-sm text-wrap">
                  {job?.requiredLanguages
                    .map((job) => job.languageName.trim())
                    .join(", ")
                    .trim()}
                </p>
              </div>
              <div className="flex items-center ">
                <Building className="mr-2 h-8" />
                <p className="font-semibold text-sm">
                  {job?.company?.industry}
                </p>
              </div>
            </section>
            {/* <CardDescription className={`font-semibold line-clamp-4`}>
              {job?.description}
            </CardDescription> */}
            {/* <CardDescription */}
            {/*   className="custom-preview line-clamp-5 overflow-hidden text-ellipsis" */}
            {/*   dangerouslySetInnerHTML={{ */}
            {/*     __html: job?.description ? job?.description : "", */}
            {/*   }} */}
            <BasicTextEditor
              readonly
              className="h-fit overflow-hidden leading-loose line-clamp-5 text-ellipsis "
              editorVal={job?.description as any}
            />
            {/* /> */}
          </div>
        </CardContent>

        <CardFooter className="px-3 flex justify-between items-end">
          <div>
            <CardDescription
              className={`${
                job?.id === 1
                  ? "text-primary-foreground"
                  : "text-muted-foreground"
              } italic font-semibold`}
            >
              Posted: {daysSincePosted(job?.createDate as any)}
            </CardDescription>
          </div>
          <div className="flex gap-3">
            <Button
              // variant={`${
              //   job?.id === 1 ? "secondary" : "outline"
              // }`}
              variant="outline"
              size={"sm"}
              className={`${
                job?.id === 1
                // ? "bg-neutral-50 border border-border text-primary-foreground"
                // : ""
              }`}
            >
              View
            </Button>

            {authenticated && role === "Client" ? null : !job?.hasApplied ? (
              <Button
                size={"sm"}
                // className="bg-primary-btn-gradient border border-gray-500"
                onClick={(e) => {
                  e.stopPropagation();
                  handleOpenApplyDialog(e);
                }}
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
      <ConfirmationDialogModal
        title={"Unsave Job"}
        description={"Are you sure you want to unsave this job?"}
        isOpen={isUnsaveConfirmationModalOpen}
        onOpenChange={setIsUnsaveConfirmationModalOpen}
        onConfirm={() => handleUnsaveJob?.(job?.id!)}
        confirmationText={"Unsave Job"}
      />
    </div>
  );
};

export default JobCard;
