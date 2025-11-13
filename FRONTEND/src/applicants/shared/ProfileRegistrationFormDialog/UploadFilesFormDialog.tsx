import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { File, MinusCircle, PlusCircle, X } from "lucide-react";
import FileInput from "../FileInput"; // Assuming you have this component
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getApplicantAvatarImage,
  getApplicantUploads,
  uploadFile,
  uploadLogo,
} from "@/services/applicant/applicantProfileService";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "sonner";
import { AxiosError } from "axios";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent } from "@/components/ui/card";
import {
  FaFile,
  FaFileExcel,
  FaFileImage,
  FaFilePdf,
  FaImage,
} from "react-icons/fa";
import { cn } from "@/lib/utils";
import { animated, useTransition } from "@react-spring/web";
import { useDispatch } from "react-redux";
import { updateAvatar } from "@/redux/slices/authSlice";

type FileMap = Map<
  number,
  {
    file: File | null;
    label: string;
    fileName: string;
    fileMimeType: string;
    filePath: string;
    fileType: number;
  }
>;

type Props = {
  onNextPage: () => void;
  onPrevPage: () => void;
  actionType: "afterRegistration" | "update";
  onCancelProfileUpdate: () => void;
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
  onNextPage,
  onPrevPage,
  actionType,
}: Props) => {
  const { data: applicantAvatar, isSuccess: applicantAvatarIsSuccess } =
    useQuery({
      queryKey: ["applicant-avatar"],
      queryFn: getApplicantAvatarImage,
      refetchOnWindowFocus: false,
      staleTime: 1000 * 60 * 5,
    });

  // Track removed files
  const [removedFiles, setRemovedFiles] = useState<Array<string>>([]);
  const [nextFn, setNextFn] = useState<() => void>(() => {});

  const { data: files, isSuccess: filesIsSuccess } = useQuery<FileMap>({
    queryKey: ["applicant-uploads"],
    queryFn: async () => {
      const data = await getApplicantUploads();
      let map = new Map([
        [
          1,
          {
            file: null,
            label: "English Resume",
            fileType: 1,
            fileMimeType: "",
            filePath: "",
            fileName: "",
          },
        ],
      ]);

      if (!data.some((f) => f.fileTypeId === 2)) {
        map.set(2, {
          file: null,
          label: "Foreign Resume 0",
          fileType: 2,
          fileMimeType: "",
          filePath: "",
          fileName: "",
        });
      }

      if (!data.some((f) => f.fileTypeId === 3 || f.fileTypeId === 4)) {
        map.set(3, {
          file: null,
          label: "file-upload-0",
          fileType: 3,
          fileMimeType: "",
          filePath: "",
          fileName: "",
        });
      }

      const fileCount = data.length;
      await Promise.all(
        data.map(async (aFile, index) => {
          const mimeType = await fetch(aFile.filePath).then((r) => r.blob());
          if (aFile.fileTypeId === 1) {
            map.set(1, {
              file: null,
              label: "",
              filePath: aFile.filePath,
              fileMimeType: mimeType.type,
              fileType: aFile.fileTypeId,
              fileName: aFile.fileName,
            });
          } else {
            const newMap = new Map([
              [
                fileCount + index + 1,
                {
                  file: null,
                  label: "",
                  filePath: aFile.filePath,
                  fileMimeType: mimeType.type,
                  fileType: aFile.fileTypeId,
                  fileName: aFile.fileName,
                },
              ],
            ]);

            map = new Map([...newMap, ...map]);
          }
        }),
      );
      return map;
    },
    staleTime: 1000 * 60 * 20,
    refetchOnWindowFocus: false,
  });

  const [avatarPhoto, setAvatarPhoto] = useState<string>(
    "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png",
  ); // Dynamic file inputs

  // Pending submission state
  const [isPending, setIsPending] = useState(false);

  // Transition styles for util buttons (increment/decrement)
  const [utilTransitions] = useTransition<
    {
      k: number;
      v: {
        file: File | null;
        label: string;
        fileName: string;
        fileMimeType: string;
        filePath: string;
        fileType: number;
      };
    },
    any
  >(
    Array.from(files?.entries() ?? [])
      .map((f) => ({ k: f[0], v: f[1] }))
      .filter((file) => file.v.fileType === 2),
    () => ({ keys: (i: any) => i.k, from: { opacity: 1 } }),
  );

  // Handler when a change on file input occurs
  const handleFileChange = async (
    file: File,
    index: number,
    label: string,
    fileType?: number,
    filePath: string = "",
  ) => {
    const mimeType = await fetch(filePath).then((r) => r.blob());
    queryClient.setQueryData(["applicant-uploads"], (prevFiles: FileMap) => {
      prevFiles.set(index, {
        file,
        label,
        filePath,
        fileMimeType: mimeType.type,
        fileType: fileType ?? 0,
        fileName: file.name,
      });
      return new Map([...prevFiles]);
    });
  };

  // handler for adding other document file input field
  const handleButtonClick = (e: any) => {
    e.preventDefault();

    queryClient.setQueryData(["applicant-uploads"], (prevFiles: FileMap) => {
      prevFiles.set(Math.max(...Array.from(prevFiles.keys())) + 1, {
        file: null,
        label: "",
        filePath: "",
        fileMimeType: "",
        fileType: 3,
        fileName: "",
      });
      return new Map([...prevFiles]);
    });
  };

  // handler for adding other foreign resume input field
  const handleAddForeignResumeClick = (e: any) => {
    e.preventDefault();
    queryClient.setQueryData(["applicant-uploads"], (prevFiles: FileMap) => {
      prevFiles.set(Math.max(...Array.from(prevFiles.keys())) + 1, {
        file: null,
        label: "",
        filePath: "",
        fileMimeType: "",
        fileType: 2,
        fileName: "",
      });
      return new Map([...prevFiles]);
    });
  };

  // handler for removing other foreign resume input field
  const handleRemoveForeignResumeClick = (_: any, indexToRemove: number) => {
    if (!filesIsSuccess) return;
    const fileToRemove = files.get(indexToRemove)!;

    if (!fileToRemove.file && fileToRemove.filePath !== "") {
      setRemovedFiles((prev) => [...prev, fileToRemove.fileName]);
    }

    queryClient.setQueryData(["applicant-uploads"], (prevFiles: FileMap) => {
      prevFiles.delete(indexToRemove);
      return new Map([...prevFiles]);
    });
  };

  const handleRemoveEnglishResume = () => {
    if (!filesIsSuccess) return;
    const fileToRemove = files.get(1)!;

    if (!fileToRemove.file && fileToRemove.filePath !== "") {
      setRemovedFiles((prev) => [...prev, fileToRemove.fileName]);
    }

    queryClient.setQueryData(["applicant-uploads"], (prevFiles: FileMap) => {
      prevFiles.set(1, {
        file: null,
        label: "English Resume",
        fileType: 1,
        fileMimeType: "",
        filePath: "",
        fileName: "",
      });
      return new Map([...prevFiles]);
    });
  };

  // handler for removeing other files input field
  const handleRemoveOtherFileClick = (_: any, indexToRemove: number) => {
    if (!filesIsSuccess) return;
    const fileToRemove = files.get(indexToRemove)!;

    if (!fileToRemove.file && fileToRemove.filePath !== "") {
      setRemovedFiles((prev) => [...prev, fileToRemove.fileName]);
    }

    queryClient.setQueryData(["applicant-uploads"], (prevFiles: FileMap) => {
      prevFiles.delete(indexToRemove);
      return new Map([...prevFiles]);
    });
  };

  // Handler for saving
  const handleSave = async (e: React.FormEvent) => {
    if (!filesIsSuccess) return;
    e.preventDefault(); // Prevent default form submission
    const hasFiles = Array.from(files.values()).some((f) => f.file);

    if (!hasFiles && removedFiles.length === 0) {
      console.log(
        "No files to be uploaded. Skipping uploading and proceed with submission of applicant information...",
      );
      // Skipped the file uploading and then proceed to save the applicant information.
      // onSaveProfile();
      setIsPending(false);
      nextFn();
    } else {
      const avatarFormData = new FormData();
      if (files.get(0)?.file) {
        avatarFormData.append("photoToUpload", files.get(0)?.file as File);
      }
      // Proceed to upload the files

      setIsPending(true);
      toast.promise(uploadLogoMutation.mutateAsync(avatarFormData), {
        loading: "Uploading Resume Photo...",
      });
    }
  };

  const dispatch = useDispatch();

  // Mutation hook to post data in API
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: uploadFile,
    onSuccess: async (data) => {
      toast.success(data);
      console.log("Files uploaded successfully. Now saving profile...");
      // This will save the profile registration form
      await queryClient.invalidateQueries({ queryKey: ["applicant-avatar"] });
      await queryClient.invalidateQueries({ queryKey: ["applicant-uploads"] });
      await queryClient.invalidateQueries({
        queryKey: ["applicantProfilePreview"],
      });
      nextFn();
      setIsPending(false);
    },
    onError: async (error: AxiosError<{ message: string }>) => {
      if (error.response?.status == 400) {
        console.error("Went inside the error!");
        const axiosError = error as AxiosError<{ message: string }>;
        if (axiosError.response?.status == 400) {
          toast.warning(axiosError.response.data.message);
        }
        nextFn();
        setIsPending(false);
      } else if (error.response?.status == 500) {
        toast.error(error.response?.data.message);
        //   // Attempt to save the profile even the file uploading fails
        nextFn();
        // onSaveProfile();
        setIsPending(false);
      }
    },
  });
  const uploadLogoMutation = useMutation({
    mutationFn: uploadLogo,
    onSuccess: async (data) => {
      if (!filesIsSuccess) return;

      await queryClient.invalidateQueries({
        queryKey: ["applicantProfile"],
      });
      dispatch(updateAvatar({ avatarIcon: data.avatarFileUrl! }));
      const formData = new FormData();
      // Append each file and its label to the FormData object
      Array.from(files.keys()).forEach((key) => {
        const fileToUpload = files.get(key)!;
        if (fileToUpload.file) {
          if (fileToUpload.label !== "Resume Photo") {
            formData.append(fileToUpload.label, fileToUpload.file); // Append the file
            // formData.append(`labels[${key}]`, label);  // Append the corresponding label
          }
        }
      });
      removedFiles.forEach((fileName) => {
        formData.append("FileToRemove", fileName);
      });
      toast.promise(mutation.mutateAsync(formData), {
        loading: "Uploading files...",
      });
    },
  });

  return (
    <div className="mt-3 pr-6 relative space-y-8">
      <h2 className="text-center text-2xl font-bold">Upload Files</h2>
      {filesIsSuccess && (
        <form className="w-full">
          <ScrollArea
            viewportRef={null}
            className="h-[calc(100vh-350px)] mt-2 pr-6 pb-6 w-full"
          >
            <div className="flex flex-col gap-4">
              {/* English and Foreign Resume as default inputs */}
              <div className="flex flex-col gap-4 ">
                <div className="flex flex-col items-center gap-4">
                  <div className="rounded-full overflow-hidden border-2 border-green-800 p-2 h-fit w-fit">
                    <img
                      src={
                        applicantAvatarIsSuccess &&
                        applicantAvatar.avatarFileUrl !== ""
                          ? applicantAvatar.avatarFileUrl
                          : avatarPhoto
                      }
                      alt=""
                      className="h-28 w-28 rounded-full"
                    />
                  </div>
                  <div className="flex flex-col gap-2 items-center">
                    <Label htmlFor="resumePhoto">Resume Photo (Optional)</Label>
                    <Input
                      id="resumePhoto"
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        setAvatarPhoto(URL.createObjectURL(e.target.files![0]));
                        handleFileChange(e.target.files![0], 0, "Resume Photo");
                      }} // Handle file change
                    />
                  </div>
                </div>
                <Separator orientation="horizontal" />
                <div className="flex flex-col gap-3">
                  <div className="flex flex-col justify-start items-start gap-2 w-1/2">
                    {/* Check whether file user is updating a specific file type (1 = English Resume, 2 = Foreign Resume, 3 = Certificate, 4 = Portfolio)  */}
                    <div className="w-full">
                      <Label htmlFor="englishResume">
                        English Resume (Optional)
                      </Label>
                      {!files.get(1) || files.get(1)?.filePath === "" ? (
                        <>
                          <Input
                            id="englishResume"
                            type="file"
                            accept=".pdf, .doc, .docx"
                            onChange={(e) =>
                              handleFileChange(
                                e.target.files![0],
                                1,
                                "English Resume",
                                undefined,
                                URL.createObjectURL(e.target.files![0]),
                              )
                            } // Handle file change
                          />
                        </>
                      ) : (
                        <div className="flex gap-4 relative items-center">
                          <Card
                            className="hover:cursor-pointer w-full relative"
                            onClick={(e) => {
                              e.preventDefault();
                              window.open(files.get(1)?.filePath, "_blank");
                            }}
                          >
                            <CardContent className="py-3 px-3">
                              <div className="flex justify-between items-center">
                                <div className="flex items-center gap-3 ">
                                  {(() => {
                                    if (
                                      files.get(1)?.fileMimeType.includes("pdf")
                                    )
                                      return (
                                        <FaFilePdf
                                          className="text-red-600"
                                          size={16}
                                        />
                                      );
                                    else if (
                                      files
                                        .get(1)
                                        ?.fileMimeType.includes("spreadsheet")
                                    )
                                      return (
                                        <FaFileExcel
                                          className="text-green-600"
                                          size={16}
                                        />
                                      );
                                    else if (
                                      files
                                        .get(1)
                                        ?.fileMimeType.includes("image")
                                    )
                                      return (
                                        <FaFileImage
                                          className="text-blue-600"
                                          size={16}
                                        />
                                      );
                                    else {
                                      return <FaFile size={16} />;
                                    }
                                  })()}
                                  <div>
                                    <h3 className="text-sm font-semibold break-all line-clamp-1">
                                      {files.get(1)?.fileName}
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
                              " -right-6",
                              " flex gap-2",
                            )}
                          >
                            <div onClick={() => handleRemoveEnglishResume()}>
                              <MinusCircle size={16} />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col justify-start items-start gap-2 w-1/2">
                    <div className="w-full">
                      <Label htmlFor="foreignResume">
                        Foreign Resume/Rirekisho/Shokumukeirekisho (Optional)
                      </Label>
                      <div className="space-y-2">
                        {utilTransitions((style, file) => {
                          if (file.v.filePath !== "") {
                            return (
                              <div
                                key={file.k}
                                className="flex gap-4 relative items-center"
                              >
                                <Card
                                  className="hover:cursor-pointer w-full relative"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    window.open(file.v.filePath, "_blank");
                                  }}
                                >
                                  <CardContent className="py-3 px-3">
                                    <div className="flex justify-between items-center">
                                      <div className="flex items-center gap-3 ">
                                        {(() => {
                                          if (
                                            file.v.fileMimeType.includes("pdf")
                                          )
                                            return (
                                              <FaFilePdf
                                                className="text-red-600"
                                                size={16}
                                              />
                                            );
                                          else if (
                                            file.v.fileMimeType.includes(
                                              "spreadsheet",
                                            )
                                          )
                                            return (
                                              <FaFileExcel
                                                className="text-green-600"
                                                size={16}
                                              />
                                            );
                                          else if (
                                            file.v.fileMimeType.includes(
                                              "image",
                                            )
                                          )
                                            return (
                                              <FaFileImage
                                                className="text-blue-600"
                                                size={16}
                                              />
                                            );
                                          else {
                                            return <FaFile size={16} />;
                                          }
                                        })()}
                                        <div>
                                          <h3 className="text-sm font-semibold break-all line-clamp-1">
                                            {file.v.fileName}
                                          </h3>
                                        </div>
                                      </div>
                                      <div className="flex items-center "></div>
                                    </div>
                                  </CardContent>
                                </Card>
                                <animated.div
                                  style={style}
                                  className={cn(
                                    "hover:cursor-pointer absolute top-1/4",
                                    Array.from(files.entries())
                                      .map((f) => ({ k: f[0], v: f[1] }))
                                      .filter((file) => file.v.fileType === 2)
                                      .length > 1
                                      ? " -right-12"
                                      : " -right-6",
                                    " flex gap-2",
                                  )}
                                >
                                  <div
                                    onClick={(e) =>
                                      handleAddForeignResumeClick(e)
                                    }
                                  >
                                    <PlusCircle size={16} />
                                  </div>
                                  {Array.from(files.entries())
                                    .map((f) => ({ k: f[0], v: f[1] }))
                                    .filter((file) => file.v.fileType === 2)
                                    .length > 1 && (
                                    <div
                                      onClick={(e) =>
                                        handleRemoveForeignResumeClick(
                                          e,
                                          Number(file.k),
                                        )
                                      }
                                    >
                                      <MinusCircle size={16} />
                                    </div>
                                  )}
                                </animated.div>
                              </div>
                            );
                          } else {
                            return (
                              <div key={file.k} className="mb-2 relative">
                                <Input
                                  id={`foreignResume-${file.k}`}
                                  type="file"
                                  onChange={(e) =>
                                    handleFileChange(
                                      e.target.files![0],
                                      Number(file.k),
                                      "Foreign Resume",
                                      2,
                                      URL.createObjectURL(e.target.files![0]),
                                      // `Foreign Resume ${index}`,
                                    )
                                  } // Handle file change
                                />
                                <animated.div
                                  style={style}
                                  className={cn(
                                    "hover:cursor-pointer absolute top-1/4",
                                    Array.from(files.entries())
                                      .map((f) => ({ k: f[0], v: f[1] }))
                                      .filter((file) => file.v.fileType === 2)
                                      .length > 1
                                      ? " -right-12"
                                      : " -right-6",
                                    " flex gap-2",
                                  )}
                                >
                                  <div
                                    onClick={(e) =>
                                      handleAddForeignResumeClick(e)
                                    }
                                  >
                                    <PlusCircle size={16} />
                                  </div>
                                  {Array.from(files.entries())
                                    .map((f) => ({ k: f[0], v: f[1] }))
                                    .filter((file) => file.v.fileType === 2)
                                    .length > 1 && (
                                    <div
                                      onClick={(e) =>
                                        handleRemoveForeignResumeClick(
                                          e,
                                          Number(file.k),
                                        )
                                      }
                                    >
                                      <MinusCircle size={16} />
                                    </div>
                                  )}
                                </animated.div>
                              </div>
                            );
                          }
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <Separator orientation="horizontal" />
              {/* Additional File Inputs */}
              <div>
                <label>Other Documents (Optional)</label>
                <div className="text-sm">
                  <p>
                    Upload any supplementary documents such as portfolios,
                    certificates, or other relevant files.
                  </p>
                  <p>You can upload up to 3 files.</p>
                </div>
              </div>

              {/* Dynamically added file input fields */}
              {Array.from(files.entries())
                .map((f) => ({ k: f[0], v: f[1] }))
                .filter(
                  (file) => file.v.fileType === 3 || file.v.fileType === 4,
                )
                .map((file) => {
                  return (
                    <div key={file.k} className="mb-4 relative">
                      <FileInput
                        id={`file-upload-${file.k}`}
                        label={`File Type`}
                        allowedTypes={allowedFileTypes}
                        maxSizeMB={maxFileSize}
                        forViewing={file.v.filePath !== ""}
                        handleOtherFileChange={handleFileChange}
                        handleOtherFileSelectedName={(
                          index,
                          fileType,
                          label,
                        ) => {
                          queryClient.setQueryData(
                            ["applicant-uploads"],
                            (prevFiles: FileMap) => {
                              prevFiles.set(index, {
                                ...prevFiles.get(index)!,
                                fileType,
                                label,
                              });
                              return new Map([...prevFiles]);
                            },
                          );
                        }}
                        fileIndex={file.k}
                        forViewingDetails={{
                          handleRemoveOtherFileClick:
                            handleRemoveForeignResumeClick,
                          handleAddOtherFileClick: handleAddForeignResumeClick,
                          otherFilesCount: Array.from(files.entries())
                            .map((f) => ({ k: f[0], v: f[1] }))
                            .filter(
                              (file) =>
                                file.v.fileType === 3 || file.v.fileType === 4,
                            ).length,
                          fileName: file.v.fileName,
                          fileMimeType: file.v.fileMimeType,
                          filePath: file.v.filePath,
                          fileType: file.v.fileType,
                        }}
                      />
                      {Array.from(files.entries())
                        .map((f) => ({ k: f[0], v: f[1] }))
                        .filter(
                          (file) =>
                            file.v.fileType === 3 || file.v.fileType === 4,
                        ).length > 1 && (
                        <X
                          size={16}
                          className="absolute top-0 right-0 hover:cursor-pointer"
                          onClick={(e) => handleRemoveOtherFileClick(e, file.k)}
                        />
                      )}
                    </div>
                  );
                })}
            </div>
            {/* Add More Button */}
            {Array.from(Object.entries(files), ([k, v]) => ({
              k,
              v,
            })).filter((file) => file.v.fileType === 3 || file.v.fileType === 4)
              .length < 6 ? (
              <div className="flex justify-center">
                <Button variant="outline" size="lg" onClick={handleButtonClick}>
                  <PlusCircle /> Add More
                </Button>
              </div>
            ) : null}
          </ScrollArea>

          {/* Action Buttons */}
          {actionType === "afterRegistration" ? (
            <div className="flex justify-between items-center gap-3 mt-8">
              <Button
                variant="outline"
                onClick={(e) => {
                  setNextFn(onPrevPage);
                  handleSave(e);
                }}
              >
                Previous
              </Button>
              <Button
                type="button"
                onClick={(e) => {
                  setNextFn(onNextPage);
                  handleSave(e);
                }}
                disabled={isPending}
              >
                Preview <Spinner show={isPending} className="text-white" />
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
      )}
    </div>
  );
};

export default UploadFilesFormDialog;
