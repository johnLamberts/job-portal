import { Button } from "@/components/ui/button";
import { CardFooter, Card, CardContent, CardHeader } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { IJobResponse } from "@/models/clientModels/Job/IJobResponse";
import { MapPin, ThumbsUp, BriefcaseBusiness, Languages, Calendar, Clock } from "lucide-react";
import { memo, useMemo } from "react";

const JobCard = memo(({
  job,
  jobColor,
  isDesktop,
  authenticated,
  role,
  onSave,
  onUnsave,
  onView,
  onApply,
  isSaving,
}: {
  job: IJobResponse;
  jobColor: string;
  isDesktop: boolean;
  authenticated: boolean;
  role: string;
  onSave: (jobId: number) => void;
  onUnsave: (jobId: number) => void;
  onView: (jobId: number) => void;
  onApply: (jobId: number) => void;
  isSaving: boolean;
}) => {
  const formattedSalaryFrom = useMemo(
    () => 
      job.monthlySalaryRangeFrom
        ? Number(job.monthlySalaryRangeFrom).toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })
        : null,
    [job.monthlySalaryRangeFrom]
  );

  const formattedSalaryTo = useMemo(
    () =>
      job.monthlySalaryRangeTo
        ? Number(job.monthlySalaryRangeTo).toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })
        : null,
    [job.monthlySalaryRangeTo]
  );

  const languages = useMemo(
    () =>
      job?.requiredLanguages
        ?.map((lang) => lang.languageName.trim())
        .join(", ") || "",
    [job.requiredLanguages]
  );

  return (
    <Card className="bg-card hover:shadow-primary hover:shadow-md transition-shadow duration-200 relative md:h-96 h-96">
      <CardContent className="p-4 space-y-4 h-fit">
        <CardHeader className={cn(jobColor, "h-24")}>
          <h2 className="scroll-m-20 text-lg font-bold tracking-tight flex justify-between">
            <div>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <p className="overflow-hidden text-ellipsis line-clamp-1 max-w-48">
                      {job.title}
                    </p>
                  </TooltipTrigger>
                  <TooltipContent>{job.title}</TooltipContent>
                </Tooltip>
              </TooltipProvider>
              <h3 className="flex items-center gap-1 p-0 scroll-m-20 text-lg font-semibold tracking-tight">
                <MapPin />
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <p className="overflow-hidden text-ellipsis line-clamp-1 max-w-52">
                        {job.country}
                      </p>
                    </TooltipTrigger>
                    <TooltipContent>{job.country}</TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </h3>
            </div>
            <div>
              {authenticated && role === "Client" ? null : job.isSaved ? (
                <Button
                  variant="default"
                  size="icon"
                  disabled={isSaving}
                  aria-label="Remove this job from bookmark"
                  onClick={() => onUnsave(job.id)}
                >
                  <ThumbsUp className="h-12 w-12" />
                  <span className="sr-only">Bookmark</span>
                </Button>
              ) : (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="outline"
                        size="icon"
                        disabled={isSaving}
                        aria-label="Bookmark this job"
                        onClick={() => onSave(job.id)}
                      >
                        <ThumbsUp className="h-12 w-12" />
                        <span className="sr-only">Bookmark</span>
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Save</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}
            </div>
          </h2>
        </CardHeader>
        <ScrollArea className="h-40" viewportRef={null}>
          <h4 className="scroll-m-20 text-normal font-semibold">
            {!formattedSalaryFrom && !formattedSalaryTo ? (
              "Salary is negotiable"
            ) : (
              <>
                {formattedSalaryFrom} - {formattedSalaryTo}{" "}
                {job.monthlySalaryCurrency}
              </>
            )}
          </h4>
          <ul className="list-none space-y-1 grid grid-cols-1 text-sm">
            <li className="flex items-center gap-1">{job.setup}</li>
            <li className="flex items-center gap-1">
              <BriefcaseBusiness />
              {job.employmentType}
            </li>
            <li className="flex items-center gap-1">
              <Languages />
              <span>{languages}</span>
            </li>
            <li className="flex items-center gap-1">
              <Calendar />
              {job.workingSchedule}
            </li>
            <li className="flex items-center gap-1">
              <Clock />
              {job.workingTime}
            </li>
          </ul>
        </ScrollArea>
      </CardContent>

      <CardFooter className="absolute bottom-0 w-full">
        <div className="w-full flex justify-center gap-2">
          <Button
            variant="outline"
            onClick={() => onView(job.id)}
            size={isDesktop ? "default" : "sm"}
          >
            View
          </Button>
          {authenticated && role === "Client" ? null : !job.hasApplied ? (
            <Button
              onClick={() => onApply(job.id)}
              size={isDesktop ? "default" : "sm"}
            >
              Apply
            </Button>
          ) : (
            <Button variant={"outline"} disabled size={isDesktop ? "default" : "sm"}>
              Applied
            </Button>
          )}
        </div>
      </CardFooter>
    </Card>
  );
}, (prevProps, nextProps) => {
  // Custom comparison to prevent unnecessary re-renders
  return (
    prevProps.job.id === nextProps.job.id &&
    prevProps.job.isSaved === nextProps.job.isSaved &&
    prevProps.job.hasApplied === nextProps.job.hasApplied &&
    prevProps.isSaving === nextProps.isSaving &&
    prevProps.isDesktop === nextProps.isDesktop
  );
});


JobCard.displayName = "JobCard";

export { JobCard };
