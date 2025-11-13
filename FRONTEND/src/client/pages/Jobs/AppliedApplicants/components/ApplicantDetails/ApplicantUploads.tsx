import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription } from "@/components/ui/card";
import { Download, File, FileBadge } from "lucide-react";
import { ApplicantUploadResponseDto } from "@/models/applicantModels/applicantProfile";

type Props = {
  applicantUploads: ApplicantUploadResponseDto[];
  onDownloadFile: (fileId: number) => void;
};

const ApplicantUploads = ({ applicantUploads, onDownloadFile }: Props) => {
  const englishResume = applicantUploads.find(
    (uploadedFile) => uploadedFile.fileTypeId === 1
  );
  const foreignResume = applicantUploads.find(
    (uploadedFile) => uploadedFile.fileTypeId === 2
  );

  const certificates = applicantUploads.filter(
    (uploadedFile) => uploadedFile.fileTypeId === 3
  );
  const portolios = applicantUploads.filter(
    (uploadedFile) => uploadedFile.fileTypeId === 4
  );
  return (
    <section className="space-y-3 px-5 pb-5 ">
      <div className="flex justify-between items-start">
        {/* <h3 className="text-xl font-semibold">Uploads</h3> */}
      </div>

      <div className="space-y-12">
        <div className="w-[90%] md:w-[100%] flex flex-col gap-y-5">
          <div className="space-y-2">
            <h3 className="text-base font-semibold">English Resume</h3>
            {englishResume ? (
              <Card>
                <CardContent className="py-3 px-3 space-y-2">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-3 ">
                      <File size={20} />
                      <div>
                        <h3 className="text-sm font-semibold">
                          {englishResume.fileName}
                        </h3>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      onClick={() => onDownloadFile(englishResume.id)}
                    >
                      <Download className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className=" flex flex-col justify-center border-dashed border-2">
                <CardContent className="py-2 px-3 flex flex-col items-center space-y-2">
                  <CardDescription>No uploaded english resume</CardDescription>
                </CardContent>
              </Card>
            )}
          </div>

          <div className="space-y-2">
            <h3 className="text-base font-semibold">Foreign Resume</h3>
            {foreignResume ? (
              <Card>
                <CardContent className="py-3 px-3 space-y-2">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-3 ">
                      <File size={20} />
                      <div>
                        <h3 className="text-sm font-semibold">
                          {foreignResume.fileName}
                        </h3>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      onClick={() => onDownloadFile(foreignResume.id)}
                    >
                      <Download className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="flex flex-col justify-center border-dashed border-2">
                <CardContent className="py-3 px-3 flex flex-col items-center space-y-2">
                  <CardDescription>No uploaded Foreign Resume</CardDescription>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {certificates.length ? (
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-semibold">Uploaded Certificates</h3>
            </div>
            <div className="w-[90%] md:w-[70%] flex flex-col gap-y-3">
              {certificates.map((certificate, index) => {
                return (
                  <Card key={index}>
                    <CardContent className="py-3 px-3 space-y-2">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-3 ">
                          <FileBadge size={20} />
                          <div>
                            <h3 className="text-sm font-semibold">
                              {certificate.fileName}
                            </h3>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          onClick={() => onDownloadFile(certificate.id)}
                        >
                          <Download className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="  space-y-2">
            <div className="flex justify-between items-center ">
              <h3 className="text-base font-semibold">Uploaded Certificates</h3>
            </div>

            <Card className="w-[90%] md:w-[100%] flex flex-col justify-center border-dashed border-2">
              <CardContent className="py-2 px-3 flex flex-col items-center space-y-2">
                <CardDescription>No uploaded certificates</CardDescription>
              </CardContent>
            </Card>
          </div>
        )}

        {portolios.length ? (
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-semibold">Uploaded Portfolios</h3>
            </div>
            <div className="w-[90%] md:w-[100%]  flex flex-col gap-y-3">
              {portolios.map((portfolio, index) => {
                return (
                  <Card key={index}>
                    <CardContent className="py-3 px-3 space-y-2">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-3 ">
                          <FileBadge size={20} />
                          <div>
                            <h3 className="text-sm font-semibold">
                              {portfolio.fileName}
                            </h3>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          onClick={() => onDownloadFile(portfolio.id)}
                        >
                          <Download className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        ) : (
          <div className=" space-y-2">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-semibold">Uploaded Portfolios</h3>
            </div>

            <Card className="w-[90%] md:w-[70%] flex flex-col justify-center border-dashed border-2">
              <CardContent className="py-2 px-3 flex flex-col items-center space-y-2">
                <CardDescription>No uploaded portfolios</CardDescription>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </section>
  );
};

export default ApplicantUploads;
