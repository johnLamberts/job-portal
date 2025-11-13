import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogHeader,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import {
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { Phone, Mail, Download } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getAge } from "@/helpers/dateFormatter";
import {
  IDownloadSingleApplicantRequest,
  IUpdateApplicantStatusRequest,
  JobApplicationStatusEnum,
} from "@/models/clientModels/IAppliedApplicant";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { _clientjobService } from "@/services/client/AppliedApplicantsService";
import DownloadSelectionDialog from "./DownloadSelectionDialog";
import { toast } from "sonner";
import { z } from "zod";
import { Controller, FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Spinner } from "@/components/ui/spinner";
import { AxiosError } from "axios";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const UpdateStatusSchema = z.object({
  status: z.string({ message: "Please select the status" }),
});

type UpdateStatusFormType = z.infer<typeof UpdateStatusSchema>;

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  jobId: number | null;
  jobTitle: string;
  applicantIdToUpdate: string | null;
};

const UpdateApplicantStatusDialog = ({
  isOpen,
  onOpenChange,
  jobId,
  jobTitle,
  applicantIdToUpdate,
}: Props) => {
  const {
    data: applicantToUpdate,
    isLoading,
    error,
  } = useQuery({
    queryFn: () =>
      _clientjobService.getAppliedApplicantPersonalDetailById(
        jobId,
        applicantIdToUpdate
      ),
    queryKey: ["applicantDetailToUpdate", applicantIdToUpdate],
    enabled: applicantIdToUpdate != null && jobId != null,
    refetchOnWindowFocus: false,
  });

  const form = useForm<UpdateStatusFormType>({
    resolver: zodResolver(UpdateStatusSchema),
    defaultValues: {
      status: JobApplicationStatusEnum.Applied,
    },
  });

  useEffect(() => {
    if (applicantToUpdate) {
      form.reset({ status: applicantToUpdate.jobApplicationStatus });
    }
  }, [applicantToUpdate]);

  const [isDownloadSelectionModalOpen, setIsDownloadSelectionModalOpen] =
    useState(false);

  const handleOpenDownloadSelectionModal = () => {
    console.log("clicked");
    setIsDownloadSelectionModalOpen(true);
  };

  const handleOpenDownloadSelectionDialog = (e) => {
    e.preventDefault();
    setIsDownloadSelectionModalOpen(true);
  };

  const [resumeToDownloadOption, setResumeToDownloadOption] = useState<
    "auto" | "raw" | "both" | undefined
  >(undefined);

  const queryClient = useQueryClient();

  const updateStatusMutation = useMutation({
    mutationFn: ({
      jobId,
      applicantIdToUpdate,
      request,
    }: {
      jobId: number;
      applicantIdToUpdate: string;
      request: IUpdateApplicantStatusRequest;
    }) =>
      _clientjobService.updateApplicantStatus({
        jobId,
        applicantIdToUpdate,
        request,
      }),
    onSuccess: (response) => {
      console.log(response);
      toast.success(response.message);
      queryClient.invalidateQueries({
        queryKey: ["appliedApplicants"],
      });
      queryClient.invalidateQueries({
        queryKey: ["applicantDetailToUpdate"],
      });
      queryClient.invalidateQueries({
        queryKey: ["statusCountSummary"],
      });

      queryClient.refetchQueries({
        queryKey: ["appliedApplicants"],
      });
      queryClient.refetchQueries({
        queryKey: ["applicantDetailToUpdate"],
      });
      queryClient.refetchQueries({
        queryKey: ["statusCountSummary"],
      });
      onOpenChange(false);
    },
    onError: (error: AxiosError<{ message: string }>) => {
      if (error.response?.status == 400) {
        toast.warning(error.response?.data.message);
      } else {
        toast.error(error.response?.data.message);
      }
    },
  });

  const getStatusLabel = (status: string | undefined) => {
    switch (status) {
      case "ActiveFile":
        return "Active File";
      case "Applied":
        return "For Review";
      default:
        return status;
    }
  };

  const handleUpdateStatus = (formValues: UpdateStatusFormType) => {
    // Get form data and wrap it in the request object
    const request: IUpdateApplicantStatusRequest = {
      updatedStatus: formValues.status,
    };
    if (jobId && applicantIdToUpdate) {
      updateStatusMutation.mutate({
        jobId,
        applicantIdToUpdate,
        request,
      });
    }
  };

  const downloadResumeMutation = useMutation({
    mutationFn: (param: {
      request: IDownloadSingleApplicantRequest;
      downloadType: "single" | "multiple";
      fileName: string;
    }) =>
      _clientjobService.downloadSingleApplicantResume(
        param.request,
        param.fileName
      ),
    onSuccess: (response) => {
      toast.success("Downloaded Successfully!");
    },
    onError: (error: any) => {
      toast.error(error.response.data.message);
    },
  });

  const handleDownloadResume = (selectedOption: "auto" | "raw" | "both") => {
    const fileName = `${jobTitle}_ApplicantsResume_${new Date().toLocaleDateString(
      "en-US",
      {
        month: "numeric",
        day: "numeric",
        year: "numeric",
      }
    )}`;
    setResumeToDownloadOption(selectedOption);
    if (selectedOption == "auto" && applicantIdToUpdate != null) {
      const applicantResumeToDownload: IDownloadSingleApplicantRequest = {
        jobId: jobId,
        applicantId: applicantIdToUpdate,
        includeAutoGenerated: true,
        includeRawResume: false,
      };
      downloadResumeMutation.mutate({
        request: applicantResumeToDownload,
        downloadType: "single",
        fileName: fileName,
      });
    } else if (selectedOption == "raw" && applicantIdToUpdate != null) {
      const applicantResumeToDownload: IDownloadSingleApplicantRequest = {
        jobId: jobId,
        applicantId: applicantIdToUpdate,
        includeAutoGenerated: false,
        includeRawResume: true,
      };
      downloadResumeMutation.mutate({
        request: applicantResumeToDownload,
        downloadType: "single",
        fileName: fileName,
      });
    } else {
      if (applicantIdToUpdate != null) {
        const applicantResumeToDownload: IDownloadSingleApplicantRequest = {
          jobId: jobId,
          applicantId: applicantIdToUpdate,
          includeAutoGenerated: true,
          includeRawResume: true,
        };
        downloadResumeMutation.mutate({
          request: applicantResumeToDownload,
          downloadType: "single",
          fileName: fileName,
        });
      }
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-2xl"
        onInteractOutside={(e) => e.preventDefault()}
      >
        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(handleUpdateStatus)}>
            {isLoading && (
              <div className="flex flex-col justify-center items-center bg-background border border-border mt-1 rounded-md shadow-sm">
                <div>Loading</div>
                <Spinner size={"large"} />
              </div>
            )}

            {applicantToUpdate && (
              <div className="space-y-4">
                <DialogHeader>
                  <DialogTitle className="text-xl font-bold">
                    Update Applicant Status
                  </DialogTitle>
                </DialogHeader>

                <Card>
                  <CardContent className="py-4 space-y-3">
                    {/* For Personal Information */}
                    <div className="flex justify-between items-start ">
                      <div>
                        <div className="flex items-center gap-4">
                          <Avatar
                            style={{ width: "55px", height: "55px" }}
                            // className="absolute bottom-[-35px] left-[20px]"
                            className=""
                          >
                            <AvatarImage
                              src={applicantToUpdate?.avatarFilePath}
                              alt="@shadcn"
                            />
                            <AvatarFallback>
                              {applicantToUpdate?.firstName[0].toUpperCase()}{" "}
                              {applicantToUpdate?.lastName[0].toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex flex-col">
                            <h3 className="text-lg font-semibold text-muted-foreground">
                              {applicantToUpdate?.firstName}{" "}
                              {applicantToUpdate.lastName}{" "}
                              {applicantToUpdate.nickName &&
                                `(${applicantToUpdate.nickName})`}
                            </h3>
                            <p className="text-muted-foreground text-base">
                              {getAge(new Date(applicantToUpdate.birthDate))} |{" "}
                              {applicantToUpdate?.nationality} |{" "}
                              {applicantToUpdate?.gender}
                            </p>
                            <p className="text-muted-foreground text-base">
                              {applicantToUpdate?.currentAddress},{" "}
                              {applicantToUpdate?.country}
                            </p>
                          </div>
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        type="button"
                        onClick={(e) => setIsDownloadSelectionModalOpen(true)}
                      >
                        <Download /> Download Resume
                      </Button>
                    </div>

                    {/* Contact Details */}

                    <div className="flex items-start gap-x-3">
                      <div className="flex flex-col gap-x-1">
                        {applicantToUpdate.applicantPhoneNumbers &&
                          applicantToUpdate.applicantPhoneNumbers.map(
                            (phoneNum, index) => {
                              return (
                                <div
                                  key={index}
                                  className="flex items-center gap-x-2"
                                >
                                  <Phone className="h-4 w-4 text-muted-foreground" />
                                  <p className="text-muted-foreground text-sm">
                                    ({phoneNum.countryCode}){" "}
                                    {phoneNum.phoneNumber}
                                  </p>
                                </div>
                              );
                            }
                          )}
                      </div>

                      <div className="flex gap-x-1 items-center">
                        <Mail className="text-muted-foreground" size={18} />
                        <p className="text-muted-foreground text-base">
                          {applicantToUpdate.email}
                        </p>
                      </div>
                    </div>

                    <div>
                      <Badge
                        className={cn(
                          "w-fit text-xs font-semibold rounded p-1 px-2  ",
                          {
                            "bg-blue-100 text-blue-800":
                              applicantToUpdate.jobApplicationStatus ==
                              "Invited",
                            "bg-yellow-100 text-yellow-800":
                              applicantToUpdate.jobApplicationStatus ==
                              "Applied",
                            "bg-green-100 text-green-800":
                              applicantToUpdate.jobApplicationStatus == "Hired",
                            "bg-purple-100 text-purple-800":
                              applicantToUpdate.jobApplicationStatus ==
                              "ActiveFile",
                            "bg-red-100 text-red-800":
                              applicantToUpdate.jobApplicationStatus ==
                              "Failed",
                          }
                        )}
                      >
                        {getStatusLabel(applicantToUpdate.jobApplicationStatus)}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>

                <div className="my-5 flex flex-col gap-2 w-[50%]">
                  <Label>Applicant Status: </Label>

                  <Controller
                    name="status"
                    control={form.control}
                    render={({ field }) => (
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Set status" />
                        </SelectTrigger>

                        <SelectContent>
                          <SelectGroup>
                            {Object.values(JobApplicationStatusEnum).map(
                              (status) => (
                                <SelectItem key={status} value={status}>
                                  {getStatusLabel(status)}
                                </SelectItem>
                              )
                            )}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    )}
                  />
                  <p className="text-destructive text-sm">
                    {form.formState.errors.status?.message}
                  </p>
                </div>

                <DialogFooter>
                  <Button
                    type="submit"
                    disabled={updateStatusMutation.isPending}
                  >
                    Update
                  </Button>
                </DialogFooter>
              </div>
            )}
            <DownloadSelectionDialog
              isOpen={isDownloadSelectionModalOpen}
              onOpenChange={setIsDownloadSelectionModalOpen}
              onSelectDownloadOption={handleDownloadResume}
              selectedOption={resumeToDownloadOption}
              isDownloading={downloadResumeMutation.isPending}
            />
          </form>
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
};

export default UpdateApplicantStatusDialog;
