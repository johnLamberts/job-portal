import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { IUploadedDocumentResponse } from "@/models/clientModels/UploadedDocuments/IUploadedDocumentResponse";
import { _clientUploadedDocumentService } from "@/services/client/UploadedDocument/UploadedDocumentService";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const allowedExtensions = [".jpg", ".jpeg", ".png", ".pdf", ".doc", ".docx"];

const allowedFileTypes = [
  "image/jpeg",
  "image/png",
  "application/pdf",
  // "application/vnd.ms-excel",
  // "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

const maxSizeMB = 5; // MB
const UpdateDocumentFormSchema = z.object({
  updatedFile: z
    .instanceof(File, { message: "Please upload your file" })
    .refine((file) => allowedFileTypes.includes(file.type), {
      message: `Invalid file type. Allowed types: ${allowedExtensions.join(
        ", "
      )}`,
    })
    .refine((file) => file.size <= maxSizeMB * 1024 * 1024, {
      message: `File size must be less than ${maxSizeMB}MB.`,
    }),
});

type UpdateDocumentFormType = z.infer<typeof UpdateDocumentFormSchema>;

type Props = {
  isOpen: boolean;
  onOpenChange: (val: boolean) => void;
  fileToUpdate: IUploadedDocumentResponse | undefined;
};

const UpdateDocumentDialog = ({
  isOpen,
  onOpenChange,
  fileToUpdate,
}: Props) => {
  const form = useForm<UpdateDocumentFormType>({
    resolver: zodResolver(UpdateDocumentFormSchema),
    defaultValues: {
      updatedFile: undefined,
    },
  });

  const queryClient = useQueryClient();
  const updateFileMutation = useMutation({
    mutationFn: (updatedDocument: FormData) =>
      _clientUploadedDocumentService.updateUploadedDocument(updatedDocument),
    onSuccess: (data) => {
      toast.success(data.message);
      queryClient.invalidateQueries({
        queryKey: ["uploadedDocuments"],
      });
      queryClient.refetchQueries({
        queryKey: ["uploadedDocuments"],
      });
      onOpenChange(false);
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.error(error.response?.data.message);
    },
  });

  const handleUploadDocument = (data: UpdateDocumentFormType) => {
    if (fileToUpdate) {
      const updatedDocument = new FormData();

      updatedDocument.append("documentIdToReplace", fileToUpdate.id.toString());
      updatedDocument.append("fileTypeId", fileToUpdate.fileTypeID);
      updatedDocument.append("updatedFile", data.updatedFile);

      // const updateDocumentRequest: IUpdateUploadedDocumentRequest = {
      //   documentIdToReplace: fileToUpdate.id,
      //   fileTypeID: fileToUpdate.fileTypeID,
      //   updatedFile: formData,
      // };

      updateFileMutation.mutate(updatedDocument);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <h3 className="text-lg font-medium">
            Update {fileToUpdate?.fileTypeID}
          </h3>
        </DialogHeader>
        <div className="pr-6 relative space-y-8">
          <h2 className="">
            You are about to <span className="font-medium">replace</span> the
            uploaded {fileToUpdate?.fileTypeID} with a file name of
            <span className="italic underline">"{fileToUpdate?.fileName}"</span>
          </h2>

          <form
            onSubmit={form.handleSubmit(handleUploadDocument)}
            className="w-full px-2"
          >
            <div className="flex flex-col items-start gap-2">
              <Label htmlFor="fileToUpload">
                Updated {fileToUpdate?.fileTypeID}
              </Label>
              <Controller
                name={`updatedFile`}
                control={form.control}
                render={({ field }) => {
                  return (
                    <Input
                      type="file"
                      onChange={(e) => {
                        // handleFileChange(
                        //   e.target.files![0],
                        //   index,
                        //   fileTypeName ? fileTypeName : ""
                        // );
                        field.onChange(e.target.files![0]);
                      }} // Handle file change
                    />
                  );
                }}
              />

              <p className="text-destructive text-sm font-semibold">
                {form.formState.errors?.updatedFile?.message}
              </p>
            </div>

            <DialogFooter>
              <div className="flex justify-end">
                <Button type="submit" disabled={updateFileMutation.isPending}>
                  {updateFileMutation.isPending ? "Uploading..." : "Upload"}
                  <Spinner
                    className="text-white"
                    show={updateFileMutation.isPending}
                  />
                </Button>
              </div>
            </DialogFooter>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default UpdateDocumentDialog;
