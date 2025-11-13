import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { uploadFile } from "@/services/applicant/applicantProfileService";
import { zodResolver } from "@hookform/resolvers/zod";
import { isPending } from "@reduxjs/toolkit";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { PlusCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const allowedFileTypes = [
  "image/jpeg",
  "image/png",
  "application/pdf",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

const maxSizeMB = 5; // MB

const fileSchema = z.object({
  files: z.array(
    z.object({
      file: z
        .instanceof(File, { message: "Please upload your file" })
        .refine((file) => allowedFileTypes.includes(file.type), {
          message: `Invalid file type. Allowed types: ${allowedFileTypes.join(
            ", ",
          )}`,
        })
        .refine((file) => file.size <= maxSizeMB * 1024 * 1024, {
          message: `File size must be less than ${maxSizeMB}MB.`,
        }),
    }),
  ),
});

type FileSchemaType = z.infer<typeof fileSchema>;

type Props = {
  isOpen: boolean; // Modal state (open or close)
  onOpenChange: (isOpen: boolean) => void; // for closing modal
  fileTypeToUpload: number; // file type (1 = English Resume, 2 = Foreign Resume, 3 = Certificate, 4 = Portfolio)
  currentNoOfFile: number; // max count of file to upload
  onUpload: () => void;
};

const UploadFileDialog = ({
  isOpen,
  onOpenChange,
  fileTypeToUpload,
  currentNoOfFile,
  onUpload,
}: Props) => {
  const fileTypes = [
    { id: 1, name: "English Resume", noOfFileLimit: 1 },
    { id: 2, name: "Foreign Resume", noOfFileLimit: 3 },
    { id: 3, name: "Certificate", noOfFileLimit: 3 },
    { id: 4, name: "Portfolio", noOfFileLimit: 3 },
  ];

  const [fileInputs, setFileInputs] = useState<number[]>([]); // Dynamic file inputs

  const form = useForm<FileSchemaType>({
    resolver: zodResolver(fileSchema),
    defaultValues: {
      files: [{ file: undefined }],
    },
  });

  const {
    fields: fileInputFields,
    append: addFile,
    remove: removeFile,
  } = useFieldArray({ name: "files", control: form.control });

  useEffect(() => {
    form.reset();
  }, [isOpen]);

  const getNoOfFileLimitToUpload = (currentNoOfFile: number) => {
    const fileToUploadLimit = fileTypes.find(
      (fileType) => fileType.id === fileTypeToUpload,
    )?.noOfFileLimit; // no of file that the user can upload based on file type and no. of existing files

    if (fileToUploadLimit) {
      return fileToUploadLimit - currentNoOfFile;
    } else {
      return 0;
    }
  };

  const [files, setFiles] = useState<{
    [key: number]: { file: File | null; label: string };
  }>({}); // Track file and label

  const fileTypeName = fileTypes.find(
    (fileType) => fileType.id === fileTypeToUpload,
  )?.name;

  const handleFileChange = (file: File, index: number, label: string) => {
    if (file) {
      const validationResult = fileSchema.safeParse(file);

      if (validationResult.success) {
        setFiles((prevFiles) => ({
          ...prevFiles,
          [index]: { file, label }, // Store file with its label
        }));
      } else {
        alert(validationResult.error.errors[0].message);
      }
    }
  };

  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: uploadFile,
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({ queryKey: ["applicantProfile"] });
      // await queryClient.refetchQueries({
      //   queryKey: ["applicantProfile"],
      // });

      onUpload();
      toast.success(data);
    },
    onError: (error: any) => {
      if (error.response?.status == 400) {
        console.error("Went inside the error!");
        const axiosError = error as AxiosError<{ message: string }>;
        if (axiosError.response?.status == 400) {
          toast.warning(axiosError.response.data.message);
        }
      }
    },
  });

  const handleSave = (data: FileSchemaType) => {
    // const formData: { file: File; label: string }[] = [];

    const formData = new FormData();

    if (fileTypeName) {
      data.files.forEach((file, index) => {
        if (file) {
          formData.append(fileTypeName, file.file);
        }
      });
    }

    // Prevent default form submission
    // const formData = new FormData();

    // // Append each file and its label to the FormData object
    // Object.keys(data.files).forEach((key) => {
    //   const { file, label } = files[parseInt(key)];
    //   if (file) {
    //     formData.append(label, file); // Append the file
    //     // formData.append(`labels[${key}]`, label);  // Append the corresponding label
    //   } else {
    //   }
    // });

    // Submit the formData, you can use fetch or axios to send this
    console.log("Form Data ready for submission", formData);

    // update profile
    mutation.mutate(formData);

    // Call the save function if valid
    // onSaveProfile();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="md:max-w-xl max-w-sm">
        <div className="pr-6 relative space-y-8">
          <h2 className="text-center text-2xl font-bold">
            Add {fileTypeName ? fileTypeName : ""}
          </h2>

          <form
            onSubmit={form.handleSubmit(handleSave)}
            className="w-full px-2"
          >
            {/* Dynamically added file input fields */}
            {fileInputFields.map((fileInputField, index) => (
              <div key={index} className="grid grid-cols mb-6 gap-4">
                {/* English and Foreign Resume as default inputs */}

                {/* Check whether file user is updating a specific file type (1 = English Resume, 2 = Foreign Resume, 3 = Certificate, 4 = Portfolio)  */}

                <div className="flex flex-col items-start gap-2">
                  <Label htmlFor="fileToUpload">{fileTypeName}</Label>
                  <Controller
                    name={`files.${index}.file`}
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
                    {form.formState.errors?.files?.[index]?.file?.message}
                  </p>
                </div>
              </div>
            ))}

            {/* Add More Button */}
            <div className="flex justify-center">
              {fileInputFields.length <
                getNoOfFileLimitToUpload(currentNoOfFile) && (
                <Button
                  variant="outline"
                  size="lg"
                  onClick={(e) => {
                    e.preventDefault();
                    if (
                      fileInputFields.length <
                      getNoOfFileLimitToUpload(currentNoOfFile)
                    ) {
                      //   setFileInputs((prev) => [...prev, prev.length + 1]); // Add more file inputs
                      addFile({
                        file: undefined,
                      });
                    }
                  }}
                >
                  <PlusCircle /> Add More
                </Button>
              )}
            </div>

            <div className="flex justify-end">
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending ? (
                  <>
                    Uploading...{" "}
                    <Spinner className="text-white" show={mutation.isPending} />
                  </>
                ) : (
                  "Upload"
                )}
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default UploadFileDialog;
