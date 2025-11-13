import { Badge } from "@/components/ui/badge";
import { DialogDescription } from "@/components/ui/dialog";
import { IApplicantProfile } from "@/models/adminModels/IApplicant";
import { User } from "lucide-react";

interface ApplicantPreferrenceProps {
  preferredLocations: IApplicantProfile["applicantPreferredLocations"];
  preferredJobs: IApplicantProfile["applicantPreferredJobs"];
  preferredEmployementTypes: IApplicantProfile["applicantPreferredEmploymentTypes"];
  preferredWorks: IApplicantProfile["applicantPreferredWorks"];
}

const ApplicantPreferrence = ({
  preferredLocations,
  preferredJobs,
  preferredEmployementTypes,
  preferredWorks,
}: ApplicantPreferrenceProps) => {
  console.log(
    preferredLocations,
    preferredJobs,
    preferredEmployementTypes,
    preferredWorks
  );
  return (
    <section className="space-y-2 mb-3">
      <div className="flex items-center space-x-2 mb-2">
        <User className="w-5 h-5 text-accent-foreground" />
        <h3 className="text-lg font-medium">Work Preferences</h3>
      </div>
      <div className="pl-6">
        <DialogDescription className="text-base mb-2">
          <span className="font-semibold">Preffered Jobs:</span>
        </DialogDescription>
        <div className="flex items-center flex-wrap gap-3 pl-6">
          {preferredJobs?.length === 0 && (
            <DialogDescription>No preferred jobs</DialogDescription>
          )}
          {preferredJobs?.map((preferredJob) => {
            return <Badge>{preferredJob.jobName}</Badge>;
          })}
        </div>
      </div>

      <div className="pl-6">
        <DialogDescription className="text-base mb-2">
          <span className="font-semibold">Preffered Locations:</span>
        </DialogDescription>
        <div className="flex items-center flex-wrap gap-3 pl-6">
          {preferredLocations?.length === 0 && (
            <DialogDescription>No preferred locations</DialogDescription>
          )}
          {preferredLocations.map((preferredLocation) => {
            return <Badge>{preferredLocation.locationName}</Badge>;
          })}
        </div>
      </div>

      <div className="grid grid-cols pl-6">
        <DialogDescription className="text-base ">
          <span className="font-semibold">Expected Salary:</span>
        </DialogDescription>
        <div className="pl-6">
          <DialogDescription className="space-x-4">
            <Badge>{preferredWorks?.expectedSalaryCurrency}</Badge>
            <Badge>From: {preferredWorks?.expectedSalaryRangeFrom}</Badge>
            <Badge>To: {preferredWorks?.expectedSalaryRangeTo}</Badge>
            <Badge>{preferredWorks?.expectedSalaryType}</Badge>
          </DialogDescription>
        </div>
      </div>
    </section>
  );
};
export default ApplicantPreferrence;
