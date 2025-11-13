import { z } from "zod";

import { DialogDescription, DialogTitle } from "@radix-ui/react-dialog";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
} from "../ui/dialog";

import { Controller, FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { Image, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { Spinner } from "../ui/spinner";

type Props = {
  title: string;
  onUpload: (uploadedPhotos: File[]) => void;
  isUploading: boolean;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  limit: number | null;
};

const ALLOWED_FILE_TYPES = ["image/jpeg", "image/png"];

const MAX_FILE_SIZE = 5 * 1024 * 1024; // MB

const MultiplePhotoUploadingSchema = z
  .object({
    noOfFileLimit: z.number(),
    files: z
      .array(
        z.object({
          photo: z.instanceof(File, { message: "Please upload a valid image" }),
        })
      )
      .min(1, "Please upload a photo"),
  })
  .superRefine((data, ctx) => {
    const totalNoOfFilesToUpload = data.files.length;

    if (totalNoOfFilesToUpload >= data.noOfFileLimit) {
      ctx.addIssue({
        code: "custom",
        path: ["files"],
        message: `You can only upload up to ${data.noOfFileLimit} photos.`,
      });
      return;
    }

    // Validate each file
    data.files.forEach((file, index) => {
      if (file.photo.size > MAX_FILE_SIZE) {
        ctx.addIssue({
          code: "custom",
          path: ["files"],
          message: `File ${
            index + 1
          } exceeds the 5MB size limit. Please choose a smaller file size`,
        });

        return;
      }

      if (!ALLOWED_FILE_TYPES.includes(file.photo.type)) {
        ctx.addIssue({
          code: "custom",
          path: ["files"],
          message: `File ${
            index + 1
          } is not a valid image file. Allowed types: ${ALLOWED_FILE_TYPES.join(
            ", "
          )}`,
        });
      }
    });
  });
type MultiplePhotoUploadFormType = z.infer<typeof MultiplePhotoUploadingSchema>;

const UploadMultiplePhotoDialog = ({
  isOpen,
  onOpenChange,
  isUploading,
  title = "Logo",
  onUpload,
  limit,
}: Props) => {
  const form = useForm<MultiplePhotoUploadFormType>({
    resolver: zodResolver(MultiplePhotoUploadingSchema),
    defaultValues: {
      noOfFileLimit: undefined,
      files: [],
    },
  });

  useEffect(() => {
    if (limit) {
      form.reset({ noOfFileLimit: limit, files: [] });
    }
  }, [limit]);

  const fileInputRef = useRef<HTMLInputElement | null>(null); // Ref for resetting input

  const handleFileUpload = (filesToUpload: MultiplePhotoUploadFormType) => {
    const formData = new FormData();
    if (filesToUpload) {
      filesToUpload.files.forEach((file) => {
        formData.append("photosToUpload", file.photo);
      });
      const files = filesToUpload.files.map((file) => file.photo);
      onUpload(files);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="md:text-lg font-semibold">
            {title} Uploading
          </DialogTitle>
        </DialogHeader>

        {form.watch("files").length != 0 && (
          <h3 className="text-lg text-muted-foreground">Images to upload</h3>
        )}

        <div className="flex flex-wrap justify-center gap-5">
          {/* List images to upload */}
          {form.watch("files").length > 0 &&
            form.watch("files").map((file) => {
              return (
                <div
                  key={file.photo.name}
                  className="w-[120px] p-2 bg-secondary flex flex-col gap-y-2 justify-center items-center overflow-hidden rounded-sm relative"
                >
                  <X
                    className="absolute top-0 right-2 w-4 hover:cursor-pointer"
                    onClick={() => {
                      form.setValue(
                        "files",
                        form
                          .getValues("files")
                          .filter(
                            (selectedFile) =>
                              selectedFile.photo.name != file.photo.name
                          )
                      );
                      if (fileInputRef.current) {
                        fileInputRef.current.value = "";
                      }
                    }}
                  />

                  <Image className="w-6 h-6" />
                  <p className="text-sm text-wrap line-clamp-1">
                    {file.photo.name}
                  </p>
                </div>
              );
            })}
        </div>

        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(handleFileUpload)}>
            <div className="flex flex-col gap-y-4">
              <div className="flex flex-col gap-y-2">
                <Label>{title}</Label>

                <Controller
                  name="files"
                  control={form.control}
                  render={({ field }) => (
                    <Input
                      type="file"
                      multiple
                      ref={fileInputRef}
                      onChange={(e) => {
                        if (e.target.files) {
                          const files = Array.from(e.target.files).map(
                            (file) => ({ photo: file })
                          );
                          form.setValue("files", files, {
                            shouldValidate: true,
                          });
                        }
                      }}
                    />
                  )}
                />
                <DialogDescription className="text-destructive text-sm">
                  {form.formState.errors.files?.message}
                </DialogDescription>
              </div>

              <DialogFooter>
                <Button type="submit" disabled={isUploading}>
                  {isUploading ? "Uploading..." : "Upload"}{" "}
                  <Spinner className="text-white" show={isUploading} />
                </Button>
              </DialogFooter>
            </div>
          </form>
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
};

export default UploadMultiplePhotoDialog;
