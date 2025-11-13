import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { IHiringCompaniesResponse } from "@/models/applicantModels/IHiringCompanies";

import React, { useEffect, useState } from "react";

import { _hiringCompanyService } from "@/services/applicant/HiringCompanyService";
import { IJobQueryParams } from "@/models/applicantModels/queryModels/IJobQueryModel";
import useDebounce from "@/hooks/use-debounce";
import { MagnifyingGlassIcon } from "@radix-ui/react-icons";
import { Spinner } from "@/components/ui/spinner";
import JobDetailDialog from "@/applicants/shared/Dialogs/JobDetailDialog";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { _applicantJobService } from "@/services/applicant/JobService";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { _clientjobService } from "@/services/client/JobService";
import { IPostedJobQueryParams } from "@/models/clientModels/queryModel/IPostedJobQueryModel";
import { Link } from "react-router-dom";

interface Job {
  id: number;
  title: string;
  description: string;
  date: string;
  location: string;
  salary: string;
  employmentType: string;
}

const jobs: Job[] = [
  {
    id: 1,
    title: "Software Engineer",
    description:
      "Develop and maintain web applications, collaborate with cross-functional teams to define, design, and ship new features.",
    date: "2024-10-25",
    location: "San Francisco, CA",
    salary: "$100,000 - $120,000",
    employmentType: "Full-time",
  },
  {
    id: 2,
    title: "Data Analyst",
    description:
      "Analyze large datasets, interpret data trends, and provide insights for business strategy.",
    date: "2024-10-24",
    location: "New York, NY",
    salary: "$70,000 - $85,000",
    employmentType: "Contract",
  },
  {
    id: 3,
    title: "Marketing Coordinator",
    description:
      "Assist in the development of marketing campaigns, create promotional materials, and coordinate events.",
    date: "2024-10-23",
    location: "Austin, TX",
    salary: "$45,000 - $55,000",
    employmentType: "Part-time",
  },
  {
    id: 4,
    title: "UX/UI Designer",
    description:
      "Design user interfaces and experiences for mobile and web applications, collaborating with developers and product managers.",
    date: "2024-10-22",
    location: "Remote",
    salary: "$80,000 - $95,000",
    employmentType: "Remote",
  },
];

const PostedJobs = () => {
  const [filter, setFilter] = useState("");

  const debouncedSearch = useDebounce(filter, 2000);

  const [queryParams, setQueryParams] = useState<IPostedJobQueryParams>({
    jobName: "",
    industry: "",
    country: "",
    pageNumber: 1,
    pageSize: 10,
    sortBy: "CreateDate",
    sortOrder: "desc",
  });

  const {
    data: postedJobs,
    isLoading,
    isFetching,
    error,
    refetch: refetchPostedJobs,
  } = useQuery({
    queryFn: () => _clientjobService.getJobs(queryParams),
    queryKey: ["postedJobs", queryParams],
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    setQueryParams({ ...queryParams, jobName: debouncedSearch });
  }, [debouncedSearch]);

  const [jobIdToView, setJobIdToView] = useState<number | null>(null);

  const [isViewJobDetailDialogOpen, setIsViewJobDetailDialogOpen] =
    useState(false);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between p-3 border-b border-border">
        <CardTitle className="font-semibold text-lg ">Posted Jobs</CardTitle>
        <div className="flex items-center gap-2">
          <Input
            placeholder="(e.g) Software Engineer"
            className="w-64"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
          <Button
            size="sm"
            // className="bg-search-btn-gradient border border-gray-500"
          >
            {!isFetching ? (
              <MagnifyingGlassIcon />
            ) : (
              <Spinner className="text-white" />
            )}
          </Button>
        </div>
      </div>

      <div className="flex justify-end">
        <Link to={"/client/posted-jobs"}>
          <Button variant={"outline"}>Manage Job Posting</Button>
        </Link>
      </div>
      <ScrollArea className="h-[calc(100vh-460px)] pr-5" viewportRef={null}>
        <section className="">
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
          {postedJobs && (
            <>
              {postedJobs.items.length ? (
                <div className="grid grid-cols-3 gap-5">
                  {postedJobs.items.map((job) => (
                    <Card
                      key={job.id}
                      // className="bg-card mb-4 hover:border-primary hover:shadow-md transition-shadow duration-200 relative h-80"
                      className=" bg-card hover:shadow-primary hover:shadow-md transition-shadow duration-200 relative h-80"
                    >
                      <CardContent className="p-4 space-y-4">
                        <div className="flex justify-between">
                          <div className="space-y-1">
                            <CardTitle className=" font-semibold ">
                              {job.title}
                            </CardTitle>
                            <CardDescription>
                              {job.workLocation}
                            </CardDescription>
                          </div>
                        </div>

                        <CardDescription
                          className="line-clamp-5"
                          dangerouslySetInnerHTML={{
                            __html: job.description ? job.description : "",
                          }}
                        ></CardDescription>

                        <CardDescription className="font-semibold text-muted-foreground italic">
                          {job.monthlySalaryCurrency}{" "}
                          {job.monthlySalaryRangeFrom} -{" "}
                          {job.monthlySalaryCurrency} {job.monthlySalaryRangeTo}
                        </CardDescription>
                      </CardContent>

                      <CardFooter className="absolute bottom-0 w-full">
                        <div className="w-full flex justify-center gap-3">
                          <Button
                            variant="outline"
                            onClick={() => {
                              setJobIdToView(job.id);
                              setIsViewJobDetailDialogOpen(true);
                            }}
                          >
                            View
                          </Button>
                        </div>
                      </CardFooter>
                    </Card>
                  ))}
                </div>
              ) : (
                <CardContent className="h-full flex justify-center items-center">
                  <CardDescription>
                    No available jobs at the moment.
                  </CardDescription>
                </CardContent>
              )}
            </>
          )}
        </section>
      </ScrollArea>

      <JobDetailDialog
        isOpen={isViewJobDetailDialogOpen}
        jobIdToView={jobIdToView}
        onOpenChange={setIsViewJobDetailDialogOpen}
      />
    </div>
  );
};

export default PostedJobs;
