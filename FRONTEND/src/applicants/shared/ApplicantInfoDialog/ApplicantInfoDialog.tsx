import { useEffect, useState } from "react";

import PersonalInformationFormDialog from "./PersonalInformationFormDialog";
import WorkPreferenceForm from "./WorkPreferenceForm";
import EducationFormDialog from "./EducationFormDialog";
import AddSkillFormDialog from "./AddSkillFormDialog";
import LanguageFormDialog from "./LanguageFormDialog";
import WorkExpFormDialog from "./WorkExpFormDialog";
import UploadFilesFormDialog from "./UploadFilesFormDialog";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { PocketIcon } from "lucide-react";
import { ICreateApplicantInfoRequest } from "@/models/applicantModels/IApplicantInformation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createApplicantProfile,
  getApplicantLanguages,
  getApplicantPersonalInfo,
  uploadFile,
} from "@/services/applicant/applicantProfileService";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { hideApplicantInfoDialog } from "@/redux/slices/applicantInfoDialogSlice";
import ProgressBar from "../ProgressBar/ProgressBar";
import { useToast } from "@/hooks/use-toast";
import { showNotificationModal } from "@/redux/slices/notificationModalSlice";

type Props = {};

const ApplicantInfoDialog = ({}: Props) => {
  const isDialogVisible = useSelector(
    (state: RootState) => state.applicantInfoDialog.isDisplayed
  );

  const [currentPage, setCurrentPage] = useState(1);

  const dispatch = useDispatch();

  // const isDialogVisible = true;

  const [applicantInfo, setApplicantInfo] =
    useState<ICreateApplicantInfoRequest | null>(null);

  const { data, isLoading, error } = useQuery({
    queryFn: getApplicantPersonalInfo,
    queryKey: ["applicantPersonalInfo"],
    enabled: useSelector(
      (state: RootState) => state.applicantInfoDialog.isDisplayed
    ),
    refetchOnWindowFocus: false,
  });

  const {
    data: applicantLanguage,
    isLoading: isLanguageLoading,
    error: isLanguageError,
  } = useQuery({
    queryFn: getApplicantLanguages,
    queryKey: ["applicantLanguage"],
    enabled: isDialogVisible,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    if (data) {
      console.log("API call in Applicant Info Dialog is triggered", data);
      setApplicantInfo({
        ...applicantInfo,
        applicantPersonalInfo: {
          ...data,
          updatedApplicantPhoneNumbers: data.applicantPhoneNumbers,
        },
        applicantLanguages: applicantLanguage,
      });
    }

    setCurrentPage(1);
  }, [data, applicantLanguage, isDialogVisible]);

  const handleCloseDialog = () => {
    if (isDialogVisible) {
      dispatch(hideApplicantInfoDialog());
    }
  };

  const { toast } = useToast();

  const queryClient = useQueryClient();

  // Create profile
  const mutation = useMutation({
    mutationFn: createApplicantProfile,
    onSuccess: (response) => {
      dispatch(hideApplicantInfoDialog()); // hide current form dialog
      toast({ title: "Profile was updated!" });
      queryClient.clear();
      // Show notification modal upon successful fill up
      dispatch(
        showNotificationModal({
          title: "Profile Updated!",
          message: "Thank you for providing your details.",
        })
      );
    },
    onError: (error) => {
      console.error(error.message);
    },
  });

  const onSaveApplicantInformation = () => {
    console.log("For submission: ", applicantInfo);
    if (applicantInfo != null) {
      mutation.mutate(applicantInfo);
    }
  };

  // Upload files
  const uploadFileMutation = useMutation({
    mutationFn: uploadFile,
    onSuccess: (data) => {
      if (applicantInfo != null) {
        mutation.mutate(applicantInfo);
      }
    },
  });

  const handleFileUpload = (uploadedFiles: FormData) => {
    uploadFileMutation.mutate(uploadedFiles);
  };

  const steps = [
    { name: "Personal Info" },
    { name: "Preferences" },
    { name: "Languages" },
    { name: "Education" },
    { name: "Experiences" },
    { name: "Skills" },
    { name: "Upload" },
  ];

  const handleFillUpLater = () => {
    dispatch(hideApplicantInfoDialog());
  };

  if (!isLoading && isDialogVisible) {
    return (
      <Dialog open={isDialogVisible} onOpenChange={handleCloseDialog}>
        <DialogContent
          className="max-w-4xl  pr-0"
          onInteractOutside={(e) => e.preventDefault()}
        >
          <DialogHeader>
            <DialogTitle className="text-lg font-bold flex items-center gap-3">
              <PocketIcon />
              Bilingual Jobs{" "}
            </DialogTitle>
          </DialogHeader>

          {/* Progress Status */}
          <section className="pr-6">
            {/* <progress value={currentPage / 7} /> */}
            <ProgressBar currentStep={currentPage} steps={steps} />
          </section>

          <div className="pr-6">
            {currentPage === 1 ? (
              <PersonalInformationFormDialog
                onNextPage={(data) => {
                  // update applciant information state
                  setApplicantInfo({
                    ...applicantInfo,
                    applicantPersonalInfo: data,
                  });
                  setCurrentPage((prev) => prev + 1);
                }}
                actionType={"afterRegistration"}
                currentFormValues={
                  applicantInfo
                    ? applicantInfo.applicantPersonalInfo
                    : undefined
                }
                onFillUpLater={handleFillUpLater}
                onSaveProfile={function (): void {
                  throw new Error("Function not implemented.");
                }}
                onCancelProfileUpdate={function (): void {
                  throw new Error("Function not implemented.");
                }}
              />
            ) : null}

            {currentPage === 2 ? (
              <WorkPreferenceForm
                onNextPage={(data) => {
                  setApplicantInfo({
                    ...applicantInfo,
                    applicantWorkPreferences: data,
                  });
                  setCurrentPage((prev) => prev + 1);
                }}
                onPrevPage={() => {
                  setCurrentPage((prev) => prev - 1);
                }}
                actionType={"afterRegistration"}
                currentFormValues={
                  applicantInfo
                    ? applicantInfo.applicantWorkPreferences
                    : undefined
                }
                onSaveProfile={function (): void {
                  throw new Error("Function not implemented.");
                }}
                onCancelProfileUpdate={function (): void {
                  throw new Error("Function not implemented.");
                }}
              />
            ) : null}

            {currentPage === 3 ? (
              <LanguageFormDialog
                onNextPage={(data) => {
                  setApplicantInfo({
                    ...applicantInfo,
                    applicantLanguages: data,
                  });
                  setCurrentPage((prev) => prev + 1);
                }}
                onPrevPage={() => {
                  setCurrentPage((prev) => prev - 1);
                }}
                actionType={"afterRegistration"}
                currentFormValues={
                  applicantInfo ? applicantInfo?.applicantLanguages : undefined
                }
                onSaveProfile={function (): void {
                  throw new Error("Function not implemented.");
                }}
                onCancelProfileUpdate={function (): void {
                  throw new Error("Function not implemented.");
                }}
              />
            ) : null}

            {currentPage === 4 ? (
              <EducationFormDialog
                onNextPage={(data) => {
                  setApplicantInfo({
                    ...applicantInfo,
                    applicantEducationsWithLicensesAndCerts: data,
                  });
                  setCurrentPage((prev) => prev + 1);
                }}
                onPrevPage={() => {
                  setCurrentPage((prev) => prev - 1);
                }}
                actionType={"afterRegistration"}
                currentFormValues={
                  applicantInfo
                    ? applicantInfo.applicantEducationsWithLicensesAndCerts
                    : undefined
                }
                onSaveProfile={function (): void {
                  throw new Error("Function not implemented.");
                }}
                onCancelProfileUpdate={function (): void {
                  throw new Error("Function not implemented.");
                }}
              />
            ) : null}

            {currentPage === 5 ? (
              <WorkExpFormDialog
                onNextPage={(data) => {
                  setApplicantInfo({
                    ...applicantInfo,
                    applicantExperiences: data,
                  });
                  setCurrentPage((prev) => prev + 1);
                }}
                onPrevPage={() => {
                  setCurrentPage((prev) => prev - 1);
                }}
                actionType={"afterRegistration"}
                currentFormValues={
                  applicantInfo ? applicantInfo.applicantExperiences : undefined
                }
                onCancelProfileUpdate={function (): void {
                  throw new Error("Function not implemented.");
                }}
              />
            ) : null}

            {currentPage === 6 ? (
              <AddSkillFormDialog
                onNextPage={(data) => {
                  setApplicantInfo({
                    ...applicantInfo,
                    applicantSkills: data,
                  });
                  setCurrentPage((prev) => prev + 1);
                }}
                onPrevPage={() => {
                  setCurrentPage((prev) => prev - 1);
                }}
                actionType={"afterRegistration"}
                currentFormValues={
                  applicantInfo ? applicantInfo.applicantSkills : undefined
                }
                onSaveProfile={function (): void {
                  throw new Error("Function not implemented.");
                }}
                onCancelProfileUpdate={function (): void {
                  throw new Error("Function not implemented.");
                }}
              />
            ) : null}

            {currentPage === 7 ? (
              <UploadFilesFormDialog
                onComplete={() => {
                  onSaveApplicantInformation();
                }}
                onPrevPage={() => {
                  setCurrentPage((prev) => prev - 1);
                }}
                actionType={"afterRegistration"}
                onSaveProfile={onSaveApplicantInformation}
                onCancelProfileUpdate={function (): void {
                  throw new Error("Function not implemented.");
                }}
                onUploadFile={handleFileUpload}
              />
            ) : null}
          </div>

          {/* <DialogFooter className='w-full flex justify-between'>
                  
              </DialogFooter> */}
        </DialogContent>
      </Dialog>
    );
  }
};

export default ApplicantInfoDialog;
