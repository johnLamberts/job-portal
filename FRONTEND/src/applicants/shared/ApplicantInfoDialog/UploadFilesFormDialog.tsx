import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import FileInput from "../FileInput"; // Assuming you have this component
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { uploadFile } from "@/services/applicant/applicantProfileService";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "sonner";
import { AxiosError } from "axios";

type Props = {
  onComplete: () => void;
  onPrevPage: () => void;
  actionType: "afterRegistration" | "update";
  onSaveProfile: () => void;
  onCancelProfileUpdate: () => void;
  onUploadFile: (filesToUpload: FormData) => void;
};

const allowedFileTypes = [
  "image/jpeg",
  "image/png",
  "application/pdf",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

const maxFileSize = 5; // MB

const UploadFilesFormDialog = ({
  onComplete,
  onPrevPage,
  actionType,
  onSaveProfile,
  onUploadFile,
}: Props) => {
  const [fileInputs, setFileInputs] = useState<number[]>([1]); // Dynamic file inputs
  const [files, setFiles] = useState<{
    [key: number]: { file: File | null; label: string };
  }>({}); // Track file and label

  const [selectedFileName, setSelectedFileName] = useState("");

  const [isPending, setIsPending] = useState(false);

  const handleFileChange = (file: File, index: number, label: string) => {
    setFiles((prevFiles) => ({
      ...prevFiles,
      [index]: { file, label }, // Store file with its label
    }));
  };

  const handleButtonClick = (e: any) => {
    e.preventDefault();
    if (fileInputs.length < 6) {
      setFileInputs((prev) => [...prev, prev.length + 1]); // Add more file inputs
    }
  };
  const handleFileNameChange = (fileName: string) => {
    setSelectedFileName(fileName);
  };
  const handleSave = (e: any) => {
    e.preventDefault(); // Prevent default form submission

    // Check if files to be upload has any content
    const hasFiles = Object.values(files).some(({ file }) => file);

    if (!hasFiles) {
      console.log(
        "No files to be uploaded. Skipping uploading and proceed with submission of applicant information..."
      );
      // Skipped the file uploading and then proceed to save the applicant information.
      onSaveProfile();
      setIsPending(true);
      return;
    }

    // Construct the form data for uploading the files
    const formData = new FormData();
    // Append each file and its label to the FormData object
    Object.keys(files).forEach((key) => {
      const { file, label } = files[parseInt(key)];
      if (file) {
        formData.append(label, file); // Append the file
        // formData.append(`labels[${key}]`, label);  // Append the corresponding label
      }
    });
    // Proceed to upload the files
    console.log("Form Data ready for submission", formData);

    onUploadFile(formData);
    setIsPending(true);
  };

  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: uploadFile,
    onSuccess: (data) => {
      toast.success(data.message);
      onComplete();
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.error(error.response?.data.message);
    },
  });

  return (
    <div className="mt-3 pr-6 relative space-y-8">
      <h2 className="text-center text-2xl font-bold">Upload Files</h2>

      <form onSubmit={handleSave} className="w-full px-2">
        <div className="grid justify-center mb-6 gap-4">
          {/* English and Foreign Resume as default inputs */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col justify-start items-start gap-2">
              {/* Check whether file user is updating a specific file type (1 = English Resume, 2 = Foreign Resume, 3 = Certificate, 4 = Portfolio)  */}
              <div>
                <Label htmlFor="englishResume">English Resume (Optional)</Label>
                <Input
                  id="englishResume"
                  type="file"
                  onChange={(e) =>
                    handleFileChange(e.target.files![0], 0, "English Resume")
                  } // Handle file change
                />
              </div>
            </div>

            <div className="flex flex-col justify-start items-start gap-2">
              <Label htmlFor="foreignResume">Foreign Resume (Optional)</Label>
              <Input
                id="foreignResume"
                type="file"
                onChange={(e) =>
                  handleFileChange(e.target.files![0], 1, "Foreign Resume")
                } // Handle file change
              />
            </div>
          </div>

          {/* Additional File Inputs */}
          <div>
            <label>Other Documents (Optional)</label>
            <div className="text-sm">
              Upload any supplementary documents such as portfolios,
              certificates, or other relevant files. You can upload up to 3
              files.
            </div>
          </div>

          {/* Dynamically added file input fields */}
          {fileInputs.map((index) => (
            <div key={index} className="mb-4">
              {/* Render the label dynamically */}
              {/* <Label htmlFor={`file-upload-${index}`}>{`File Upload ${index}`}</Label> */}
              <FileInput
                id={`file-upload-${index}`}
                label={`File Upload ${index}`}
                onFileChange={(file) =>
                  handleFileChange(file, index, `${selectedFileName}`)
                }
                allowedTypes={allowedFileTypes}
                maxSizeMB={maxFileSize}
                onFileNameChange={(selectedFileName) => {
                  setSelectedFileName(selectedFileName);
                }}
              />
            </div>
          ))}
        </div>

        {/* Add More Button */}
        {fileInputs.length < 6 ? (
          <div className="flex justify-center">
            <Button variant="outline" size="lg" onClick={handleButtonClick}>
              <PlusCircle /> Add More
            </Button>
          </div>
        ) : null}

        {/* Action Buttons */}
        {actionType === "afterRegistration" ? (
          <div className="flex justify-between items-center gap-3 mt-8">
            <Button
              variant="outline"
              onClick={(e) => {
                e.preventDefault();
                onPrevPage();
              }}
            >
              Previous
            </Button>
            <Button type="submit" disabled={isPending}>
              Complete <Spinner show={isPending} className="text-white" />
            </Button>
          </div>
        ) : (
          <div className="flex justify-end items-center gap-2 mt-8">
            {/* <Button
              variant="outline"
              onClick={() => onCancelProfileUpdate()}
            >
              Cancel
            </Button> */}
            <Button type="submit">Save</Button> {/* Trigger save logic */}
          </div>
        )}
      </form>
    </div>
  );
};

export default UploadFilesFormDialog;
