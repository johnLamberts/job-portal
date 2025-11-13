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
const UploadDocumentFormSchema = z.object({
  fileToUpload: z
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

type UploadDocumentFormType = z.infer<typeof UploadDocumentFormSchema>;

type Props = {
  isOpen: boolean;
  onOpenChange: (val: boolean) => void;
  fileTypeToUpload:
    | "BIR 2303"
    | "BUSINESS PERMIT"
    | "POEA"
    | "ABROAD DOCUMENTS"
    | undefined;
};

const UploadDocumentDialog = ({
  isOpen,
  onOpenChange,
  fileTypeToUpload,
}: Props) => {
  const form = useForm<UploadDocumentFormType>({
    resolver: zodResolver(UploadDocumentFormSchema),
    defaultValues: {
      fileToUpload: undefined,
    },
  });

  const queryClient = useQueryClient();
  const uploadFileMutation = useMutation({
    mutationFn: (documentToUpload: FormData) =>
      _clientUploadedDocumentService.uploadDocument(documentToUpload),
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

  const handleUploadDocument = (data: UploadDocumentFormType) => {
    if (fileTypeToUpload) {
      const formData = new FormData();
      formData.append("FileTypeId", fileTypeToUpload);
      formData.append("UploadedFile", data.fileToUpload);

      uploadFileMutation.mutate(formData);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <h3 className="text-lg font-medium">Upload {fileTypeToUpload}</h3>
        </DialogHeader>
        <form
          onSubmit={form.handleSubmit(handleUploadDocument)}
          className="w-full "
        >
          <div className="pr-6 relative space-y-8">
            <div className="flex flex-col items-start gap-2">
              <Label htmlFor="fileToUpload">{fileTypeToUpload}</Label>
              <Controller
                name={`fileToUpload`}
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
                {form.formState.errors?.fileToUpload?.message}
              </p>
            </div>

            <DialogFooter>
              <div className="flex justify-end">
                <Button type="submit" disabled={uploadFileMutation.isPending}>
                  {uploadFileMutation.isPending ? "Uploading..." : "Upload"}
                  <Spinner
                    className="text-white"
                    show={uploadFileMutation.isPending}
                  />
                </Button>
              </div>
            </DialogFooter>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default UploadDocumentDialog;
