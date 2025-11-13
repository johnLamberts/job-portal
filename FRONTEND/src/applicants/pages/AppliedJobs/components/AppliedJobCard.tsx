import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
} from "@/components/ui/card";
import { formatDate } from "@/helpers/dateFormatter";
import { IAppliedJobResponse } from "@/models/applicantModels/IAppliedJob";
import { Calendar, Clock1, MapPin } from "lucide-react";
import { useNavigate } from "react-router-dom";

type Props = {
  appliedJobInfo: IAppliedJobResponse;
  onViewJobDetail: (jobId: number) => void;
  onSendFollowUp: (jobId: number) => void;
};

const AppliedJobCard = ({
  appliedJobInfo,
  onViewJobDetail,
  onSendFollowUp,
}: Props) => {
  const navigate = useNavigate();

  const getStyleBasedOnStatus = () => {
    if (appliedJobInfo.status === "Applied") {
      return "w-fit text-xs font-semibold rounded p-1 px-2 bg-yellow-100 text-yellow-800 border border-border";
    }

    if (appliedJobInfo.status === "Invited") {
      return "w-fit text-xs font-semibold rounded p-1 px-2 bg-blue-100 text-blue-800 border border-border";
    }

    if (appliedJobInfo.status === "Hired") {
      return "w-fit text-xs font-semibold rounded p-1 px-2 bg-green-100 text-green-800 border border-border";
    }

    if (appliedJobInfo.status === "ActiveFile") {
      return "w-fit text-xs font-semibold rounded p-1 px-2 bg-purple-200 text-puple-800 border border-border";
    }

    return "w-fit text-xs font-semibold rounded p-1 px-2 bg-red-100 text-red-800 border border-border";
  };

  return (
    <>
      <Card key={appliedJobInfo.id}>
        <CardContent className="py-3 px-3 space-y-3">
          <section className="flex justify-between items-start gap-x-2">
            <div className="flex items-center gap-x-2">
              {/* <img
                src={job.companyLogo}
                alt={`${jobDetail.companyLogo} logo`}
                className="h-8 w-8 rounded-full mr-2"
              /> */}
              <Avatar
                // style={{ width: "55px", height: "55px" }}
                className="h-10 w-10 cursor-pointer relative"
              >
                <AvatarImage
                  src={appliedJobInfo.job.companyLogoUrl}
                  alt="@shadcn"
                  className="w-auto h-auto"
                />
                <AvatarFallback className="font-semibold text-sm">
                  {appliedJobInfo.job.companyName
                    .split(" ")[0][0]
                    .toUpperCase()}{" "}
                  {appliedJobInfo.job.companyName?.split(" ")[1] != null
                    ? appliedJobInfo.job.companyName
                        ?.split(" ")[1][0]
                        .toUpperCase()
                    : appliedJobInfo.job.companyName
                        ?.split(" ")[0][1]
                        .toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-wrap flex-col">
                <CardDescription className="text-lg font-bold text-wrap">
                  {appliedJobInfo.job.jobTitle}
                </CardDescription>

                <CardDescription
                  className={`text-base font-semibold hover:underline cursor-pointer`}
                  onClick={() => navigate(`/companies/${job.company?.id}`)}
                >
                  {appliedJobInfo.job.companyName}
                </CardDescription>
              </div>
            </div>

            <p className={getStyleBasedOnStatus()}>{appliedJobInfo.status}</p>
          </section>

          <div className="flex flex-col gap-y-2">
            <div className="grid grid-cols-2 gap-x-4">
              <div className="flex items-center flex-wrap gap-x-1">
                <MapPin className="w-5 h-5" />
                <p className="font-semibold ">Location:</p>
              </div>
              <p>{appliedJobInfo.job.location}</p>
            </div>

            <div className="grid grid-cols-2 gap-x-4">
              <div className="flex items-center flex-wrap gap-x-1">
                <Clock1 className="w-5 h-5" />
                <p className="font-semibold ">Employment Type:</p>
              </div>
              <p>{appliedJobInfo.job.employmentType}</p>
            </div>

            <div className="grid grid-cols-2 gap-x-4">
              <div className="flex items-center flex-wrap gap-x-1">
                <Calendar className="w-5 h-5" />
                <p className="font-semibold ">Date Applied:</p>
              </div>
              <p> {formatDate(appliedJobInfo.dateApplied)}</p>
            </div>
          </div>
        </CardContent>
        <CardFooter className="p-3 flex justify-end items-end">
          <div className="flex gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                onViewJobDetail(appliedJobInfo.job.jobId);
              }}
            >
              View
            </Button>

            <Button
              // className="bg-dark-btn-gradient text-white border border-gray-500"
              disabled={!appliedJobInfo.canFollowUp}
              variant="default"
              size="sm"
              onClick={() => {
                onSendFollowUp(appliedJobInfo.id);
              }}
            >
              Follow Up
            </Button>
          </div>
        </CardFooter>
      </Card>
    </>
  );
};

export default AppliedJobCard;
