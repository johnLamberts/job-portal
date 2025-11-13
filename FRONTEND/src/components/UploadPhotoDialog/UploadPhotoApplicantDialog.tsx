import { DialogDescription, DialogTitle } from "@radix-ui/react-dialog";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
} from "../ui/dialog";
import { z } from "zod";
import { Controller, FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { Spinner } from "../ui/spinner";
import { useRef, useState } from "react";
import defaultMaleProfile from "@/assets/default-profile-male.jpg";
import defaultFemaleProfile from "@/assets/default-profile-female.jpg";

type Props = {
  purpose: "Logo" | "Background Picture";
  onUpload: (uploadedPhoto: FormData) => void;
  isUploading: boolean;
  currentImage?: string;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  gender?: number;
};

const allowedFileTypes = ["image/jpeg", "image/png"];

const maxSizeMB = 5; // MB

const PhotoUploadingSchema = z.object({
  photo: z.union([
    z
      .instanceof(File, { message: "Please upload a valid file" })
      .refine(
        (file) => {
          return allowedFileTypes.includes(file.type);
        },
        {
          message: `Invalid file type. Allowed file types: ${allowedFileTypes.join(
            ", "
          )}`,
        }
      )
      .refine(
        (file) => {
          return file.size <= maxSizeMB * 1024 * 1024;
        },
        { message: `File size must be less than ${maxSizeMB}MB` }
      ),
    z.string(),
  ]),
});

type PhotoUploadFormType = z.infer<typeof PhotoUploadingSchema>;

const UploadPhotoApplicantDialog = ({
  isOpen,
  onOpenChange,
  currentImage,
  purpose = "Logo",
  onUpload,
  gender,
  isUploading,
}: Props) => {
  const [showLabel, setShowLabel] = useState<boolean>(false);
  const [isremoving, setIsremoving] = useState<boolean>(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const form = useForm<PhotoUploadFormType>({
    resolver: zodResolver(PhotoUploadingSchema),
    defaultValues: {
      photo: currentImage,
    },
  });

  const handleImgClick = () => {
    inputRef.current.click();
  };

  const handleCancel = () => {
    form.reset(
      { photo: currentImage },
      { keepIsValid: false, keepErrors: false }
    );
    onOpenChange(false);
  };

  const handleRemoveImg = (e: any) => {
    e.preventDefault();
    setIsremoving(true);
    form.reset({ photo: "" }, { keepIsValid: false, keepErrors: false });
    const formData = new FormData();
    formData.append("photoToUpload", "");
    onUpload(formData);
  };

  const handleFileUpload = (file: PhotoUploadFormType) => {
    const formData = new FormData();
    if (file) {
      formData.append("photoToUpload", file.photo);
      setIsremoving(false);
      onUpload(formData);
    }
  };

  function setImagePreview(arg0: string) {
    throw new Error("Function not implemented.");
  }

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(val) => {
        if (!val) {
          handleCancel();
        }
        onOpenChange(val);
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="md:text-lg font-semibold">
            {purpose === "Logo" ? "Profile Picture" : purpose} Uploading
          </DialogTitle>
        </DialogHeader>
        <div className="flex justify-center">
          <div
            className="rounded-full overflow-hidden border-8 border-slate-300 hover:cursor-pointer relative"
            onMouseEnter={() => {
              setShowLabel(true);
            }}
            onMouseLeave={() => setShowLabel(false)}
            onClick={handleImgClick}
          >
            <img
              className="object-cover w-52 h-52"
              src={
                form.watch("photo") instanceof File
                  ? URL.createObjectURL(form.watch("photo") as File)
                  : (form.watch("photo") as string) === ""
                  ? gender === 1
                    ? defaultMaleProfile
                    : defaultFemaleProfile
                  : (form.watch("photo") as string)
              }
            />
            {showLabel && (
              <div className="absolute top-0 w-full h-full bg-black/25 justify-center flex items-center opacity-0 hover:opacity-100 transition-all duration-300">
                <p className="font-bold text-xl text-secondary/50">
                  Click to Upload
                </p>
              </div>
            )}
          </div>
        </div>

        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(handleFileUpload)}>
            <div className="flex flex-col gap-y-3">
              {/* <Label>{purpose}</Label> */}

              <Controller
                name="photo"
                control={form.control}
                render={({ field }) => (
                  <Input
                    ref={inputRef}
                    type="file"
                    className="hidden"
                    onChange={(e) => {
                      field.onChange(e.target.files![0]);
                      setImagePreview(URL.createObjectURL(e.target.files![0]));
                    }}
                  />
                )}
              />

              <DialogDescription className="text-destructive text-sm">
                {form.formState.errors.photo?.message}
              </DialogDescription>
            </div>

            <DialogFooter>
              <div className="flex gap-2 w-full">
                <Button
                  type="submit"
                  className="w-full"
                  disabled={!form.formState.isDirty || isUploading}
                >
                  {isUploading == true && isremoving == false
                    ? "Uploading..."
                    : "Upload"}{" "}
                  <Spinner
                    className="text-white"
                    show={isUploading == true && isremoving == false}
                  />
                </Button>
                <Button
                  onClick={handleRemoveImg}
                  variant={"destructive"}
                  className="w-full"
                >
                  {isUploading == false && isremoving == false
                    ? "Remove"
                    : "Removing..."}
                </Button>
              </div>
            </DialogFooter>
          </form>
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
};

export default UploadPhotoApplicantDialog;
