import React, { forwardRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { z } from "zod";
// import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { FaFile, FaFileExcel, FaFileImage, FaFilePdf } from "react-icons/fa";
import { MinusCircle, PlusCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type FileInputProps = {
  id: string;
  label: string;
  // onFileChange: (file: File) => void;
  allowedTypes: string[];
  maxSizeMB: number;
  handleOtherFileSelectedName: (
    index: number,
    fileType: number,
    label: string,
  ) => void;
  handleOtherFileChange: (
    file: File,
    index: number,
    label: string,
    fileType: number,
    filePath: string,
  ) => void;
  fileIndex: number;
  forViewing?: boolean;
  forViewingDetails?: {
    handleRemoveOtherFileClick: (e: any, indexToRemove: number) => void;
    handleAddOtherFileClick: (e: any) => void;
    otherFilesCount: number;
    fileName: string;
    fileMimeType: string;
    filePath: string;
    fileType: number;
  };
};

const FileInput = forwardRef<HTMLInputElement, FileInputProps>(
  (
    {
      id,
      label,
      // onFileChange,
      allowedTypes,
      maxSizeMB,
      fileIndex,
      forViewing,
      forViewingDetails,
      handleOtherFileSelectedName,
      handleOtherFileChange,
    }: FileInputProps,
    ref,
  ) => {
    const [selectedFileName, setSelectedFileName] = useState<string>(
      forViewingDetails?.filePath === ""
        ? ""
        : forViewingDetails?.fileType === 3
          ? "Portfolio"
          : forViewingDetails?.fileType === 4
            ? "Certificate"
            : "",
    );
    // const [filePath, setFilePath] = useState<string>("");

    const fileSchema = z
      .instanceof(File)
      .refine((file) => allowedTypes.includes(file.type), {
        message: `Invalid file type. Allowed types: ${allowedTypes.join(", ")}`,
      })
      .refine((file) => file.size <= maxSizeMB * 1024 * 1024, {
        message: `File size must be less than ${maxSizeMB}MB.`,
      })
      .optional();

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const validationResult = fileSchema.safeParse(e.target.files![0]);

      if (validationResult.success) {
        handleOtherFileChange(
          e.target.files![0],
          fileIndex,
          `${selectedFileName}`,
          selectedFileName === "Portfolio" ? 3 : 4,
          URL.createObjectURL(e.target.files![0]),
        );
      } else {
        alert(validationResult.error.errors[0].message);
      }
    };

    const handleSelectChange = (value: string) => {
      console.log("File Input", value);
      setSelectedFileName(value); // Update the selected value
      handleOtherFileSelectedName(
        fileIndex,
        value === "Portfolio" ? 3 : 4,
        value,
      ); // Update the selected value
    };

    return (
      <div className="grid grid-cols-2 gap-3">
        <div className={cn(forViewingDetails?.filePath !== "" && "space-y-1")}>
          <Label>{label}</Label>
          <Select
            value={selectedFileName}
            onValueChange={(value) => handleSelectChange(value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select File Type..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Portfolio">Portfolio</SelectItem>
              <SelectItem value="Certificate">Certificate</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label>File to Upload</Label>
          {forViewing ? (
            <div className="flex gap-4 relative items-center">
              <Card
                className="hover:cursor-pointer w-full relative"
                onClick={(e) => {
                  e.preventDefault();
                  console.log(forViewingDetails?.filePath);
                  window.open(forViewingDetails!.filePath, "_blank");
                }}
              >
                <CardContent className="py-3 px-3">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-3 ">
                      {(() => {
                        if (forViewingDetails?.fileMimeType.includes("pdf"))
                          return (
                            <FaFilePdf className="text-red-600" size={16} />
                          );
                        else if (
                          forViewingDetails?.fileMimeType.includes(
                            "spreadsheet",
                          )
                        )
                          return (
                            <FaFileExcel className="text-green-600" size={16} />
                          );
                        else if (
                          forViewingDetails?.fileMimeType.includes("image")
                        )
                          return (
                            <FaFileImage className="text-blue-600" size={16} />
                          );
                        else {
                          return <FaFile size={16} />;
                        }
                      })()}
                      <div>
                        <h3 className="text-sm font-semibold break-all line-clamp-1">
                          {forViewingDetails!.fileName}
                        </h3>
                      </div>
                    </div>
                    <div className="flex items-center "></div>
                  </div>
                </CardContent>
              </Card>
              <div
                className={cn(
                  "hover:cursor-pointer absolute top-1/4",
                  forViewingDetails!.otherFilesCount > 1
                    ? " -right-12"
                    : " -right-6",
                  " flex gap-2",
                )}
              >
                <div
                  onClick={(e) => forViewingDetails?.handleAddOtherFileClick(e)}
                >
                  <PlusCircle size={16} />
                </div>
                {forViewingDetails!.otherFilesCount > 1 && (
                  <div
                    onClick={(e) =>
                      forViewingDetails?.handleRemoveOtherFileClick(
                        e,
                        Number(fileIndex),
                      )
                    }
                  >
                    <MinusCircle size={16} />
                  </div>
                )}
              </div>
              {/* <Button */}
              {/*   className="absolute -right-1/4" */}
              {/*   variant={"outline"} */}
              {/*   onClick={(e) => { */}
              {/*     e.preventDefault(); */}
              {/*     window.open(file.v.filePath, "_blank"); */}
              {/*   }} */}
              {/* > */}
              {/*   View File */}
              {/* </Button> */}
            </div>
          ) : (
            <Input
              id={id}
              type="file"
              ref={ref} // Forwarded ref
              onChange={handleFileChange}
            />
          )}
        </div>
        {/* <Link to={filePath} target="_blank"> */}
        {/*   view */}
        {/* </Link> */}
      </div>
    );
  },
);

FileInput.displayName = "FileInput"; // Setting display name for the component

export default FileInput;
