import { DialogDescription } from "@/components/ui/dialog";
import { IApplicantProfile } from "@/models/adminModels/IApplicant";
import { Flag } from "lucide-react";

interface ApplicantNationalityCountryProps {
  nationalityCountry: IApplicantProfile;
}

const ApplicantNationalityCountry = ({
  nationalityCountry,
}: ApplicantNationalityCountryProps) => {
  return (
    <section className="space-y-1 mb-3">
      <div className="flex items-center space-x-2">
        <Flag className="w-5 h-5 " />
        <h3 className="text-lg font-medium">Location Details</h3>
      </div>
      {nationalityCountry ? (
        <>
          <div className="grid grid-cols-2 pl-6">
            <DialogDescription className="text-base">
              <span className="font-semibold">Nationality:</span>{" "}
              {nationalityCountry.nationality}
            </DialogDescription>
            <DialogDescription className="text-base">
              <span className="font-semibold">Current Location:</span>{" "}
              {nationalityCountry.currentAddress}
            </DialogDescription>
          </div>

          <div className="grid grid-cols-2 pl-6">
            <DialogDescription className="text-base">
              <span className="font-semibold">Country:</span>{" "}
              {nationalityCountry.country}
            </DialogDescription>
          </div>
        </>
      ) : (
        <div className="flex justify-center">
          <p className="text-sm text-muted-foreground italic">
            No location added.
          </p>
        </div>
      )}
    </section>
  );
};
export default ApplicantNationalityCountry;
