import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatDate } from "@/helpers/dateFormatter";
import { IJobResponse } from "@/models/clientModels/Job/IJobResponse";
import { MapPin } from "lucide-react";

type ViewPostedJobDetailsDialogProps = {
  job: IJobResponse[] | null;
  open: boolean;
  isOpen: (open: boolean) => void;
};
const ViewPostedJobDetailsDialog = ({
  job,
  open,
  isOpen,
}: ViewPostedJobDetailsDialogProps) => {
  console.log(job);
  return (
    <Dialog open={open} onOpenChange={isOpen}>
      <DialogContent className="max-w-[50vw] max-h-[100vh]">
        {job?.map((postedJob) => (
          <>
            <DialogHeader>
              <DialogTitle>
                <h2 className="scroll-m-20 border-b pb-2 text-3xl font-bold tracking-tight first:mt-0">
                  {postedJob?.title}
                  <h3 className="scroll-m-20 pb-2 text-2xl font-bold tracking-tight first:mt-0 block mt-2 flex items-center">
                    <MapPin />
                    {postedJob?.country}
                  </h3>
                </h2>
              </DialogTitle>
            </DialogHeader>
            <DialogDescription className="italic">
              Date Posted: {formatDate(postedJob.createDate)}
            </DialogDescription>

            <ul className="list-none my-6">
              <li className="text-sm font-semibold">
                <span className="text-lg font-bold">Location:</span>{" "}
                {postedJob.workLocation}
              </li>
              <li className="text-sm font-semibold">
                <span className="text-lg font-bold">Work Set-up:</span>{" "}
                {postedJob.setup}
              </li>
              <li className="text-sm font-semibold">
                <span className="text-lg font-bold">Working Schedule:</span>{" "}
                {postedJob.workingSchedule}
              </li>
              <li className="text-sm font-semibold">
                <span className="text-lg font-bold">Working Time:</span>{" "}
                {postedJob.workingTime}
              </li>
              <li className="text-sm font-semibold">
                <span className="text-lg font-bold">Days Off:</span>{" "}
                {postedJob.daysOff}
              </li>
              <li className="text-sm font-semibold">
                <span className="text-lg font-bold">Required Language:</span>{" "}
                {postedJob.requiredLanguages
                  .map((lang) => lang.languageName.trim())
                  .join(", ")}
              </li>
              <li className="text-sm font-semibold">
                <span className="text-lg font-bold">Employment Type:</span>{" "}
                {postedJob.employmentType}
              </li>
              <li className="text-sm font-semibold">
                <span className="text-lg font-bold">Salary:</span>{" "}
                {postedJob.monthlySalaryRangeFrom} -{" "}
                {postedJob.monthlySalaryRangeTo}
              </li>
            </ul>

            <h3 className="scroll-m-20 border-t pb-2 text-2xl font-bold tracking-tight first:mt-0 block mt-2 flex items-center">
              Qualifications/Requirements
            </h3>
            <ul className="list-none my-6">
              <li>asasd</li>
            </ul>
          </>
        ))}

        <DialogFooter>
          <Button type="submit">Save changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
export default ViewPostedJobDetailsDialog;
