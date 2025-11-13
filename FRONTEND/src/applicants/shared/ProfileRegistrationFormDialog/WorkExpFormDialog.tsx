import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { DialogDescription, DialogTitle } from "@/components/ui/dialog";
import {
  Card,
  CardContent,
  CardDescription,
  CardTitle,
} from "@/components/ui/card";
import { Edit, PlusCircle, Trash } from "lucide-react";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getApplicantExperience,
  updateApplicantExperiences,
} from "@/services/applicant/applicantProfileService";
import {
  ICreateApplicantExperience,
  UpdateApplicantExperience,
} from "@/models/applicantModels/applicantProfile";
import { Control, UseFormReturn } from "react-hook-form";
import { formatDate } from "@/helpers/dateFormatter";
import AddEditRoleDialog from "./AddEditRoleDialog";
import { Spinner } from "@/components/ui/spinner";
import { AxiosError } from "axios";
import { toast } from "sonner";
import DeleteConfirmationModal from "@/applicants/pages/Profile/components/DeleteConfirmationModal";
import { ProfileRegistrationFormType } from "./ProfileRegistrationFormDialog";

type Props = {
  profileForm: UseFormReturn<ProfileRegistrationFormType>; // Pass the central form
  control: Control<ProfileRegistrationFormType>; // Pass the form control
  onNextPage: () => void; // This prop is used during registration for clicking "Next" btn
  onPrevPage: () => void; // This prop is used during registration for clicking "Prev" btn

  actionType: "afterRegistration" | "update"; // whether this modal is used after registration or for updating profile
  currentFormValues: ICreateApplicantExperience[] | undefined;
  onCancelProfileUpdate: () => void; // This prop is used when canceling profile update
};

const WorkExpFormDialog = ({
  profileForm,
  onNextPage,
  onPrevPage,
  actionType,
  currentFormValues,
  onCancelProfileUpdate,
}: Props) => {
  // Opening of Adding Role/Experiences dialog
  const [isAddRoleDialogOpen, setIsAddRoleDialogOpen] = useState(false);

  // Determine whether editing or adding
  const [isEditingExperience, setIsEditingExperience] = useState(false);

  // Holds the selected work experience to be edited or to be removed
  const [selectedWorkExp, setSelectedWorkExp] =
    useState<UpdateApplicantExperience | null>(null);

  // const form = useForm<ExperienceProfileFormType[]>({
  //   defaultValues: [
  //     {
  //       id: 0,
  //       companyName: "",
  //       position: "",
  //       industry: "",
  //       location: "",
  //       description: "",
  //       start: undefined,
  //       end: undefined,
  //     },
  //   ],
  // });

  // const {
  //   data: applicantWorkExp,
  //   isLoading,
  //   error,
  // } = useQuery({
  //   queryFn: getApplicantExperience,
  //   queryKey: ["applicant-experience"],
  //   staleTime: 1000 * 60 * 5,
  // });

  // const [workExperiencesToUpdate, setWorkExperiencesToUpdate] = useState<
  //   UpdateApplicantExperience[]
  // >([]);

  // Use indexing in editing or removing the listed workexperiences
  const [currentIndexToEdit, setCurrentIndexToEdit] = useState(0);

  // Opening and closing of delete confirmation modal
  const [isDeleteConfirmationModalOpen, setIsDeleteConfirmationModalOpen] =
    useState(false);

  const handleUpdateWorkExperience = (
    data: UpdateApplicantExperience,
    indexToEdit: number,
  ) => {
    if (isEditingExperience) {
      // Update the centralized profile form passed as props
      profileForm.setValue(
        "experiences",
        profileForm.getValues("experiences").map((exp, index) => {
          return index === indexToEdit ? data : exp;
        }),
      );
    } else {
      // Add the new work experience
      profileForm.setValue(
        "experiences",
        [...profileForm.getValues("experiences"), data],
        { shouldDirty: true },
      );

      setIsEditingExperience(false);
      setSelectedWorkExp(null);
    }
  };

  const [workExpToRemove, setWorkExpToRemove] = useState<number | null>(null);

  const handleOpenDeleteConfirmationModal = (workExpId: number) => {
    setIsDeleteConfirmationModalOpen(true);
    console.log("ID: ", workExpId);
    setWorkExpToRemove(workExpId);
  };

  const handleRemoveWorkExperience = () => {
    if (workExpToRemove != null) {
      profileForm.setValue(
        "experiences",
        profileForm
          .getValues("experiences")
          .filter((workExp, index) => index !== workExpToRemove),
        { shouldDirty: true },
      );
    }
  };

  const [isRefetching, setIsRefetching] = useState(false);

  return (
    <>
      <div className="mt-3 pr-6">
        <DialogTitle className="text-center flex justify-center items-center gap-3 text-2xl font-bold mb-2">
          Work Experiences
        </DialogTitle>
        <div className="w-[80%] mx-auto">
          <DialogDescription className="text-center text-muted-foreground text-sm">
            (Start with most recent)
          </DialogDescription>
        </div>
      </div>
      <ScrollArea
        className="h-[calc(100vh-450px)] mt-2 pr-6 pb-6 relative"
        viewportRef={null}
      >
        {/* <form> */}
        {profileForm.watch("experiences") &&
          profileForm.getValues("experiences").map((workExp, index) => {
            return (
              <Card key={index} className="hover:shadow-md  mb-4">
                <CardTitle>
                  <CardContent className="px-4 py-2">
                    <div className="flex justify-between items-center">
                      <CardTitle className="">
                        {/* Junior Software Engineer */}
                        {workExp.position}
                      </CardTitle>
                      <div className="flex gap-2 items-center">
                        <Button
                          size="icon"
                          variant="outline"
                          onClick={(e) => {
                            e.preventDefault();
                            setIsEditingExperience(true);
                            setSelectedWorkExp(workExp);
                            setIsAddRoleDialogOpen(true);
                            setCurrentIndexToEdit(index);
                          }}
                        >
                          <Edit />
                        </Button>

                        <Button
                          size="icon"
                          type="button"
                          variant="destructive"
                          onClick={(e) => {
                            e.preventDefault();
                            handleOpenDeleteConfirmationModal(index);
                          }}
                        >
                          <Trash />
                        </Button>
                      </div>
                    </div>

                    <CardDescription className="font-semibold">
                      {/* Seiko-IT Solution Philippines Inc */}
                      {workExp.companyName}
                    </CardDescription>
                    <CardDescription className="text-muted-foreground">
                      {/* Sept. 2024 - Present (1 month) */}
                      {formatDate(workExp.start)} -{" "}
                      {workExp.isStillInRole
                        ? "Present"
                        : formatDate(workExp.end ? workExp.end : "")}
                    </CardDescription>
                  </CardContent>
                </CardTitle>
              </Card>
            );
          })}

        <div
          className={`${
            profileForm.watch("experiences").length
              ? "justify-end"
              : "justify-center mt-2"
          } flex `}
        >
          <Button
            type="button"
            variant="outline"
            onClick={(e) => {
              e.preventDefault();
              setSelectedWorkExp(null);
              setIsAddRoleDialogOpen(true);
              setIsEditingExperience(false);
            }}
          >
            <PlusCircle className="mr-2" /> Add Role
          </Button>
        </div>

        {/* </form> */}
      </ScrollArea>
      {actionType === "afterRegistration" ? (
        <div className="flex justify-between items-center gap-2 mt-8">
          <Button type="button" variant="outline" onClick={() => onPrevPage()}>
            Previous
          </Button>
          <Button type="button" onClick={onNextPage}>
            Next
          </Button>
        </div>
      ) : (
        <div className="flex justify-end items-center gap-2 mt-8">
          {/* This will be changed in to cancel */}
          <Button
            type="button"
            variant="outline"
            onClick={() => onCancelProfileUpdate()}
          >
            Cancel
          </Button>
          <Button onClick={() => console.log("Do saving...")}>
            {isRefetching ? (
              <>
                Saving... <Spinner className="text-white" show={isRefetching} />
              </>
            ) : (
              "Save"
            )}
          </Button>
        </div>
      )}
      <AddEditRoleDialog
        indexToEdit={currentIndexToEdit}
        isOpen={isAddRoleDialogOpen}
        onOpenChange={setIsAddRoleDialogOpen}
        isEditing={isEditingExperience}
        onUpdateWorkExperience={handleUpdateWorkExperience}
        selectedWorkExperience={selectedWorkExp}
        onClose={() => setIsAddRoleDialogOpen(false)}
      />

      <DeleteConfirmationModal
        title={"Are you sure you want to delete this item?"}
        description="This action cannot be undone. All data associated with this item will be permanently deleted."
        isOpen={isDeleteConfirmationModalOpen}
        onOpenChange={setIsDeleteConfirmationModalOpen}
        onConfirm={handleRemoveWorkExperience}
      />
    </>
  );
};

export default WorkExpFormDialog;
