import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { DialogDescription } from "@/components/ui/dialog";
import { IApplicantProfile } from "@/models/adminModels/IApplicant";
import { CircleCheck, FilePenLine } from "lucide-react";

interface IApplicantCertificateProps {
  certificates: IApplicantProfile["applicantCertificates"];
}
const ApplicantCertificate = ({ certificates }: IApplicantCertificateProps) => {
  return (
    <section className="space-y-1 mb-3">
      <div className="flex items-center space-x-2">
        <FilePenLine className="w-5 h-5 " />
        <h3 className="text-lg font-medium">Certificates</h3>
      </div>

      {certificates?.length > 0 ? (
        <div className="pl-6">
          {certificates?.map((certificate, index) => {
            return (
              <Card className="hover:shadow-md mb-3">
                <CardTitle>
                  <CardContent
                    key={index}
                    className="p-3 flex justify-between items-center"
                  >
                    <div className="flex items-center gap-2">
                      <CircleCheck size={16} />
                      <DialogDescription>
                        {certificate.certificateName != null
                          ? certificate.certificateName
                          : certificate.otherCertificateName}
                      </DialogDescription>
                    </div>
                    <DialogDescription className="underline cursor-pointer">
                      uploaded-cert.png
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
            No certificates uploaded.
          </p>
        </div>
      )}
    </section>
  );
};
export default ApplicantCertificate;
