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
import { formatDate } from "@/helpers/dateFormatter";

import { DialogContent } from "@/components/ui/dialog";
import { useQuery } from "@tanstack/react-query";
import { _clientjobService } from "@/services/client/JobService";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import BasicTextEditor from "@/applicants/shared/BasicTextEditor/BasicTextEditor";
import { formatToCurrency } from "@/helpers/currencyFormatter";

type Props = {
  isOpen: boolean;
  jobIdToView: number | null;
  onOpenChange: (open: boolean) => void;
};

const JobDetailDialog = ({ isOpen, onOpenChange, jobIdToView }: Props) => {
  const {
    data: jobDetail,
    isLoading,
    error,
  } = useQuery({
    queryFn: () => _clientjobService.getJobDetailById(jobIdToView),
    queryKey: ["jobDetail", jobIdToView],
    enabled: jobIdToView != null,
  });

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
          {jobDetail && (
            <Card className="">
              <CardHeader>
                <div className="grid grid-cols-[2fr_1fr]  items-start">
                  <div className="flex flex-col">
                    <CardTitle className="text-xl font-bold">
                      {jobDetail?.title}
                    </CardTitle>

                    {!jobDetail.isAdvertisePrivately ? (
                      <div className="flex items-center">
                        <img
                          src={jobDetail.client?.logoUrl}
                          alt={`${jobDetail.client?.logoUrl} logo`}
                          className="h-5 w-5 rounded-full mr-2"
                        />
                        <div className="">
                          <CardDescription className="text-base text-muted-foreground font-semibold hover:underline cursor-pointer">
                            {jobDetail?.client?.name}
                          </CardDescription>
                        </div>
                      </div>
                    ) : (
                      <CardDescription className="font-semibold">
                        Private Opportunity
                      </CardDescription>
                    )}
                  </div>
                  <div className="flex justify-end">
                    <CardDescription>
                      Date Posted:{" "}
                      {jobDetail && formatDate(new Date(jobDetail?.createDate))}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>

              <CardContent>
                <div className="w-[80%] flex flex-col gap-y-1">
                  <div className="grid grid-cols-[1fr_1fr] gap-5">
                    <CardDescription className="font-semibold">
                      Location:
                    </CardDescription>
                    <CardDescription>{jobDetail.workLocation}</CardDescription>
                  </div>
                  <div className="grid grid-cols-[1fr_1fr] gap-5">
                    <CardDescription className="font-semibold">
                      Work Set-up:
                    </CardDescription>
                    <CardDescription className="">
                      {jobDetail.setup}
                    </CardDescription>
                  </div>

                  <div className="grid grid-cols-[1fr_1fr] gap-5">
                    <CardDescription className="font-semibold">
                      Working Schedule:{" "}
                    </CardDescription>{" "}
                    <CardDescription className="">
                      {jobDetail.workingSchedule}
                    </CardDescription>
                  </div>

                  <div className="grid grid-cols-[1fr_1fr] gap-5">
                    <CardDescription className="font-semibold">
                      Working Time:{" "}
                    </CardDescription>

                    <CardDescription className="">
                      {jobDetail.workingTime}
                    </CardDescription>
                  </div>

                  <div className="grid grid-cols-[1fr_1fr] gap-5">
                    <CardDescription className="font-semibold">
                      Days Off:{" "}
                    </CardDescription>

                    <CardDescription className="">
                      {jobDetail.daysOff}
                    </CardDescription>
                  </div>

                  <div className="grid grid-cols-[1fr_1fr] gap-5">
                    <CardDescription className="font-semibold">
                      Required Language:{" "}
                    </CardDescription>

                    <div className="flex gap-1">
                      {jobDetail.requiredLanguages.map((reqLanguage, index) => (
                        <CardDescription key={reqLanguage.languageName}>
                          {reqLanguage.languageName.trim()}
                          {jobDetail.requiredLanguages.length != index + 1 &&
                            ", "}
                        </CardDescription>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-[1fr_1fr] gap-5">
                    <CardDescription className="font-semibold">
                      Employment Type:{" "}
                    </CardDescription>

                    <CardDescription className="">
                      {jobDetail.employmentType}
                    </CardDescription>
                  </div>

                  <div className="grid grid-cols-[1fr_1fr] gap-5">
                    <CardDescription className="font-semibold">
                      Salary:{" "}
                    </CardDescription>
                    {/* 
                    <CardDescription className="">
                      {formatToCurrency(
                        Number(jobDetail.monthlySalaryRangeFrom),
                        jobDetail.monthlySalaryCurrency
                      )}
                      {" - "}
                      {formatToCurrency(
                        Number(jobDetail.monthlySalaryRangeTo),
                        jobDetail.monthlySalaryCurrency
                      )}{" "}
                      monthly
                    </CardDescription> */}
                    <CardDescription>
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
                            Number(jobDetail.monthlySalaryRangeFrom ?? 0),
                            jobDetail.monthlySalaryCurrency
                          )}{" "}
                          Monthly
                        </>
                      )}{" "}
                      {jobDetail.isNegotiable == true && "(Negotiable)"}
                    </CardDescription>
                  </div>
                </div>

                <div className="flex flex-col gap-y-4">
                  {/* Qualifications */}
                  <div className="flex flex-col gap-y-1">
                    <CardDescription className="font-semibold">
                      Qualifications/Requirements:
                    </CardDescription>

                    <BasicTextEditor
                      className="text-sm"
                      editorVal={jobDetail.requirements}
                      readonly
                    />
                  </div>

                  {/* Job Description */}

                  <div className="flex flex-col gap-y-1">
                    <CardDescription className=" font-semibold">
                      Job Description:
                    </CardDescription>

                    {/* <div
                      className="custom-preview flex flex-col w-[70%]"
                      dangerouslySetInnerHTML={{
                        __html: jobDetail ? jobDetail.description : "",
                      }}
                    ></div> */}
                    <BasicTextEditor
                      className="text-sm"
                      editorVal={jobDetail.description}
                      readonly
                    />
                  </div>

                  {/* Benefits */}
                  <div className="flex flex-col gap-y-1">
                    <CardDescription className=" font-semibold">
                      Benefits:
                    </CardDescription>

                    {/* <div
                      className="custom-preview flex flex-col w-[70%]"
                      dangerouslySetInnerHTML={{
                        __html: jobDetail ? jobDetail.benefits : "",
                      }}
                    ></div> */}
                    <BasicTextEditor
                      className="text-sm"
                      editorVal={jobDetail.benefits}
                      readonly
                    />
                  </div>

                  {/* Hiring Process */}
                  <div className="flex flex-col gap-y-1">
                    <CardDescription className=" font-semibold">
                      Hiring Process:
                    </CardDescription>

                    {/* <div
                      className="custom-preview flex flex-col w-[70%]"
                      dangerouslySetInnerHTML={{
                        __html: jobDetail ? jobDetail.hiringProcess : "",
                      }}
                    ></div> */}
                    <BasicTextEditor
                      className="text-sm"
                      editorVal={jobDetail.hiringProcess}
                      readonly
                    />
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
                  <Link to={`/client/posted-jobs/${jobDetail.id}/applicants`}>
                    <Button variant="default">View Applicants</Button>
                  </Link>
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
