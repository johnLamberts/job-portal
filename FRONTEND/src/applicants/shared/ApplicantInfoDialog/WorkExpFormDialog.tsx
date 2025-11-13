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
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getApplicantExperience,
  updateApplicantExperiences,
} from "@/services/applicant/applicantProfileService";
import {
  ICreateApplicantExperience,
  UpdateApplicantExperience,
} from "@/models/applicantModels/applicantProfile";
import { useForm } from "react-hook-form";
import { formatDate } from "@/helpers/dateFormatter";
import AddEditRoleDialog from "./AddEditRoleDialog";
import { Spinner } from "@/components/ui/spinner";
import { AxiosError } from "axios";
import { toast } from "sonner";
import DeleteConfirmationModal from "@/applicants/pages/Profile/components/DeleteConfirmationModal";

type Props = {
  onNextPage: (data: ICreateApplicantExperience[]) => void; // This prop is used during registration for clicking "Next" btn
  onPrevPage: () => void; // This prop is used during registration for clicking "Prev" btn

  actionType: "afterRegistration" | "update"; // whether this modal is used after registration or for updating profile
  currentFormValues: ICreateApplicantExperience[] | undefined;
  onCancelProfileUpdate: () => void; // This prop is used when canceling profile update
};

const WorkExpFormDialog = ({
  onNextPage,
  onPrevPage,
  actionType,
  currentFormValues,
  onCancelProfileUpdate,
}: Props) => {
  const [isAddRoleDialogOpen, setIsAddRoleDialogOpen] = useState(false);
  const [isEditingExperience, setIsEditingExperience] = useState(false);
  const [selectedWorkExp, setSelectedWorkExp] =
    useState<UpdateApplicantExperience | null>(null);

  const form = useForm<UpdateApplicantExperience[]>({
    defaultValues: [
      {
        id: 0,
        companyName: "",
        position: "",
        industry: "",
        location: "",
        description: "",
        start: undefined,
        end: undefined,
      },
    ],
  });

  const {
    data: applicantWorkExp,
    isLoading,
    error,
  } = useQuery({
    queryFn: getApplicantExperience,
    queryKey: ["applicant-experience"],
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });

  const [workExperiencesToUpdate, setWorkExperiencesToUpdate] = useState<
    UpdateApplicantExperience[]
  >([]);

  const [currentIndexToEdit, setCurrentIndexToEdit] = useState(0);

  const [isDeleteConfirmationModalOpen, setIsDeleteConfirmationModalOpen] =
    useState(false);

  useEffect(() => {
    if (actionType == "afterRegistration" && currentFormValues != undefined) {
      setWorkExperiencesToUpdate(
        currentFormValues.map((exp) => {
          const updateApplicantExperience: UpdateApplicantExperience = {
            id: exp.id,
            companyName: exp.companyName,
            position: exp.position,
            industry: exp.industry,
            location: exp.location,
            description: exp.description,
            start: exp.start.toString().split("T")[0], // exclude time
            end: exp.end ? exp.end.toString().split("T")[0] : undefined, // exclude time
            isStillInRole: exp.isStillInRole,
          };
          return updateApplicantExperience;
        }),
      );
    } else {
      if (applicantWorkExp?.length) {
        // form.reset(applicantWorkExp); // Reset the form with the fetched data

        // Map into UpdateApplicantExperience type and set the state
        setWorkExperiencesToUpdate(
          applicantWorkExp.map((exp) => {
            const updateApplicantExperience: UpdateApplicantExperience = {
              id: exp.id,
              companyName: exp.companyName,
              position: exp.position,
              industry: exp.industry,
              location: exp.location,
              description: exp.description,
              start: exp.start.toString().split("T")[0], // exclude time
              end: exp.end ? exp.end.toString().split("T")[0] : undefined, // exclude time
              isStillInRole: exp.isStillInRole,
            };
            return updateApplicantExperience;
          }),
        );
      }
    }
  }, [applicantWorkExp, form]);

  const handleUpdateWorkExperience = (
    data: UpdateApplicantExperience,
    indexToEdit: number,
  ) => {
    if (isEditingExperience) {
      // Update the existing experience
      setWorkExperiencesToUpdate(
        workExperiencesToUpdate.map((exp, index) => {
          return index === indexToEdit ? data : exp;
        }),
      );
    } else {
      // Add the new work experience
      setWorkExperiencesToUpdate((experiences) => [...experiences, data]);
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
      setWorkExperiencesToUpdate(
        workExperiencesToUpdate.filter(
          (workExp, index) => index !== workExpToRemove,
        ),
      );
    }
  };

  const [isRefetching, setIsRefetching] = useState(false);

  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: updateApplicantExperiences,
    onSuccess: async (response) => {
      setIsRefetching(true);
      await queryClient.invalidateQueries({
        queryKey: ["applicantProfile", "applicantExperience"],
      });
      await queryClient.refetchQueries({
        queryKey: ["applicantProfile"],
      });
      setIsRefetching(false);
      toast.success(response.message);
      onCancelProfileUpdate();
    },
    onError: (error: AxiosError<{ message: string }>) => {
      console.error("Update error: ", error.message);
      toast.error(error.response?.data.message);
    },
  });

  const onSaveProfile = () => {
    if (actionType == "afterRegistration") {
      // Proceed to next page
      onNextPage(workExperiencesToUpdate);
      onCancelProfileUpdate();
    } else {
      // Hit the API and update the applicant work experience
      if (workExperiencesToUpdate.length) {
        mutation.mutate(workExperiencesToUpdate);
      }
    }
  };

  if (isLoading && actionType == "update") {
    return <p className="text-center">Loading...</p>;
  }

  if (error && actionType == "update") {
    return (
      <div className="flex flex-col items-center justify-center text-center ">
        <p>Oops, couldn't load your work experiences at the moment...</p>
        <p>Error: {error.message}</p>
        <p>Please try again later</p>
      </div>
    );
  }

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
        className="h-[calc(100vh-350px)] mt-2 pr-6 pb-6 relative"
        viewportRef={null}
      >
        {/* <form> */}
        {workExperiencesToUpdate &&
          workExperiencesToUpdate.map((workExp, index) => {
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
                          onClick={() => {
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
                          variant="destructive"
                          onClick={() =>
                            handleOpenDeleteConfirmationModal(index)
                          }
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
                        : formatDate(workExp.end)}
                    </CardDescription>
                  </CardContent>
                </CardTitle>
              </Card>
            );
          })}

        <div
          className={`${
            workExperiencesToUpdate.length
              ? "justify-end"
              : "justify-center mt-2"
          } flex `}
        >
          <Button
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

        {actionType === "afterRegistration" ? (
          <div className="flex justify-between items-center gap-2 mt-8">
            <Button variant="outline" onClick={() => onPrevPage()}>
              Previous
            </Button>
            <Button onClick={() => onSaveProfile()}>Next</Button>
          </div>
        ) : (
          <div className="flex justify-end items-center gap-2 mt-8">
            {/* This will be changed in to cancel */}
            <Button variant="outline" onClick={() => onCancelProfileUpdate()}>
              Cancel
            </Button>
            <Button onClick={() => onSaveProfile()}>
              {isRefetching ? (
                <>
                  Saving...{" "}
                  <Spinner className="text-white" show={isRefetching} />
                </>
              ) : (
                "Save"
              )}
            </Button>
          </div>
        )}
        {/* </form> */}
      </ScrollArea>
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
        title={"Confirm Deletion of Work Experience"}
        isOpen={isDeleteConfirmationModalOpen}
        onOpenChange={setIsDeleteConfirmationModalOpen}
        onConfirm={handleRemoveWorkExperience}
      />
    </>
  );
};

export default WorkExpFormDialog;
