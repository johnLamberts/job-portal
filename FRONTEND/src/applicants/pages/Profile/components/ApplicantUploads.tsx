import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ApplicantUploadResponseDto } from "@/models/applicantModels/applicantProfile";
import { Download, File, FileBadge, Upload } from "lucide-react";
import { Dispatch, SetStateAction, useState } from "react";
import UploadFileDialog from "./UploadFileDialog";
import UpdateFileDialog from "./UpdateFileDialog";
import ActionButtons from "./ActionButtons";
import DeleteConfirmationModal from "./DeleteConfirmationModal";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteUploadedFile } from "@/services/applicant/applicantProfileService";
import { toast } from "sonner";
import { AxiosError } from "axios";
import { FaFileExcel, FaFilePdf } from "react-icons/fa";
import { type } from "os";
import { useMediaQuery } from "react-responsive";

type Props = {
  applicantUploads: ApplicantUploadResponseDto[];
  onDownloadFile: (fileId: number) => void;
  onAddFile: (fileType: number) => void;
};

const ApplicantUploads = ({
  applicantUploads,
  onDownloadFile,
  onAddFile,
}: Props) => {
  const isMediumScreen = useMediaQuery({ minWidth: 768 });

  const [isUploadFileDialogOpen, setIsUploadFileDialogOpen] = useState(false);

  const [dropdownIsOpen, setDropdownIsOpen] = useState(false);

  const [fileTypeToUpload, setFileTypeToUpload] = useState(0);

  const [isUpdateFileDialogOpen, setIsUpdateFileDialogOpen] = useState(false);

  const [isDeleteConfirmationOpen, setIsDeleteConfirmationOpen] =
    useState(false);

  const [modalConfirmationDescription, setModalConfirmationDescription] =
    useState("");

  const [selectedFileToUpdate, setSelectedFileToUpdate] = useState<{
    fileId: number;
    fileName: string;
  } | null>(null);

  const [currentNoOfFile, setCurrentNoOfFile] = useState(0);

  const englishResume = applicantUploads.find(
    (uploadedFile) => uploadedFile.fileTypeId === 1,
  );
  const foreignResumes = applicantUploads.filter(
    (uploadedFile) => uploadedFile.fileTypeId === 2,
  );

  const certificates = applicantUploads.filter(
    (uploadedFile) => uploadedFile.fileTypeId === 3,
  );
  const portolios = applicantUploads.filter(
    (uploadedFile) => uploadedFile.fileTypeId === 4,
  );

  // can only upload maximum of 3 certificates
  const canAddCertificate =
    applicantUploads.filter((uploadedFile) => uploadedFile.fileTypeId === 3)
      .length < 3;

  // can only upload maximum of 3 certificates
  const canAddForeignResume =
    applicantUploads.filter((uploadedFile) => uploadedFile.fileTypeId === 2)
      .length < 3;

  // can only upload maximum of 3 certificates
  const canAddPortfolio =
    applicantUploads.filter((uploadedFile) => uploadedFile.fileTypeId === 4)
      .length < 3;

  const handleSuccesfulUpload = () => {
    setIsUploadFileDialogOpen(false);
  };

  const handleFileDeletion = () => {
    if (selectedFileToUpdate) {
      deleteFileMutation.mutate(selectedFileToUpdate?.fileId);
    }
  };

  const queryClient = useQueryClient();
  const deleteFileMutation = useMutation({
    mutationFn: deleteUploadedFile,
    onSuccess: (data) => {
      toast.success(data.message);
      queryClient.invalidateQueries({
        queryKey: ["applicantProfile"],
      });
      queryClient.refetchQueries({
        queryKey: ["applicantProfile"],
      });
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.error(error.response?.data.message);
    },
  });

  const renderFile = (file: ApplicantUploadResponseDto, index: number) => {
    const fileIcon = (() => {
      if (file.fileName.endsWith(".xslx"))
        return (
          <FaFileExcel
            className="text-green-300"
            size={isMediumScreen ? 100 : 24}
          />
        );
      if (file.fileName.endsWith(".pdf"))
        return (
          <FaFilePdf
            className="text-red-500"
            size={isMediumScreen ? 100 : 24}
          />
        );

      return <File size={isMediumScreen ? 100 : 24} />;
    })();
    if (!isMediumScreen)
      return (
        <div className="break-all space-y-2" key={index}>
          <Card className="w-full">
            <CardContent className="p-2 flex justify-between items-center">
              <div className="flex gap-2 items-center w-[80%]">
                <div className="ml-2">
                  {file.fileName.endsWith(".pdf") ? (
                    fileIcon
                  ) : (
                    <File size={24} />
                  )}
                </div>
                <div className="text-xs w-full flex flex-col gap-1">
                  <p className="truncate">{file.fileName}</p>
                  <p className="truncate">
                    {file.updateDate && (
                      <>
                        <b>Last Modified: </b>
                        {new Date(file.updateDate).toLocaleDateString()}
                      </>
                    )}
                  </p>
                </div>
              </div>

              <div className="">
                <ActionButtons
                  dropdownIsOpen={dropdownIsOpen}
                  setDropdownIsOpen={setDropdownIsOpen}
                  onUpdateFile={() => {
                    setDropdownIsOpen(false);
                    setIsUpdateFileDialogOpen(true);
                    setSelectedFileToUpdate({
                      fileId: file.id,
                      fileName: file.fileName,
                    });
                    setFileTypeToUpload(file.fileTypeId);
                  }}
                  onDeleteFile={() => {
                    setDropdownIsOpen(false);
                    setIsDeleteConfirmationOpen(true);
                    setSelectedFileToUpdate({
                      fileId: file.id,
                      fileName: file.fileName,
                    });
                    setModalConfirmationDescription(
                      `You are about to remove the uploaded file: ${file.fileName}`,
                    );
                  }}
                  onDownloadFile={() => {
                    setDropdownIsOpen(false);
                    onDownloadFile(file.id);
                  }}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      );
    return (
      <div className="break-all space-y-2" key={index}>
        <Card className="min-h-32 relative">
          <CardContent className="py-3 px-3 space-y-2">
            <div className="flex justify-center items-center gap-3 ">
              {file.fileName.endsWith(".pdf") ? fileIcon : <File size={100} />}
            </div>
          </CardContent>
          <div
            className="absolute top-0 right-0
                        "
          >
            <ActionButtons
              dropdownIsOpen={dropdownIsOpen}
              setDropdownIsOpen={setDropdownIsOpen}
              onUpdateFile={() => {
                setDropdownIsOpen(false);
                setIsUpdateFileDialogOpen(true);
                setSelectedFileToUpdate({
                  fileId: file.id,
                  fileName: file.fileName,
                });
                setFileTypeToUpload(file.fileTypeId);
              }}
              onDeleteFile={() => {
                setDropdownIsOpen(false);
                setIsDeleteConfirmationOpen(true);
                setSelectedFileToUpdate({
                  fileId: file.id,
                  fileName: file.fileName,
                });
                setModalConfirmationDescription(
                  `You are about to remove the uploaded file: ${file.fileName}`,
                );
              }}
              onDownloadFile={() => {
                setDropdownIsOpen(false);
                onDownloadFile(file.id);
              }}
            />
          </div>
        </Card>
        <div className="flex justify-between gap-8 max-h-8">
          <span className="line-clamp-2 text-xs font-semibold">
            {file.fileName}
          </span>
          <Button
            onClick={(e) => {
              e.preventDefault();

              window.open(file.filePath, "_blank");
            }}
            variant={"secondary"}
          >
            View
          </Button>
        </div>
      </div>
    );
  };

  if (!isMediumScreen)
    return (
      <section className="space-y-3 px-5 pb-5 mb-6">
        <div className="flex justify-between items-start">
          <h3 className="text-xl font-semibold">Uploads</h3>
        </div>
        <div className="space-y-5 ">
          <div className="">
            <div className="space-y-2">
              <h3 className="text-base font-semibold">English Resume</h3>
              {englishResume ? (
                renderFile(englishResume, 0)
              ) : (
                <Button
                  variant={"outline"}
                  className="text-muted-foreground w-full"
                  onClick={() => {
                    setFileTypeToUpload(1);
                    setCurrentNoOfFile(1);
                    setIsUploadFileDialogOpen(true);
                  }}
                >
                  <Upload size={16} />
                  Upload your English Resume
                </Button>
              )}
            </div>
          </div>

          {foreignResumes && (
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <h3 className="text-base font-semibold">
                  Foreign Resume/Rirekisho/Shokumukeirekisho
                </h3>
              </div>
              {/* <div className="grid grid-cols-3 items-start gap-x-5"> */}
              <div className="space-y-2">
                {foreignResumes.map((foreignResume, index) => {
                  return renderFile(foreignResume, index);
                })}

                {canAddForeignResume && (
                  <Button
                    variant={"outline"}
                    className="text-muted-foreground w-full"
                    onClick={() => {
                      setFileTypeToUpload(2);
                      setCurrentNoOfFile(foreignResumes.length);
                      setIsUploadFileDialogOpen(true);
                    }}
                  >
                    <Upload />
                    Upload your Foreign Resume
                  </Button>
                )}
              </div>
            </div>
          )}

          {certificates && (
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <h3 className="text-base font-semibold">
                  Uploaded Certificates
                </h3>
              </div>
              {/* <div className="grid grid-cols-3 items-start gap-x-5"> */}
              <div className="space-y-2">
                {certificates.map((certificate, index) => {
                  return renderFile(certificate, index);
                })}

                {canAddCertificate ? (
                  <Button
                    variant={"outline"}
                    className="text-muted-foreground w-full"
                    onClick={() => {
                      setFileTypeToUpload(3);
                      setCurrentNoOfFile(certificates.length);
                      setIsUploadFileDialogOpen(true);
                    }}
                  >
                    <Upload />
                    Upload certificate
                  </Button>
                ) : null}
              </div>
            </div>
          )}

          {portolios && (
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <h3 className="text-base font-semibold">Uploaded Portfolios</h3>
              </div>
              <div className="space-y-2">
                {portolios.map((portfolio, index) => {
                  return renderFile(portfolio, index);
                })}

                {canAddPortfolio && (
                  <Button
                    variant={"outline"}
                    className="text-muted-foreground w-full"
                    onClick={() => {
                      setFileTypeToUpload(4);
                      setCurrentNoOfFile(portolios.length);
                      setIsUploadFileDialogOpen(true);
                    }}
                  >
                    <Upload />
                    Upload portfolio
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>

        <UploadFileDialog
          isOpen={isUploadFileDialogOpen}
          onOpenChange={setIsUploadFileDialogOpen}
          fileTypeToUpload={fileTypeToUpload}
          currentNoOfFile={currentNoOfFile}
          onUpload={handleSuccesfulUpload}
        />
        <UpdateFileDialog
          isOpen={isUpdateFileDialogOpen}
          onOpenChange={setIsUpdateFileDialogOpen}
          fileTypeToUpload={fileTypeToUpload}
          fileToUpdate={selectedFileToUpdate}
        />

        <DeleteConfirmationModal
          title={"Confirm Uploaded File Deletion"}
          description={modalConfirmationDescription}
          isOpen={isDeleteConfirmationOpen}
          onOpenChange={setIsDeleteConfirmationOpen}
          onConfirm={handleFileDeletion}
        />
      </section>
    );

  return (
    <section className="space-y-3 px-5 pb-5 ">
      <div className="flex justify-between items-start">
        <h3 className="text-xl font-semibold">Uploads</h3>
      </div>

      <div className="space-y-10 ">
        <div className="w-[90%] grid grid-cols-3 gap-4">
          <div className="space-y-2">
            <h3 className="text-base font-semibold">English Resume</h3>
            {englishResume ? (
              renderFile(englishResume, 0)
            ) : (
              <Card className=" flex flex-col justify-center border-dashed border-2 h-44">
                <CardContent className="py-3 px-3 flex justify-center gap-x-2 items-center space-y-2">
                  <Button
                    variant={"outline"}
                    className="text-muted-foreground"
                    onClick={() => {
                      setFileTypeToUpload(1);
                      setCurrentNoOfFile(1);
                      setIsUploadFileDialogOpen(true);
                    }}
                  >
                    <Upload size={16} />
                    Upload your English Resume
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {foreignResumes && (
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-semibold">
                Foreign Resume/Rirekisho/Shokumukeirekisho
              </h3>
            </div>
            {/* <div className="grid grid-cols-3 items-start gap-x-5"> */}
            <div className="w-[90%] grid grid-cols-3 gap-4">
              {foreignResumes.map((foreignResume, index) => {
                return renderFile(foreignResume, index);
              })}

              {canAddForeignResume ? (
                <Card className="flex flex-col justify-center border-dashed border-2 h-44">
                  <CardContent className="py-3 px-3 flex flex-col items-center space-y-2">
                    <Button
                      variant={"outline"}
                      className="text-muted-foreground "
                      onClick={() => {
                        setFileTypeToUpload(2);
                        setCurrentNoOfFile(foreignResumes.length);
                        setIsUploadFileDialogOpen(true);
                      }}
                    >
                      <Upload />
                      Upload your Foreign Resume
                    </Button>
                  </CardContent>
                </Card>
              ) : null}
            </div>
          </div>
        )}

        {certificates && (
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-semibold">Uploaded Certificates</h3>
            </div>
            {/* <div className="grid grid-cols-3 items-start gap-x-5"> */}
            <div className="w-[90%] grid grid-cols-3 gap-4">
              {certificates.map((certificate, index) => {
                return renderFile(certificate, index);
              })}

              {canAddCertificate ? (
                <Card className="flex flex-col justify-center border-dashed border-2 h-44">
                  <CardContent className="py-3 px-3 flex flex-col items-center space-y-2">
                    <Button
                      variant={"outline"}
                      className="text-muted-foreground "
                      onClick={() => {
                        setFileTypeToUpload(3);
                        setCurrentNoOfFile(certificates.length);
                        setIsUploadFileDialogOpen(true);
                      }}
                    >
                      <Upload />
                      Upload certificate
                    </Button>
                  </CardContent>
                </Card>
              ) : null}
            </div>
          </div>
        )}

        {portolios && (
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-semibold">Uploaded Portfolios</h3>
            </div>
            <div className="w-[90%] grid grid-cols-3 gap-4">
              {portolios.map((portfolio, index) => {
                return renderFile(portfolio, index);
              })}

              {canAddPortfolio ? (
                <Card className="flex flex-col justify-center border-dashed border-2 h-44">
                  <CardContent className="py-2 px-3 flex flex-col items-center space-y-2">
                    <Button
                      variant={"outline"}
                      className="text-muted-foreground"
                      onClick={() => {
                        setFileTypeToUpload(4);
                        setCurrentNoOfFile(portolios.length);
                        setIsUploadFileDialogOpen(true);
                      }}
                    >
                      <Upload />
                      Upload portfolio
                    </Button>
                  </CardContent>
                </Card>
              ) : null}
            </div>
          </div>
        )}
      </div>

      <UploadFileDialog
        isOpen={isUploadFileDialogOpen}
        onOpenChange={setIsUploadFileDialogOpen}
        fileTypeToUpload={fileTypeToUpload}
        currentNoOfFile={currentNoOfFile}
        onUpload={handleSuccesfulUpload}
      />
      <UpdateFileDialog
        isOpen={isUpdateFileDialogOpen}
        onOpenChange={setIsUpdateFileDialogOpen}
        fileTypeToUpload={fileTypeToUpload}
        fileToUpdate={selectedFileToUpdate}
      />

      <DeleteConfirmationModal
        title={"Confirm Uploaded File Deletion"}
        description={modalConfirmationDescription}
        isOpen={isDeleteConfirmationOpen}
        onOpenChange={setIsDeleteConfirmationOpen}
        onConfirm={handleFileDeletion}
      />
    </section>
  );
};

export default ApplicantUploads;
