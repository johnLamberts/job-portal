import { IJobResponse } from "@/models/clientModels/Job/IJobResponse";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { useEffect, useMemo, useState } from "react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import {
  MapPin,
  BriefcaseBusiness,
  Languages,
  Clock,
  Undo,
  Eye,
  TrashIcon,
  Calendar,
} from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import JobDetailDialog from "@/applicants/shared/Dialogs/JobDetailDialog";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { QueryParams } from "@/models/adminModels/queryparams";
import { Skeleton } from "@/components/ui/skeleton";
import { useReactQuerySubscription } from "@/hooks/use-react-query-subscription";
const tailwindColors = [
  "bg-red-100",
  "bg-blue-100",
  "bg-green-100",
  "bg-yellow-100",
  "bg-purple-100",
  "bg-pink-100",
  "bg-indigo-100",
  "bg-teal-100",
  "bg-orange-100",
  "bg-cyan-100",
  "bg-rose-100",
  "bg-emerald-100",
];
type PostedJobsCardProps = {
  postedJobs: IJobResponse | null;
  handleSuspend: (v: number, str: string) => void;
  handleUnsuspend: (v: number, str: string) => void;
  handleDeleteClient: (v: number, str: string) => void;
  isLoading: boolean;
  setIsClientPostedJobOpen: (isOpen: boolean) => void;
  setdialogType: (dt: string) => void;
  onPageChange: (queryParams: QueryParams) => void;
};
export const PostedJobsCard = ({
  postedJobs,
  handleSuspend,
  handleUnsuspend,
  handleDeleteClient,
  setdialogType,
  isLoading,
  onPageChange,
}: PostedJobsCardProps) => {
  const [isClientPostedJobOpen, setIsClientPostedJobOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState<IJobResponse | null>(null);
  const [jobs, setJobs] = useState<IJobResponse[]>(
    Array.isArray(postedJobs?.items) ? postedJobs.items : []
  );
  const jobColors = useMemo(() => {
    return postedJobs?.items?.reduce(
      (acc: Record<string, string>, job: IJobResponse) => {
        acc[job.id] =
          tailwindColors[Math.floor(Math.random() * tailwindColors.length)];
        return acc;
      },
      {}
    );
  }, [postedJobs]);
  console.log("postedJobs", postedJobs);

  useEffect(() => {
    if (postedJobs?.items) {
      setJobs(postedJobs?.items);
    }
  }, [postedJobs]);

  // setuserVidAd(Array.isArray(videoAds) ? videoAds : []);
  useReactQuerySubscription<IJobResponse[]>({
    methodName: "ReceiveUpdatedJobStatus",
    stateUpdate: (res) => {
      setJobs((prevItems) => {
        let updated = [...prevItems];
        // if (res.eventResponseType === "CREATE") {
        //   updated = [res, ...updated];
        // }
        if (res.eventResponseType === "UPDATE") {
          console.log("RES:", res);
          console.log("PrevItems:", updated);
          //const isExists = updated.find((item) => item.id === res.bannerId);
          const exists = updated.some((item) => item.id === res.jobId);
          if (exists) {
            updated = updated.map((item) =>
              item.id === res.jobId
                ? { ...item, isSuspended: res.isSuspended }
                : item
            );
          } else {
            updated = [res, ...updated];
          }
        }
        if (res.eventResponseType === "DELETE") {
          updated = updated.filter((item) => item.id !== res.jobId);
        }
        return updated;
      });
    },
  });

  return (
    <div className="">
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
          {[...Array(6)].map((_, i) => (
            <Card
              key={i}
              className="p-2 shadow-md border animate-pulse rounded-xl overflow-hidden"
            >
              {/* Header with blue bg */}
              <CardHeader className="bg-slate-200 p-3 rounded-md space-y-2">
                <Skeleton className="h-6 w-3/4 bg-slate-300" />{" "}
                {/* Job title */}
                <Skeleton className="h-5 w-1/2 bg-slate-300" /> {/* Country */}
              </CardHeader>

              {/* Main content */}
              <CardContent className="p-4 space-y-3">
                <Skeleton className="h-5 w-1/2 bg-slate-300" /> {/* Salary */}
                <div className="space-y-2">
                  <Skeleton className="h-4 w-1/3 bg-slate-200" /> {/* Setup */}
                  <Skeleton className="h-4 w-1/2 bg-slate-200" />{" "}
                  {/* Employment type */}
                  <Skeleton className="h-4 w-1/4 bg-slate-200" />{" "}
                  {/* Languages */}
                  <Skeleton className="h-4 w-1/3 bg-slate-200" />{" "}
                  {/* Schedule */}
                  <Skeleton className="h-4 w-1/4 bg-slate-200" /> {/* Time */}
                </div>
                {/* Applications + Status + Dates */}
                <div className="mt-4 border-t border-gray-200 pt-4 space-y-2">
                  <Skeleton className="h-4 w-full bg-slate-200" />{" "}
                  {/* Applications */}
                  <Skeleton className="h-4 w-full bg-slate-200" />{" "}
                  {/* Status */}
                  <Skeleton className="h-4 w-full bg-slate-200" /> {/* Dates */}
                </div>
              </CardContent>

              {/* Footer with button colors */}
              <CardFooter className="flex justify-end gap-2">
                <Skeleton className="h-8 w-20 rounded-full bg-yellow-300" />{" "}
                {/* Suspend */}
                <Skeleton className="h-6 w-6 rounded-full bg-blue-300" />{" "}
                {/* Eye */}
                <Skeleton className="h-6 w-6 rounded-full bg-red-300" />{" "}
                {/* Trash */}
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : jobs.length ? (
        <>
          <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 mb-4 ">
            {jobs.map((postedJob) => (
              <Card key={postedJob.id} className="p-1 shadow-md border">
                <CardHeader
                  className={`rounded-t-lg p-4 ${jobColors?.[postedJob.id]}`}
                >
                  <h3
                    className="scroll-m-20 text-xl font-bold tracking-tight truncate max-w-[330px]"
                    title={postedJob.title}
                  >
                    {postedJob.title}
                  </h3>
                  <h4
                    className="flex items-center gap-1 text-lg font-semibold truncate"
                    title={postedJob.country}
                  >
                    <MapPin />
                    <span className="truncate">{postedJob.country}</span>
                  </h4>
                </CardHeader>

                <CardContent className="p-2">
                  {/* Salary */}
                  <h4 className="scroll-m-20 text-xl font-semibold">
                    {Number(postedJob.monthlySalaryRangeFrom).toLocaleString(
                      undefined,
                      {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      }
                    )}{" "}
                    -{" "}
                    {Number(postedJob.monthlySalaryRangeTo).toLocaleString(
                      undefined,
                      {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      }
                    )}{" "}
                    {postedJob.monthlySalaryCurrency}
                  </h4>

                  {/* Job Details */}
                  <ul className="list-none space-y-1 text-xs">
                    <li className="flex items-center gap-1 mb-2">
                      {postedJob.setup}
                    </li>
                    <li className="flex items-center gap-1">
                      <BriefcaseBusiness />
                      {postedJob.employmentType}
                    </li>
                    <li className="flex items-center gap-1">
                      <Languages />
                      <span
                        title={postedJob?.requiredLanguages
                          ?.map((lang) => lang.languageName.trim())
                          .join(", ")}
                      >
                        {postedJob?.requiredLanguages?.length > 2 ? (
                          <>
                            {postedJob.requiredLanguages
                              .slice(0, 2)
                              .map((lang) => lang.languageName.trim())
                              .join(", ")}
                            , <span className="text-blue-600">and more</span>
                          </>
                        ) : (
                          postedJob?.requiredLanguages
                            ?.map((lang) => lang.languageName.trim())
                            .join(", ")
                        )}
                      </span>
                    </li>
                    <li className="flex items-center gap-1">
                      <Calendar />
                      {postedJob.workingSchedule}
                    </li>
                    <li className="flex items-center gap-1">
                      <Clock />
                      {postedJob.workingTime}
                    </li>
                  </ul>

                  {/* Applications + Status + Dates */}
                  <div className="justify-between mt-2">
                    <div className="flex py-2 border-t border-b border-gray-300 text-gray-700 text-[12px]">
                      <div className="flex-1 inline-flex items-center">
                        <span className="text-gray-900 font-bold">
                          Applications: {postedJob.totalAppliedCount}
                        </span>
                      </div>
                      <div className="flex-1 inline-flex items-center">
                        <span className="text-gray-900 font-bold">
                          Job Ad Likes: {postedJob.totalSaveCount}
                        </span>
                      </div>
                    </div>

                    {/* <div className="flex py-4 border-t border-gray-300 text-gray-700 text-[12px]">
                      <div className="flex-1 items-center gap-1">
                        <span className="text-gray-900 font-bold">
                          Status:{" "}
                        </span>
                        {postedJob.isSuspended ? (
                          <span className="text-black font-semibold bg-red-400 rounded-md ml-1 px-2 py-1">
                            Suspended
                          </span>
                        ) : new Date(postedJob.expirationDate).getDate() <
                          new Date().getDate() ? (
                          <span className="text-black font-semibold bg-slate-400 rounded-md ml-1 px-2 py-1">
                            Expired
                          </span>
                        ) : (
                          <span className="text-black font-semibold bg-green-300 rounded-md ml-1 px-2 py-1">
                            Active
                          </span>
                        )}
                      </div>
                      <div className="flex-1 items-center">
                        <span className="text-gray-900 font-bold">
                          Duration: {postedJob.duration}{" "}
                          {postedJob.duration === 1 ? "Month" : "Months"}
                        </span>
                      </div>
                    </div> */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      <div className="flex-1 items-center gap-1">
                        <span className="text-gray-900 font-bold text-[9px]">
                          Status:{" "}
                        </span>
                        {postedJob.isSuspended ? (
                          <span className="text-black font-semibold text-[9px] bg-yellow-400 rounded-md ml-1 px-2 py-1">
                            Suspended
                          </span>
                        ) : new Date(postedJob.expirationDate) < new Date() ? (
                          <span className="text-black font-semibold text-[9px] bg-red-400 rounded-md ml-1 px-2 py-1">
                            Expired
                          </span>
                        ) : (
                          <span className="text-black font-semibold text-[9px] bg-green-300 rounded-md ml-1 px-2 py-1">
                            Active
                          </span>
                        )}
                      </div>
                      <div className="flex-1 items-center">
                        <span className="text-gray-900 font-bold text-[9px]">
                          Duration: {postedJob.duration}{" "}
                          {postedJob.duration === 1 ? "Month" : "Months"}
                        </span>
                      </div>
                      <span className="text-gray-900 font-bold text-[9px] ">
                        Date Posted:{" "}
                        {format(postedJob.createDate, "MMM dd yyyy")}
                      </span>
                      <span className="text-gray-900 font-bold text-[9px] ">
                        Expiration Date:{" "}
                        {format(postedJob.expirationDate, "MMM dd yyyy")}
                      </span>
                    </div>
                  </div>
                </CardContent>

                <CardFooter>
                  <div className="flex justify-center w-full gap-2 mt-4">
                    {postedJob.isSuspended ? (
                      <Button
                        className="bg-green-500 hover:bg-green-400 text-black px-5 py-2 rounded-full flex items-center gap-2"
                        onClick={() => {
                          setdialogType(`unsuspend-jobs`);
                          handleUnsuspend(postedJob.id, "Job");
                        }}
                      >
                        <Undo size={18} /> Unsuspend
                      </Button>
                    ) : new Date(postedJob.expirationDate) < new Date() ? (
                      <Button
                        className="bg-yellow-400 hover:bg-yellow-500 text-black px-5 py-2 rounded-full"
                        disabled={true}
                      >
                        Suspend
                      </Button>
                    ) : (
                      <Button
                        className="bg-yellow-400 hover:bg-yellow-500 text-black px-5 py-2 rounded-full"
                        onClick={() => {
                          setdialogType(`suspend-jobs`);
                          handleSuspend(postedJob.id, "Job");
                        }}
                      >
                        Suspend
                      </Button>
                    )}

                    <Tooltip>
                      <TooltipTrigger>
                        <Eye
                          className="text-blue-300 hover:text-blue-500 cursor-pointer"
                          onClick={() => {
                            setSelectedJob(postedJob);
                            setIsClientPostedJobOpen(true);
                          }}
                        />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>View job</p>
                      </TooltipContent>
                    </Tooltip>

                    <Tooltip>
                      <TooltipTrigger>
                        <TrashIcon
                          className="text-red-300 hover:text-red-500 cursor-pointer"
                          onClick={() => {
                            setdialogType(`delete-jobs`);
                            handleDeleteClient(postedJob.id, "Job");
                          }}
                        />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Delete job</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                </CardFooter>
              </Card>
            ))}

            {/* Pagination */}
          </div>
          <div className="sticky bottom-0 bg-white py-3 shadow-md">
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    className={
                      postedJobs.hasPreviousPage
                        ? "cursor-pointer"
                        : "pointer-events-none opacity-50 cursor-not-allowed"
                    }
                    tabIndex={postedJobs.hasPreviousPage ? 0 : -1}
                    onClick={() => {
                      if (postedJobs.hasPreviousPage) {
                        onPageChange(postedJobs.pageNumber - 1);
                      }
                    }}
                  />
                </PaginationItem>

                {[...Array(postedJobs.totalPages)].map((_, i) => (
                  <PaginationItem key={i}>
                    <PaginationLink
                      className="cursor-pointer"
                      isActive={postedJobs.pageNumber === i + 1}
                      onClick={() => onPageChange(i + 1)}
                    >
                      {i + 1}
                    </PaginationLink>
                  </PaginationItem>
                ))}

                <PaginationItem>
                  <PaginationEllipsis />
                </PaginationItem>
                <PaginationItem>
                  <PaginationNext
                    className={
                      postedJobs.hasNextPage
                        ? "cursor-pointer"
                        : "pointer-events-none opacity-50 cursor-not-allowed"
                    }
                    tabIndex={postedJobs.hasNextPage ? 0 : -1}
                    onClick={() => {
                      if (postedJobs.hasNextPage) {
                        onPageChange(postedJobs.pageNumber + 1);
                      }
                    }}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        </>
      ) : (
        <div className="flex items-center justify-center h-full min-h-[100px] text-gray-500">
          No jobs posted.
        </div>
      )}
      <JobDetailDialog
        isOpen={isClientPostedJobOpen}
        jobIdToView={selectedJob ? selectedJob.id : null}
        onOpenChange={setIsClientPostedJobOpen}
      />
    </div>
  );
};
export default PostedJobsCard;
