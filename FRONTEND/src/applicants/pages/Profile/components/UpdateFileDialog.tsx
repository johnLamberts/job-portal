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
import { updateUploadedFile } from "@/services/applicant/applicantProfileService";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const allowedFileTypes = [
  "image/jpeg",
  "image/png",
  "application/pdf",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

const fileTypes = [
  { id: 1, name: "English Resume", noOfFileLimit: 1 },
  { id: 2, name: "Foreign Resume", noOfFileLimit: 1 },
  { id: 3, name: "Certificate", noOfFileLimit: 3 },
  { id: 4, name: "Portfolio", noOfFileLimit: 3 },
];

const UpdateFileFormSchema = z.object({
  updatedFile: z
    .instanceof(File, { message: "Please upload your file" })
    .refine((file) => allowedFileTypes.includes(file.type), {
      message: `Invalid file type. Allowed file types: ${allowedFileTypes.join(
        ", ",
      )}`,
    })
    .refine((file) => file.size <= MAX_FILE_SIZE, {
      message: `File size mus be less than ${MAX_FILE_SIZE}MB`,
    }),
});

type UpdateFileFormType = z.infer<typeof UpdateFileFormSchema>;

type Props = {
  isOpen: boolean;
  onOpenChange: (val: boolean) => void;
  fileTypeToUpload: number; // file type (1 = English Resume, 2 = Foreign Resume, 3 = Certificate, 4 = Portfolio)
  fileToUpdate: {
    fileId: number;
    fileName: string;
  } | null;
};

const UpdateFileDialog = ({
  isOpen,
  onOpenChange,
  fileTypeToUpload,
  fileToUpdate,
}: Props) => {
  const fileTypeName = fileTypes.find(
    (fileType) => fileType.id === fileTypeToUpload,
  )?.name;

  const form = useForm<UpdateFileFormType>({
    resolver: zodResolver(UpdateFileFormSchema),
    defaultValues: {
      updatedFile: undefined,
    },
  });

  const queryClient = useQueryClient();
  const updateFileMutation = useMutation({
    mutationFn: ({
      fileId,
      fileToUpload,
    }: {
      fileId: number;
      fileToUpload: FormData;
    }) => updateUploadedFile({ fileId, fileToUpload }),
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({ queryKey: ["applicantProfile"] });
      // await queryClient.refetchQueries({
      //   queryKey: ["applicantProfile"],
      // });
      toast.success(data.message);
      onOpenChange(false);
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.error(error.response?.data.message);
    },
  });

  const handleUpdateFile = (data: UpdateFileFormType) => {
    const formData = new FormData();

    formData.append("updatedFile", data.updatedFile);

    if (fileToUpdate) {
      updateFileMutation.mutate({
        fileId: fileToUpdate.fileId,
        fileToUpload: formData,
      });
    }

    // Call service
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="md:max-w-xl max-w-sm">
        <DialogHeader>
          <h3 className="text-lg font-medium">Update {fileTypeName}</h3>
        </DialogHeader>
        <div className="pr-6 relative space-y-8">
          <h2 className="">
            You are about to <span className="font-medium">replace</span> the
            uploaded{" "}
            <span className="italic underline">"{fileToUpdate?.fileName}"</span>
          </h2>

          <form
            onSubmit={form.handleSubmit(handleUpdateFile)}
            className="w-full px-2"
          >
            <div className="flex flex-col items-start gap-2">
              <Label htmlFor="fileToUpload">Updated {fileTypeName}</Label>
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
                <Button type="submit">
                  {updateFileMutation.isPending ? (
                    <>
                      Uploading...{" "}
                      <Spinner
                        className="text-white"
                        show={updateFileMutation.isPending}
                      />
                    </>
                  ) : (
                    "Upload"
                  )}
                </Button>
              </div>
            </DialogFooter>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default UpdateFileDialog;
