import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import {
  BadgeCheck,
  BadgeX,
  Download,
  File,
  FileX,
  Pen,
  PlusCircle,
  Upload,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useMutation, useQuery } from "@tanstack/react-query";
import { _clientUploadedDocumentService } from "@/services/client/UploadedDocument/UploadedDocumentService";
import { IUploadedDocumentResponse } from "@/models/clientModels/UploadedDocuments/IUploadedDocumentResponse";
import { useEffect, useState } from "react";
import UpdateDocumentDialog from "./components/UpdateDocumentDialog";
import UploadDocumentDialog from "./components/UploadDocumentDialog";
import { toast } from "sonner";
import { AxiosError } from "axios";
import { Spinner } from "@/components/ui/spinner";
import { getCompanyProfile } from "@/services/client/ClientProfile/clientProfileService";
import { Label } from "@/components/ui/label";

const AccountVerification = () => {
  const [companyType, setCompanyType] = useState<string | null>(null);

  const [uploadedTin, setUploadedTin] = useState<
    IUploadedDocumentResponse | undefined
  >(undefined);
  const [uploadedBusinessPermit, setUploadedBusinessPermit] = useState<
    IUploadedDocumentResponse | undefined
  >(undefined);
  const [uploadedPOEA, setUploadedPOEA] = useState<
    IUploadedDocumentResponse | undefined
  >(undefined);
  const [companyVerificationStatus, setCompanyVerificationStatus] =
    useState(false);

  const [isUploadFileDialogOpen, setIsUploadFileDialogOpen] = useState(false);
  const [fileTypeToUpload, setFileTypeToUpload] = useState<
    "BIR 2303" | "BUSINESS PERMIT" | "POEA" | "ABROAD DOCUMENTS" | undefined
  >(undefined);

  const [isUpdateFileDialogOpen, setIsUpdateFileDialogOpen] = useState(false);
  const [documents, setDocuments] = useState<number[]>([]);
  const [fileToUpdate, setFileToUpdate] = useState<
    IUploadedDocumentResponse | undefined
  >(undefined);

  // loading states for each file during download process
  const [loadingFiles, setLoadingFiles] = useState<{
    isBirLoading: boolean;
    isBusinessPermitLoading: boolean;
    isPoeaLoading: boolean;
  }>({
    isBirLoading: false,
    isBusinessPermitLoading: false,
    isPoeaLoading: false,
  });

  // Fetch Uploaded documents
  const {
    data: uploadedDocuments,
    isLoading,
    error,
  } = useQuery({
    queryFn: _clientUploadedDocumentService.getUploadedDocuments,
    queryKey: ["uploadedDocuments"],
  });

  useEffect(() => {
    if (uploadedDocuments) {
      setDocuments([]);
      setUploadedTin(
        uploadedDocuments.find(
          (uploadedDoc) => uploadedDoc.fileTypeID == "BIR 2303"
        )
      );
      setUploadedBusinessPermit(
        uploadedDocuments.find(
          (uploadedDoc) => uploadedDoc.fileTypeID == "BUSINESS PERMIT"
        )
      );

      setUploadedPOEA(
        uploadedDocuments.find(
          (uploadedDoc) => uploadedDoc.fileTypeID == "POEA"
        )
      );

      // Get the verification status of the company
      const company = uploadedDocuments.find(
        (uploadedDoc) => uploadedDoc.documentStatus
      );

      setCompanyVerificationStatus(
        company ? company.verificationStatus : false
      );
    }

    if (Array.isArray(uploadedDocuments) && uploadedDocuments?.length < 1) {
      setDocuments((prev) => [...prev, 1]);
    }
  }, [uploadedDocuments]);

  const {
    data: companyDetails,
    isLoading: isCompanyDetailsLoading,
    error: fetchingCompanyDetailsError,
  } = useQuery({
    queryFn: () => getCompanyProfile(),
    queryKey: ["companyDetails"],
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    if (companyDetails) {
    }
  }, [companyDetails]);

  const downloadFileMutation = useMutation({
    mutationFn: _clientUploadedDocumentService.downloadDocument,
    onSuccess: () => {
      toast.success("File ready to be downloaded");
      // setLoadingFiles({
      //   isBirLoading: false,
      //   isBusinessPermitLoading: false,
      //   isPoeaLoading: false,
      // });
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.error(error.response?.data.message);
    },
    onSettled: () => {
      setLoadingFiles({
        isBirLoading: false,
        isBusinessPermitLoading: false,
        isPoeaLoading: false,
      });
    },
  });
  const handleDownloadFile = (documentIdToDownload: number) => {
    console.log("Download triggered!", documentIdToDownload);
    downloadFileMutation.mutate({ documentIdToDownload: documentIdToDownload });
  };

  const handleUploadDocument = (
    fileTypeToUpload:
      | "BIR 2303"
      | "BUSINESS PERMIT"
      | "POEA"
      | "ABROAD DOCUMENTS"
  ) => {
    setIsUploadFileDialogOpen(true);
    setFileTypeToUpload(fileTypeToUpload);
  };

  const handleUpdateDocument = (fileToUpdate: IUploadedDocumentResponse) => {
    setFileToUpdate(fileToUpdate);
    setIsUpdateFileDialogOpen(true);
  };

  return (
    <div className="flex flex-col gap-4 p-4 pt-4 items-center">
      <Card className="w-full bg-white">
        <CardHeader className="flex flex-col font-bold py-3">
          <div className="flex items-center justify-between ">
            <h3 className="text-xl font-medium ">Account Verification</h3>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-y-1">
            <div className="flex items-center gap-x-2">
              <h3 className="text-base font-medium text-muted-foreground">
                Status:{" "}
                {companyVerificationStatus ? (
                  <span className="text-primary">Verified</span>
                ) : (
                  <span className="text-destructive">Not Verified</span>
                )}
              </h3>

              {companyVerificationStatus ? (
                <BadgeCheck className="text-primary" />
              ) : (
                <BadgeX className="text-destructive" />
              )}
            </div>

            <div className="flex flex-col gap-y-2">
              <h3 className="text-base font-medium text-muted-foreground">
                Submitted Documents
              </h3>

              {/* For uploaded Abroad */}
              {companyDetails?.country != "Philippines" && (
                <>
                  <i>
                    To complete your account verification, please contact our
                    support team at:{" "}
                    <a
                      href="mailto:advertising@bilingual-job.com"
                      className="font-bold text-blue-600 hover:underline"
                    >
                      advertising@bilingual-job.com
                    </a>
                  </i>
                  <div className="flex flex-col gap-y-4">
                    {uploadedDocuments != undefined && (
                      <>
                        {uploadedDocuments.map((val, index) => (
                          <Card className="w-full" key={index}>
                            <CardHeader className="py-3">
                              <div className="flex items-center gap-x-3">
                                <CardTitle>DOCUMENT {index + 1}</CardTitle>

                                <Badge
                                  variant={
                                    val.documentStatus == "Accepted"
                                      ? "default"
                                      : val.documentStatus == "ToReview"
                                      ? "outline"
                                      : "destructive"
                                  }
                                  className={`${
                                    val.documentStatus == "ToReview" &&
                                    "bg-yellow-700"
                                  } hover:opacity-90`}
                                >
                                  <CardTitle className="text-white">
                                    {val.documentStatus == "ToReview"
                                      ? "To Review"
                                      : val.documentStatus}
                                  </CardTitle>
                                </Badge>
                              </div>
                            </CardHeader>
                            <CardContent className="">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-x-3">
                                  <File />
                                  <CardTitle className="text-muted-foreground underline">
                                    {val.fileName}
                                  </CardTitle>
                                </div>

                                <div className="flex items-center gap-x-4">
                                  {val.documentStatus == "ToReview" ||
                                  "Accepted" ||
                                  "Rejected" ? (
                                    <Button
                                      variant={"outline"}
                                      onClick={() => {
                                        setLoadingFiles({
                                          ...loadingFiles,
                                          isBirLoading: true,
                                        });
                                        handleDownloadFile(val.id);
                                      }}
                                      disabled={loadingFiles.isBirLoading}
                                    >
                                      Download{" "}
                                      {loadingFiles.isBirLoading ? (
                                        <Spinner
                                          show={loadingFiles.isBirLoading}
                                        />
                                      ) : (
                                        <Download />
                                      )}
                                    </Button>
                                  ) : null}

                                  {val.documentStatus == "Rejected" ||
                                  "ToReview" ? (
                                    <Button
                                      variant={"default"}
                                      onClick={() => handleUpdateDocument(val)}
                                    >
                                      {val.documentStatus == "ToReview"
                                        ? "Re-Upload"
                                        : "Update"}{" "}
                                      <Pen />
                                    </Button>
                                  ) : null}
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </>
                    )}
                    {documents.length > 0 && (
                      <>
                        {documents.map((val, index) => (
                          <div key={index}>
                            <Card className="w-full">
                              <CardHeader className="py-3 !p-0">
                                <CardTitle>
                                  <div className="flex justify-between w-full">
                                    <div className="pl-6 pt-6 pb-2">
                                      DOCUMENT{" "}
                                      {index +
                                        (uploadedDocuments?.length ?? 1) +
                                        1}{" "}
                                    </div>
                                    {index + (uploadedDocuments?.length ?? 1) >
                                      0 && (
                                      <div className="p-4">
                                        <X
                                          className="text-gray-400 hover:text-green-700 !w-4 !h-4"
                                          onClick={() => {
                                            setDocuments((prev) =>
                                              prev.splice(
                                                0,
                                                documents.length - 1
                                              )
                                            );
                                          }}
                                        />
                                      </div>
                                    )}
                                  </div>
                                </CardTitle>
                              </CardHeader>
                              <CardContent className="">
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-x-3">
                                    <FileX />
                                    <CardTitle className="text-destructive">
                                      No uploaded document
                                    </CardTitle>
                                  </div>

                                  <div className="flex items-center gap-x-4">
                                    <Button
                                      variant={"default"}
                                      onClick={() =>
                                        handleUploadDocument("ABROAD DOCUMENTS")
                                      }
                                    >
                                      Upload <Upload />
                                    </Button>
                                  </div>
                                </div>
                              </CardContent>
                            </Card>
                          </div>
                        ))}
                      </>
                    )}
                  </div>

                  <div className="flex justify-end gap-x-4 mt-4 ">
                    <Button
                      variant={"outline"}
                      onClick={() => setDocuments((prev) => [...prev, 1])}
                    >
                      <PlusCircle /> Document
                    </Button>
                  </div>
                </>
              )}
              {uploadedDocuments &&
                companyDetails?.country == "Philippines" && (
                  <div className="flex flex-col gap-y-4">
                    {/* For uploaded TIN */}
                    {uploadedTin != undefined ? (
                      <Card className="w-full">
                        <CardHeader className="py-3">
                          <div className="flex items-center gap-x-3">
                            <CardTitle>{uploadedTin.fileTypeID}</CardTitle>

                            <Badge
                              variant={
                                uploadedTin.documentStatus == "Accepted"
                                  ? "default"
                                  : uploadedTin.documentStatus == "ToReview"
                                  ? "outline"
                                  : "destructive"
                              }
                              className={`${
                                uploadedTin.documentStatus == "ToReview" &&
                                "bg-yellow-700"
                              } hover:opacity-90`}
                            >
                              <CardTitle className="text-white">
                                {uploadedTin.documentStatus == "ToReview"
                                  ? "To Review"
                                  : uploadedTin.documentStatus}
                              </CardTitle>
                            </Badge>
                          </div>
                        </CardHeader>

                        <CardContent className="">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-x-3">
                              <File />
                              <CardTitle className="text-muted-foreground underline">
                                {uploadedTin.fileName}
                              </CardTitle>
                            </div>

                            <div className="flex items-center gap-x-4">
                              {uploadedTin.documentStatus == "ToReview" ||
                              "Accepted" ||
                              "Rejected" ? (
                                <Button
                                  variant={"outline"}
                                  onClick={() => {
                                    setLoadingFiles({
                                      ...loadingFiles,
                                      isBirLoading: true,
                                    });
                                    handleDownloadFile(uploadedTin.id);
                                  }}
                                  disabled={loadingFiles.isBirLoading}
                                >
                                  Download{" "}
                                  {loadingFiles.isBirLoading ? (
                                    <Spinner show={loadingFiles.isBirLoading} />
                                  ) : (
                                    <Download />
                                  )}
                                </Button>
                              ) : null}

                              {uploadedTin.documentStatus == "Rejected" ||
                              "ToReview" ? (
                                <Button
                                  variant={"default"}
                                  onClick={() =>
                                    handleUpdateDocument(uploadedTin)
                                  }
                                >
                                  {uploadedTin.documentStatus == "ToReview"
                                    ? "Re-Upload"
                                    : "Update"}{" "}
                                  <Pen />
                                </Button>
                              ) : null}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ) : (
                      <Card className="w-full">
                        <CardHeader className="py-3">
                          <CardTitle>BIR 2303</CardTitle>
                        </CardHeader>

                        <CardContent className="">
                          <div className="flex items-center justify-between">
                            <div className="flex items-start gap-x-3">
                              <FileX className="mt-1" />{" "}
                              <div className="flex flex-col">
                                <CardTitle className="text-destructive">
                                  No uploaded document
                                </CardTitle>
                                <Label className="italic text-xs text-muted-foreground mt-1">
                                  You may upload files in PDF, DOC, DOCX, JPG,
                                  JPEG and PNG up to 5MB
                                </Label>
                              </div>
                            </div>

                            <div className="flex items-center gap-x-4">
                              <Button
                                variant={"default"}
                                onClick={() => handleUploadDocument("BIR 2303")}
                              >
                                Upload <Upload />
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )}

                    {/* For uploaded Business Permit.  */}
                    {uploadedBusinessPermit != undefined ? (
                      <Card className="w-full">
                        <CardHeader className="py-3">
                          <div className="flex items-center gap-x-3">
                            <CardTitle>
                              {uploadedBusinessPermit.fileTypeID}
                            </CardTitle>

                            <Badge
                              variant={
                                uploadedBusinessPermit.documentStatus ==
                                "Accepted"
                                  ? "default"
                                  : uploadedBusinessPermit.documentStatus ==
                                    "ToReview"
                                  ? "outline"
                                  : "destructive"
                              }
                              className={`${
                                uploadedBusinessPermit.documentStatus ==
                                  "ToReview" && "bg-yellow-700"
                              } hover:opacity-90`}
                            >
                              <CardTitle className="text-white">
                                {uploadedBusinessPermit.documentStatus ==
                                "ToReview"
                                  ? "To Review"
                                  : uploadedBusinessPermit.documentStatus}
                              </CardTitle>
                            </Badge>
                          </div>
                        </CardHeader>
                        <CardContent className="">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-x-3">
                              <File />
                              <CardTitle className="text-muted-foreground underline">
                                {uploadedBusinessPermit.fileName}
                              </CardTitle>
                            </div>

                            <div className="flex items-center gap-x-4">
                              {uploadedBusinessPermit.documentStatus ==
                                "ToReview" ||
                              "Accepted" ||
                              "Rejected" ? (
                                <Button
                                  variant={"outline"}
                                  onClick={() => {
                                    setLoadingFiles({
                                      ...loadingFiles,
                                      isBusinessPermitLoading: true,
                                    });
                                    handleDownloadFile(
                                      uploadedBusinessPermit.id
                                    );
                                  }}
                                >
                                  Download{" "}
                                  {loadingFiles.isBusinessPermitLoading ? (
                                    <Spinner
                                      show={
                                        loadingFiles.isBusinessPermitLoading
                                      }
                                    />
                                  ) : (
                                    <Download />
                                  )}
                                </Button>
                              ) : null}

                              {uploadedBusinessPermit.documentStatus ==
                                "Rejected" || "ToReview" ? (
                                <Button
                                  variant={"default"}
                                  onClick={() =>
                                    handleUpdateDocument(uploadedBusinessPermit)
                                  }
                                >
                                  {uploadedBusinessPermit.documentStatus ==
                                  "ToReview"
                                    ? "Re-Upload"
                                    : "Update"}{" "}
                                  <Pen />
                                </Button>
                              ) : null}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ) : (
                      <Card className="w-full">
                        <CardHeader className="py-3">
                          <CardTitle>BUSINESS PERMIT</CardTitle>
                        </CardHeader>
                        <CardContent className="">
                          <div className="flex items-center justify-between">
                            <div className="flex items-start gap-x-3">
                              <FileX className="mt-1" />{" "}
                              <div className="flex flex-col">
                                <CardTitle className="text-destructive">
                                  No uploaded document
                                </CardTitle>
                                <Label className="italic text-xs text-muted-foreground mt-1">
                                  You may upload files in PDF, DOC, DOCX, JPG,
                                  JPEG and PNG up to 5MB
                                </Label>
                              </div>
                            </div>

                            <div className="flex items-center gap-x-4">
                              <Button
                                variant={"default"}
                                onClick={() =>
                                  handleUploadDocument("BUSINESS PERMIT")
                                }
                              >
                                Upload <Upload />
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )}

                    {/* For uploaded POEA. This would be required if the company type is a Recruitment Firm */}
                    {companyDetails &&
                    companyDetails.companyType == "Recruitment Firm" ? (
                      <div>
                        {uploadedPOEA != undefined ? (
                          <Card className="w-full">
                            <CardHeader className="py-3">
                              <div className="flex items-center gap-x-3">
                                <CardTitle>{uploadedPOEA.fileTypeID}</CardTitle>

                                <Badge
                                  variant={
                                    uploadedPOEA.documentStatus == "Accepted"
                                      ? "default"
                                      : uploadedPOEA.documentStatus ==
                                        "ToReview"
                                      ? "outline"
                                      : "destructive"
                                  }
                                  className={`${
                                    uploadedPOEA.documentStatus == "ToReview" &&
                                    "bg-yellow-700"
                                  } hover:opacity-90`}
                                >
                                  <CardTitle className="text-white">
                                    {uploadedPOEA.documentStatus == "ToReview"
                                      ? "To Review"
                                      : uploadedPOEA.documentStatus}
                                  </CardTitle>
                                </Badge>
                              </div>
                            </CardHeader>
                            <CardContent className="">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-x-3">
                                  <File />
                                  <CardTitle className="text-muted-foreground underline">
                                    {uploadedPOEA.fileName}
                                  </CardTitle>
                                </div>

                                <div className="flex items-center gap-x-4">
                                  {uploadedPOEA.documentStatus == "ToReview" ||
                                  "Accepted" ||
                                  "Rejected" ? (
                                    <Button
                                      variant={"outline"}
                                      onClick={() => {
                                        setLoadingFiles({
                                          ...loadingFiles,
                                          isPoeaLoading: true,
                                        });
                                        handleDownloadFile(uploadedPOEA.id);
                                      }}
                                    >
                                      Download{" "}
                                      {loadingFiles.isPoeaLoading ? (
                                        <Spinner
                                          show={loadingFiles.isPoeaLoading}
                                        />
                                      ) : (
                                        <Download />
                                      )}
                                    </Button>
                                  ) : null}

                                  {uploadedPOEA.documentStatus == "Rejected" ||
                                  "ToReview" ? (
                                    <Button
                                      variant={"default"}
                                      onClick={() =>
                                        handleUpdateDocument(uploadedPOEA)
                                      }
                                    >
                                      {uploadedPOEA.documentStatus == "ToReview"
                                        ? "Re-Upload"
                                        : "Update"}{" "}
                                      <Pen />
                                    </Button>
                                  ) : null}
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ) : (
                          <Card className="w-full">
                            <CardHeader className="py-3">
                              <CardTitle>
                                RECRUITMENT LICENSE (DOLE/POEA)
                              </CardTitle>
                            </CardHeader>
                            <CardContent className="">
                              <div className="flex items-center justify-between">
                                <div className="flex items-start gap-x-3">
                                  <FileX className="mt-1" />{" "}
                                  <div className="flex flex-col">
                                    <CardTitle className="text-destructive">
                                      No uploaded document
                                    </CardTitle>
                                    <Label className="italic text-xs text-muted-foreground mt-1">
                                      You may upload files in PDF, DOC, DOCX,
                                      JPG, JPEG and PNG up to 5MB
                                    </Label>
                                  </div>
                                </div>

                                <div className="flex items-center gap-x-4">
                                  <Button
                                    variant={"default"}
                                    onClick={() => handleUploadDocument("POEA")}
                                  >
                                    Upload <Upload />
                                  </Button>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        )}
                      </div>
                    ) : null}
                  </div>
                )}
            </div>
          </div>
        </CardContent>
      </Card>

      <UploadDocumentDialog
        isOpen={isUploadFileDialogOpen}
        onOpenChange={setIsUploadFileDialogOpen}
        fileTypeToUpload={fileTypeToUpload}
      />

      <UpdateDocumentDialog
        isOpen={isUpdateFileDialogOpen}
        onOpenChange={setIsUpdateFileDialogOpen}
        fileToUpdate={fileToUpdate}
      />
    </div>
  );
};

export default AccountVerification;
