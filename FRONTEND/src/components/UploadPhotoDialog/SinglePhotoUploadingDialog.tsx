import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, FormProvider, useForm } from "react-hook-form";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { useRef } from "react";
import { Spinner } from "../ui/spinner";

type Props = {
  title: string;
  description?: string;
  onUpload: (photoToUpload: File) => void;
  isOpen: boolean;
  isUploading: boolean;
  onOpenChange: (isOpen: boolean) => void;
};

const ALLOWED_FILE_TYPES = ["image/jpeg", "image/png"];

const MAX_FILE_SIZE = 5 * 1024 * 1024; // MB

const SinglePhotoUploadingSchema = z
  .object({
    photo: z.instanceof(File, { message: "Please upload a valid image" }),
  })
  .superRefine((data, ctx) => {
    const file = data.photo;
    // Validate each file

    if (file.size > MAX_FILE_SIZE) {
      ctx.addIssue({
        code: "custom",
        path: ["photo"],
        message: `File exceeds the 5MB size limit. Please choose a smaller file size`,
      });

      return;
    }

    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
      ctx.addIssue({
        code: "custom",
        path: ["photo"],
        message: `File is not a valid image file. Allowed types: ${ALLOWED_FILE_TYPES.join(
          ", "
        )}`,
      });
    }
  });
type SinglePhotoUploadingType = z.infer<typeof SinglePhotoUploadingSchema>;

const SinglePhotoUploadingDialog = ({
  title,
  description,
  onUpload,
  isUploading,
  isOpen,
  onOpenChange,
}: Props) => {
  const form = useForm<SinglePhotoUploadingType>({
    resolver: zodResolver(SinglePhotoUploadingSchema),
    defaultValues: {
      photo: undefined,
    },
  });

  const handleFileUpload = (photoToUpload: SinglePhotoUploadingType) => {
    if (photoToUpload) {
      onUpload(photoToUpload.photo);
    }
  };

  const fileInputRef = useRef<HTMLInputElement | null>(null); // Ref for resetting input

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="md:text-lg font-semibold">
            {title} Uploading
          </DialogTitle>
        </DialogHeader>

        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(handleFileUpload)}>
            <div className="flex flex-col gap-y-4">
              <div className="flex flex-col gap-y-2">
                <Label>{title}</Label>
                <Controller
                  name="photo"
                  control={form.control}
                  render={({ field }) => (
                    <Input
                      type="file"
                      ref={fileInputRef}
                      onChange={(e) => {
                        if (e.target.files) {
                          form.setValue("photo", e.target.files[0], {
                            shouldValidate: true,
                          });
                        }
                      }}
                    />
                  )}
                />
                <DialogDescription className="text-destructive text-sm">
                  {form.formState.errors.photo?.message}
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

export default SinglePhotoUploadingDialog;
