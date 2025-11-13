import {
  Dialog,
  DialogHeader,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";

import { ScrollArea } from "@/components/ui/scroll-area";
import { Card } from "@/components/ui/card";
import { CardContent } from "@mui/material";
import { Button } from "@/components/ui/button";
import { Edit, Trash } from "lucide-react";
import { useState } from "react";
import { ICompanyPhotoResponse } from "@/models/clientModels/IClientProfile";
import SinglePhotoUploadingDialog from "@/components/UploadPhotoDialog/SinglePhotoUploadingDialog";
import UploadMultiplePhotoDialog from "@/components/UploadPhotoDialog/UploadMultiplePhotoDialog";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { _clientProfileService } from "@/services/client/ClientProfile/clientProfileService";
import { AxiosError } from "axios";
import DeleteConfirmationModal from "@/applicants/pages/Profile/components/DeleteConfirmationModal";

type Props = {
  companyPhotos: ICompanyPhotoResponse[];
  isOpen: boolean;
  onOpenChange: (value: boolean) => void;
};

const UpdateCompanyPhotosDialog = ({
  companyPhotos,
  isOpen,
  onOpenChange,
}: Props) => {
  const [
    isMultiplePhotoUploadingDialogOpen,
    setIsMultiplePhotoUploadingDialogOpen,
  ] = useState(false);

  const [photoIdToUpdate, setIsPhotoIdToUpdate] = useState<number | undefined>(
    undefined
  );
  const [isUpdatePhotoDialogOpen, setIsUpdatePhotoDialogOpen] = useState(false);

  const [isDeleteAlertDialogOpen, setIsDeleteAlertDialogOpen] = useState(false);

  // For uploading multiple photos
  const queryClient = useQueryClient();
  const companyPhotosUploadMutation = useMutation({
    mutationFn: _clientProfileService.addCompanyPhotos,
    onSuccess: async (response) => {
      await queryClient.invalidateQueries({
        queryKey: ["companyMainProfile"],
      });

      await queryClient.refetchQueries({
        queryKey: ["companyMainProfile"],
      });

      toast.success("Uploaded successfully!");
      setIsMultiplePhotoUploadingDialogOpen(false);
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.error(error.response?.data.message);
    },
  });

  // For updating single photo
  const handleOnUploadMultiplePhotos = (photos: File[]) => {
    if (photos) {
      const formData = new FormData();
      photos.forEach((photo) => {
        formData.append("photosToUpload", photo);
      });

      // Call the mutation
      companyPhotosUploadMutation.mutate(formData);
    }
  };

  const updatePhotoMutation = useMutation({
    mutationFn: _clientProfileService.updateCompanyPhoto,
    onSuccess: async (response) => {
      await queryClient.invalidateQueries({
        queryKey: ["companyMainProfile"],
      });
      await queryClient.refetchQueries({
        queryKey: ["companyMainProfile"],
      });
      toast.success(response.message);
      setIsUpdatePhotoDialogOpen(false);
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.error(error.response?.data.message);
    },
  });

  const handleOnUpdatePhoto = (photo: File) => {
    if (photo && photoIdToUpdate) {
      const formData = new FormData();

      // Ensure the key matches the shape of the request object in the API
      formData.append("photoIdToUpdate", photoIdToUpdate.toString());
      formData.append("updatedPhotoToUpload", photo);

      updatePhotoMutation.mutate(formData);
    }
  };

  const deletePhotoMutation = useMutation({
    mutationFn: _clientProfileService.deleteCompanyPhoto,
    onSuccess: async (response) => {
      await queryClient.invalidateQueries({
        queryKey: ["companyMainProfile"],
      });
      await queryClient.refetchQueries({
        queryKey: ["companyMainProfile"],
      });
      toast.success(response.message);
      setIsUpdatePhotoDialogOpen(false);
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.error(error.response?.data.message);
    },
  });
  const handlePhotoDeletion = () => {
    if (photoIdToUpdate) {
      deletePhotoMutation.mutate({ photoIdToDelete: photoIdToUpdate });
    }
  };

  const handleConfirmPhotoDeletion = (photoIdToDelete: number) => {
    setIsPhotoIdToUpdate(photoIdToDelete);

    setIsDeleteAlertDialogOpen(true);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl pr-0">
        <DialogHeader>
          {/* <DialogTitle>Update Company Photos</DialogTitle> */}
        </DialogHeader>

        <div className="flex justify-between items-center pr-6">
          <DialogTitle>Update Company Photos</DialogTitle>
          <Button onClick={() => setIsMultiplePhotoUploadingDialogOpen(true)}>
            Upload
          </Button>
        </div>

        {companyPhotos.length == 0 ? (
          <div className="h-[calc(100vh-150px)] flex justify-center items-center">
            <p className="text-muted-foreground italic text-center">
              No posted photos yet.
            </p>
          </div>
        ) : (
          <ScrollArea className="h-[calc(100vh-150px)] pr-6" viewportRef={null}>
            <div className="flex flex-col gap-y-3">
              {companyPhotos.map((photo) => (
                <Card key={photo.id}>
                  <CardContent className="pt-6">
                    <div className="flex justify-between items-center">
                      <img
                        src={photo.companyPhotoUrl}
                        alt={`company_photo_${photo.companyId}`}
                        className="h-[100px] w-auto rounded-md border border-border"
                      />

                      <div className="flex items-center gap-x-3">
                        <Button
                          variant={"outline"}
                          size={"icon"}
                          onClick={() => {
                            setIsPhotoIdToUpdate(photo.id);
                            setIsUpdatePhotoDialogOpen(true);
                          }}
                        >
                          <Edit />
                        </Button>

                        <Button
                          variant={"outline"}
                          size={"icon"}
                          onClick={() => handleConfirmPhotoDeletion(photo.id)}
                        >
                          <Trash />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </ScrollArea>
        )}

        <SinglePhotoUploadingDialog
          title={"Update Photo"}
          // description= {`Update/Replace photoIdToUpdate ? photoIdToUpdate ?  `}
          onUpload={handleOnUpdatePhoto}
          isOpen={isUpdatePhotoDialogOpen}
          onOpenChange={setIsUpdatePhotoDialogOpen}
          isUploading={updatePhotoMutation.isPending}
        />

        <UploadMultiplePhotoDialog
          title={"Company Photos"}
          onUpload={handleOnUploadMultiplePhotos}
          isOpen={isMultiplePhotoUploadingDialogOpen}
          onOpenChange={setIsMultiplePhotoUploadingDialogOpen}
          limit={companyPhotos ? 10 - companyPhotos.length : 10}
          isUploading={companyPhotosUploadMutation.isPending}
        />

        <DeleteConfirmationModal
          title={"Confirm Photo Deletion"}
          description="Are you sure you want to delete this photo?"
          isOpen={isDeleteAlertDialogOpen}
          onOpenChange={setIsDeleteAlertDialogOpen}
          onConfirm={handlePhotoDeletion}
        />
      </DialogContent>
    </Dialog>
  );
};

export default UpdateCompanyPhotosDialog;
