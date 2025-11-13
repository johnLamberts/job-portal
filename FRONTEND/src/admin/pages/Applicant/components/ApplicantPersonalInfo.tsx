import { DialogDescription } from "@/components/ui/dialog";
import { getAge } from "@/helpers/dateFormatter";
import { IApplicantProfile } from "@/models/adminModels/IApplicant";
import { User } from "lucide-react";

interface ApplicantPersonalInfo {
  personalInfo: IApplicantProfile;
}

const ApplicantPersonalInfo = ({ personalInfo }: ApplicantPersonalInfo) => {
  return (
    <section className="space-y-1 mb-3">
      <div className="flex items-center space-x-2 mb-2">
        <User className="w-5 h-5 text-accent-foreground" />
        <h3 className="text-lg font-medium">Personal Information</h3>
      </div>
      {personalInfo ? (
        <>
          <div className="grid grid-cols-2 pl-6">
            <DialogDescription className="text-base ">
              <span className="font-semibold">Full Name:</span>{" "}
              {personalInfo.lastName}, {personalInfo.firstName}
            </DialogDescription>

            <DialogDescription className="text-base ">
              <span className="font-semibold">Email:</span> {personalInfo.email}
            </DialogDescription>
          </div>

          <div className="grid grid-cols-2 pl-6">
            <DialogDescription className="text-base ">
              <span className="font-semibold">Gender:</span>{" "}
              {personalInfo.gender === 1 ? "Male" : "Female"}
            </DialogDescription>
            <DialogDescription className="text-base">
              <span className="font-semibold">Phone Numbers:</span>{" "}
              {personalInfo?.applicantPhoneNumbers
                ?.map((phone) => phone.phoneNumber)
                .join(", ")}
            </DialogDescription>
          </div>

          <div className="grid grid-cols-2 pl-6">
            <DialogDescription className="text-base ">
              <span className="font-semibold">Age:</span>{" "}
              {getAge(new Date(personalInfo.birthdate))}
            </DialogDescription>
          </div>

          <div className="grid grid-cols-2 pl-6">
            <DialogDescription className="text-base ">
              <span className="font-semibold">Marital Status:</span>{" "}
              {personalInfo.maritalStatus}
            </DialogDescription>
          </div>
        </>
      ) : (
        <div className="flex justify-center">
          <p className="text-sm text-muted-foreground italic">
            No personal information available.
          </p>
        </div>
      )}
    </section>
  );
};
export default ApplicantPersonalInfo;
