import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { DialogDescription } from "@/components/ui/dialog";
import { IApplicantProfile } from "@/models/adminModels/IApplicant";
import { BookOpenCheck, CircleCheck } from "lucide-react";

interface IApplicantLicense {
  license: IApplicantProfile["applicantLicense"];
}
const ApplicantLicense = ({ license }: IApplicantLicense) => {
  return (
    <section className="space-y-1 mb-3">
      <div className="flex items-center space-x-2">
        <BookOpenCheck className="w-5 h-5 " />
        <h3 className="text-lg font-medium">Licenses</h3>
      </div>

      {license.length > 0 ? (
        <div className="pl-6">
          {license.map((license) => {
            return (
              <Card className="hover:shadow-md mb-3">
                <CardTitle>
                  <CardContent className="p-3 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <CircleCheck size={16} />
                      <DialogDescription>
                        {license.licenseName}
                      </DialogDescription>
                      <DialogDescription>
                        {license.otherLicense}
                      </DialogDescription>
                    </div>

                    <DialogDescription className="underline cursor-pointer">
                      uploaded-license.png
                    </DialogDescription>
                  </CardContent>
                </CardTitle>
              </Card>
            );
          })}
        </div>
      ) : (
        <div className="flex justify-center">
          <p className="text-sm text-muted-foreground italic">
            No licenses uploaded.
          </p>
        </div>
      )}
    </section>
  );
};
export default ApplicantLicense;
