import { DialogTitle, Dialog, DialogContent, DialogHeader } from "../ui/dialog";
import { z } from "zod";
import ImageFileInput from "./ImageFileInput";
import { Button } from "../ui/button";
import { HTMLProps, useEffect, useState } from "react";
import { Spinner } from "../ui/spinner";

export interface IAspectRatio {
  w: number | "full";
  h: number | "full";
  unit: "px" | "rem";
}

interface Props extends React.HtmlHTMLAttributes<HTMLDivElement> {
  dialogTitle: string;
  label?: string;
  isUploading: boolean;
  isOpen: boolean;
  currentImgUrl: string | null;
  imgFallBack: string;
  aspectRatio?: IAspectRatio;
  dialogClassName?: string | undefined | HTMLProps<HTMLDivElement>["className"];
  imgPreviewClassName?:
    | string
    | undefined
    | HTMLProps<HTMLImageElement>["className"];
  isBackground?: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onUpload: (file?: File) => void;
  onClear: () => void;
}

const allowedFileTypes = ["image/jpeg", "image/png"];

const maxSizeMB = 5; // MB

const PhotoUploadingSchema = z.object({
  photo: z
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
});

type PhotoUploadFormType = z.infer<typeof PhotoUploadingSchema>;

const UploadPhotoDialog = ({
  isOpen,
  dialogTitle,
  label,
  isUploading,
  currentImgUrl,
  aspectRatio,
  imgFallBack,
  dialogClassName,
  imgPreviewClassName,
  isBackground = false,
  onOpenChange,
  onUpload,
  onClear,
  ...props
}: Props) => {
  const [uploadedImgUrl, setUploadedImgUrl] = useState<string | null>(null);

  useEffect(() => {
    setUploadedImgUrl(currentImgUrl);
  }, [isOpen, currentImgUrl]);
  const [imgFileToUpload, setImgFileToUpload] = useState<File | undefined>(
    undefined
  );

  const [isUpdated, setIsUpdated] = useState(false);

  const [error, setErrors] = useState<z.inferFlattenedErrors<
    typeof PhotoUploadingSchema
  > | null>(null);

  const handleFileChange = (file: File) => {
    const formData: PhotoUploadFormType = {
      photo: file,
    };
    const result = PhotoUploadingSchema.safeParse(formData);

    if (!result.success) {
      setErrors(result.error.flatten());
    } else {
      setErrors(null);
      const url = URL.createObjectURL(file);
      setUploadedImgUrl(url);
      setImgFileToUpload(file);
      setIsUpdated(true);
    }
  };
  console.log(uploadedImgUrl);

  const handleClear = () => {
    if (uploadedImgUrl) {
      URL.revokeObjectURL(uploadedImgUrl);
    }
    setUploadedImgUrl(null);
    setImgFileToUpload(undefined);
    setIsUpdated(false);
  };

  const handleFileUpload = () => {
    const formData = new FormData();
    if (imgFileToUpload) {
      formData.append("photoToUpload", imgFileToUpload);
      onUpload(imgFileToUpload);
    } else {
      onClear(); // clear or remove the current uploaded file
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className={dialogClassName}>
        <DialogHeader>
          <DialogTitle className="md:text-lg font-semibold">
            {dialogTitle}
          </DialogTitle>
        </DialogHeader>

        <ImageFileInput
          label={label ?? "Upload"}
          imgObjUrl={uploadedImgUrl}
          imgFallBack={imgFallBack}
          onFileChange={(file?: File) => {
            if (file) {
              handleFileChange(file);
            }
          }}
          onClear={handleClear}
          // imgPreviewClassName={
          //   aspectRatio &&
          //   `w-[${aspectRatio.w == "full" ? "100%" : aspectRatio.w}${
          //     aspectRatio.w != "full" ? aspectRatio.unit : ""
          //   }] h-[${aspectRatio.h}${
          //     aspectRatio.h != "full" && aspectRatio.unit
          //   }]`
          // }
          imgPreviewClassName={imgPreviewClassName}
          isBackground={isBackground}
        />

        <p>{error?.fieldErrors.photo}</p>
        <div className="flex justify-end">
          <Button
            type="button"
            onClick={() => handleFileUpload()}
            disabled={isUploading || !isUpdated}
          >
            {isUploading ? "Uploading..." : "Upload"}{" "}
            <Spinner className="text-white" show={isUploading} />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default UploadPhotoDialog;
