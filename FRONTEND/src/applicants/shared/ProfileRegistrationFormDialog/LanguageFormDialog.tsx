import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectGroup,
  SelectLabel,
  SelectItem,
} from "@/components/ui/select";
import { DialogTitle } from "@/components/ui/dialog";
import { PlusCircleIcon, X } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useState } from "react";
import ComboBoxLanguage from "../ComboBox/ComboBoxLanguage";
import { z } from "zod";
import ComboBoxLanguageCertificate from "../ComboBox/ComboBoxLanguageCertificate";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getApplicantLanguages,
  updateApplicantLanguages,
} from "@/services/applicant/applicantProfileService";
import { UpdateApplicantLanguageRequest } from "@/models/applicantModels/applicantProfile";
import {
  Control,
  Controller,
  useFieldArray,
  UseFormReturn,
} from "react-hook-form";
import { ICreateApplicantLanguageRequest } from "@/models/applicantModels/IApplicantInformation";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "sonner";
import { AxiosError } from "axios";
import { ProfileRegistrationFormType } from "./ProfileRegistrationFormDialog";
import { Separator } from "@/components/ui/separator";

const languageSkillRating = [
  { value: "10" },
  { value: "9" },
  { value: "8" },
  { value: "7" },
  { value: "6" },
  { value: "5" },
  { value: "4" },
  { value: "3" },
  { value: "2" },
  { value: "1" },
];

const languageFormSchema = z.object({
  firstLanguage: z.object({
    id: z.number().optional().nullable(),
    languageName: z.string().min(1, "Please select at least one language"),
    order: z.number().default(1),
    speakingRating: z
      .preprocess(
        (val) => {
          const parsed = parseFloat(val as string); // Convert to number
          return isNaN(parsed) ? 0 : parsed; // Handle invalid numbers
        },
        z
          .number({ message: "Please specify the rating." })
          .min(0)
          .max(10, "Rating must be between 0 and 10."),
      )
      .optional(),
    listeningRating: z
      .preprocess(
        (val) => {
          const parsed = parseFloat(val as string); // Convert to number
          console.log(val);
          console.log(parsed);
          return isNaN(parsed) ? 0 : parsed; // Handle invalid numbers
        },
        z
          .number({ message: "Please specify the rating." })
          .min(0)
          .max(10, "Rating must be between 0 and 10."),
      )
      .optional(),
    writingRating: z
      .preprocess(
        (val) => {
          const parsed = parseFloat(val as string); // Convert to number
          return isNaN(parsed) ? 0 : parsed; // Handle invalid numbers
        },
        z
          .number({ message: "Please specify the rating." })
          .min(0)
          .max(10, "Rating must be between 0 and 10."),
      )
      .optional(),
    mainLangCertificateId: z.number().optional().nullable(),
    subLangCertificateId: z.number().optional().nullable(),
  }),
  addedLanguages: z.array(
    z.object({
      id: z.number().optional().nullable(),
      languageName: z.string().min(1, "Please select at least one language"),
      order: z.number().default(1),
      speakingRating: z
        .preprocess(
          (val) => {
            const parsed = parseFloat(val as string); // Convert to number
            return isNaN(parsed) ? undefined : parsed; // Handle invalid numbers
          },
          z
            .number({ message: "Please specify the rating." })
            .min(0)
            .max(10, "Rating must be between 0 and 10."),
        )
        .optional(),
      listeningRating: z
        .preprocess(
          (val) => {
            const parsed = parseFloat(val as string); // Convert to number
            return isNaN(parsed) ? undefined : parsed; // Handle invalid numbers
          },
          z
            .number({ message: "Please specify the rating." })
            .min(0)
            .max(10, "Rating must be between 0 and 10."),
        )
        .optional(),
      writingRating: z
        .preprocess(
          (val) => {
            const parsed = parseFloat(val as string); // Convert to number
            return isNaN(parsed) ? undefined : parsed; // Handle invalid numbers
          },
          z
            .number({ message: "Please specify the rating." })
            .min(0)
            .max(10, "Rating must be between 0 and 10."),
        )
        .optional(),
      mainLangCertificateId: z.number().optional().nullable(),
      subLangCertificateId: z.number().optional().nullable(),
    }),
  ),
  englishLanguage: z.object({
    languageName: z.string().default("English"),
    speakingRating: z
      .preprocess(
        (val) => {
          const parsed = parseFloat(val as string); // Convert to number
          return isNaN(parsed) ? undefined : parsed; // Handle invalid numbers
        },
        z
          .number({ message: "Please specify the rating." })
          .min(0)
          .max(10, "Rating must be between 0 and 10."),
      )
      .optional(),
    listeningRating: z
      .preprocess(
        (val) => {
          const parsed = parseFloat(val as string); // Convert to number
          return isNaN(parsed) ? undefined : parsed; // Handle invalid numbers
        },
        z
          .number({ message: "Please specify the rating." })
          .min(0)
          .max(10, "Rating must be between 0 and 10."),
      )
      .optional(),
    writingRating: z
      .preprocess(
        (val) => {
          const parsed = parseFloat(val as string); // Convert to number
          return isNaN(parsed) ? undefined : parsed; // Handle invalid numbers
        },
        z
          .number({ message: "Please specify the rating." })
          .min(0)
          .max(10, "Rating must be between 0 and 10."),
      )
      .optional(),
    mainLangCertificateId: z.number().optional().nullable(),
    subLangCertificateId: z.number().optional().nullable(),
  }),
});

// type LanguageFormValues = z.infer<typeof languageFormSchema>;

type Props = {
  profileForm: UseFormReturn<ProfileRegistrationFormType>; // Pass the central form
  control: Control<ProfileRegistrationFormType>; // Pass the form control
  onNextPage: () => void; // This prop is used during registration for clicking "Next" btn
  onPrevPage: () => void; // This prop is used during registration for clicking "Prev" btn

  actionType: "afterRegistration" | "update"; // whether this modal is used after registration or for updating profile
  currentFormValues: ICreateApplicantLanguageRequest[] | undefined;
  onSaveProfile: () => void; // This prop is used when updating profile

  onCancelProfileUpdate: () => void; // This prop is used when canceling profile update
};

const LanguageFormDialog = ({
  profileForm,
  control,
  actionType,
  currentFormValues,
  onNextPage,
  onPrevPage,
  onSaveProfile,
  onCancelProfileUpdate,
}: Props) => {
  // Hold the state of languages
  // const [currentLanguages, setCurrentLanguages] = useState<
  //   UpdateApplicantLanguageRequest[]
  // >([]);

  // For managing added languages fields
  const {
    fields: addedLanguageFields,
    append: addLanguage,
    remove: removeLanguage,
  } = useFieldArray({
    control,
    name: "languages.addedLanguages",
  });

  // fetch existing applicant languages from api only if the action is "update"
  const {
    data: applicantLanguages,
    isLoading,
    // error,
  } = useQuery({
    queryFn: getApplicantLanguages,
    queryKey: ["applicantLanguage"],
    enabled: actionType === "update",
  });

  const [isRefetching, setIsRefetching] = useState(false);

  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: updateApplicantLanguages,
    onSuccess: async (response) => {
      setIsRefetching(true);
      await queryClient.invalidateQueries({
        queryKey: ["applicantProfile"],
      });
      setIsRefetching(false);
      toast.success(response.message);
      onSaveProfile();
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.error(error.response?.data.message);
    },
  });

  // To set english language field value, whenever "English" was selected either as their first language or one of the their added languages
  const handleUpdateEnglishLanguageField = () => {
    // Get the first language form field value if their first language is English
    const englishAsFirstLanguage =
      profileForm
        .getValues("languages.firstLanguage")
        ?.languageName?.toLowerCase() === "english"
        ? profileForm.getValues("languages.firstLanguage")
        : undefined;

    // Find an existing english language in the added languages form field array value
    const englishAsAddedLanguageEntry = profileForm
      .getValues("languages.addedLanguages")
      .find((lang) => {
        return lang.languageName?.toLowerCase() === "english";
      });

    if (englishAsFirstLanguage) {
      console.log("addedlanguage tracking triggered");
      profileForm.setValue("languages.englishLanguage", {
        languageName: "English",
        speakingRating: englishAsFirstLanguage.speakingRating
          ? englishAsFirstLanguage.speakingRating
          : profileForm.getValues("languages.englishLanguage.speakingRating"),
        listeningRating: englishAsFirstLanguage.listeningRating
          ? englishAsFirstLanguage.listeningRating
          : profileForm.getValues("languages.englishLanguage.listeningRating"),
        writingRating: englishAsFirstLanguage.writingRating
          ? englishAsFirstLanguage.writingRating
          : profileForm.getValues("languages.englishLanguage.writingRating"),
        mainLangCertificateId: englishAsFirstLanguage.mainLangCertificateId
          ? englishAsFirstLanguage.mainLangCertificateId
          : profileForm.getValues(
              "languages.englishLanguage.mainLangCertificateId",
            ),
        subLangCertificateId: englishAsFirstLanguage.subLangCertificateId
          ? englishAsFirstLanguage.subLangCertificateId
          : profileForm.getValues(
              "languages.englishLanguage.subLangCertificateId",
            ),
      });
    }

    if (englishAsAddedLanguageEntry) {
      console.log("addedlanguage tracking triggered");
      profileForm.setValue("languages.englishLanguage", {
        languageName: "English",
        speakingRating: englishAsAddedLanguageEntry.speakingRating
          ? englishAsAddedLanguageEntry.speakingRating
          : profileForm.getValues("languages.englishLanguage.speakingRating"),
        listeningRating: englishAsAddedLanguageEntry.listeningRating
          ? englishAsAddedLanguageEntry.listeningRating
          : profileForm.getValues("languages.englishLanguage.listeningRating"),
        writingRating: englishAsAddedLanguageEntry.writingRating
          ? englishAsAddedLanguageEntry.writingRating
          : profileForm.getValues("languages.englishLanguage.writingRating"),
        mainLangCertificateId: englishAsAddedLanguageEntry.mainLangCertificateId
          ? englishAsAddedLanguageEntry.mainLangCertificateId
          : profileForm.getValues(
              "languages.englishLanguage.mainLangCertificateId",
            ),
        subLangCertificateId: englishAsAddedLanguageEntry.subLangCertificateId
          ? englishAsAddedLanguageEntry.subLangCertificateId
          : profileForm.getValues(
              "languages.englishLanguage.subLangCertificateId",
            ),
      });
    }

    if (
      englishAsFirstLanguage == undefined &&
      englishAsAddedLanguageEntry == undefined
    ) {
      console.log("reset should be triggered");
      profileForm.resetField("languages.englishLanguage", {
        defaultValue: {
          languageName: "English",
          speakingRating: undefined,
          listeningRating: undefined,
          writingRating: undefined,
          mainLangCertificateId: undefined,
          subLangCertificateId: undefined,
        },
      });
    }
  };

  return (
    <>
      <div className="">
        <DialogTitle className="text-center flex justify-center items-center gap-3 text-2xl font-bold">
          Languages
        </DialogTitle>
      </div>
      <ScrollArea
        className="h-[calc(100vh-270px)] mt-4 pr-6 pb-6"
        viewportRef={null}
      >
        {isLoading && actionType == "update" && (
          <div className="flex justify-center items-center">
            <p>Loading...</p>
          </div>
        )}

        <Card className="grid grid-cols mb-6 gap-2">
          <CardContent className="p-4 flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-2">
              <div className="flex flex-col">
                <Label className="text-muted-foreground font-bold text-base mb-2">
                  First Language{" "}
                  <span className="text-red-600 font-semibold">*</span>
                </Label>

                <Controller
                  name="languages.firstLanguage.languageName"
                  control={control}
                  render={({ field }) => {
                    return (
                      <ComboBoxLanguage
                        value={field.value}
                        onSelectItem={(languageValue) => {
                          field.onChange(languageValue);
                          handleUpdateEnglishLanguageField();
                        }}
                      />
                    );
                  }}
                />

                <p className="text-destructive text-sm">
                  {
                    profileForm.formState.errors.languages?.firstLanguage
                      ?.languageName?.message
                  }
                </p>
              </div>
            </div>

            <div className="flex justify-start items-start gap-2 ">
              <div>
                <Label className="text-muted-foreground mb-2">
                  Speaking:{" "}
                  {
                    //<span className="text-red-600 font-semibold">*</span>
                  }
                </Label>

                <Controller
                  name="languages.firstLanguage.speakingRating"
                  control={control}
                  render={({ field }) => {
                    return (
                      <Select
                        value={field.value?.toString()}
                        onValueChange={(value) => {
                          field.onChange(parseInt(value));
                          handleUpdateEnglishLanguageField();
                        }}
                      >
                        <SelectTrigger className="">
                          <SelectValue placeholder="Rating" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectLabel>Rating</SelectLabel>
                            {languageSkillRating.map((rating, index) => {
                              return (
                                <SelectItem key={index} value={rating.value}>
                                  {rating.value}
                                </SelectItem>
                              );
                            })}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    );
                  }}
                />

                <p className="text-destructive text-sm">
                  {
                    profileForm.formState.errors.languages?.firstLanguage
                      ?.speakingRating?.message
                  }
                </p>
              </div>

              <div>
                <Label className="text-muted-foreground mb-2">
                  Listening:{" "}
                  {
                    //<span className="text-red-600 font-semibold">*</span>
                  }
                </Label>

                <Controller
                  name="languages.firstLanguage.listeningRating"
                  render={({ field }) => {
                    return (
                      <Select
                        value={field.value?.toString()}
                        onValueChange={(value) => {
                          field.onChange(parseInt(value));
                          handleUpdateEnglishLanguageField();
                        }}
                      >
                        <SelectTrigger className="">
                          <SelectValue placeholder="Rating" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectLabel>Rating</SelectLabel>
                            {languageSkillRating.map((rating, index) => {
                              return (
                                <SelectItem value={rating.value} key={index}>
                                  {rating.value}
                                </SelectItem>
                              );
                            })}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    );
                  }}
                />

                <p className="text-destructive text-sm">
                  {
                    profileForm.formState.errors.languages?.firstLanguage
                      ?.listeningRating?.message
                  }
                </p>
              </div>

              <div>
                <Label className="text-muted-foreground mb-2">
                  Writing:
                  {
                    //<span className="text-red-600 font-semibold">*</span>
                  }
                </Label>

                <Controller
                  name="languages.firstLanguage.writingRating"
                  control={control}
                  render={({ field }) => {
                    return (
                      <Select
                        value={field.value?.toString()}
                        onValueChange={(value) => {
                          field.onChange(parseInt(value));
                          handleUpdateEnglishLanguageField();
                        }}
                      >
                        <SelectTrigger className="">
                          <SelectValue placeholder="Rating" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectLabel>Rating</SelectLabel>
                            {languageSkillRating.map((rating, index) => {
                              return (
                                <SelectItem key={index} value={rating.value}>
                                  {rating.value}
                                </SelectItem>
                              );
                            })}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    );
                  }}
                />

                <p className="text-destructive text-sm">
                  {
                    profileForm.formState.errors.languages?.firstLanguage
                      ?.speakingRating?.message
                  }
                </p>
              </div>

              <div className="flex flex-col">
                <Label className="text-muted-foreground mb-2">
                  Language Certificate (optional):
                </Label>

                <Controller
                  name="languages.firstLanguage.mainLangCertificateId"
                  control={control}
                  render={({ field }) => {
                    return (
                      <ComboBoxLanguageCertificate
                        mainLangCertIdValue={profileForm.getValues(
                          "languages.firstLanguage.mainLangCertificateId",
                        )}
                        subLangCertIdValue={profileForm.getValues(
                          "languages.firstLanguage.subLangCertificateId",
                        )}
                        onSelectValue={(mainLangCertId, subLangCertId) => {
                          profileForm.setValue(
                            "languages.firstLanguage.mainLangCertificateId",
                            mainLangCertId,
                          );
                          profileForm.setValue(
                            "languages.firstLanguage.subLangCertificateId",
                            subLangCertId,
                          );

                          handleUpdateEnglishLanguageField();
                        }}
                      />
                    );
                  }}
                />

                {/* <Input type="file" /> */}
              </div>
            </div>
            <Separator orientation="horizontal" />
            {/* Display Rating Guide */}
            <RatingGuide />
          </CardContent>
        </Card>

        {addedLanguageFields.map((field, index) => {
          return (
            <Card key={field.id} className="grid grid-cols mb-6 gap-2">
              <CardContent className="p-4 flex flex-col gap-3">
                <div className="flex justify-between items-start">
                  <div className="flex flex-col">
                    <Label className="text-muted-foreground font-bold text-base mb-2">
                      {index + 2 == 2
                        ? "2nd"
                        : index + 2 == 3
                          ? "3rd"
                          : index + 2 + "th"}{" "}
                      Language (optional)
                      {/* <span className="text-red-600 font-semibold">*</span> */}
                    </Label>

                    <Controller
                      name={`languages.addedLanguages.${index}.languageName`}
                      control={control}
                      render={({ field }) => {
                        return (
                          <ComboBoxLanguage
                            value={field.value ? field.value : undefined}
                            onSelectItem={(languageValue) => {
                              field.onChange(languageValue);

                              handleUpdateEnglishLanguageField();
                            }}
                          />
                        );
                      }}
                    />

                    <p className="text-destructive text-sm">
                      {
                        profileForm.formState.errors.languages
                          ?.addedLanguages?.[index]?.languageName?.message
                      }
                    </p>
                  </div>

                  <div
                    className="cursor-pointer p-2 rounded hover:bg-secondary"
                    onClick={() => {
                      removeLanguage(index);
                    }}
                  >
                    <X size={12} />
                  </div>
                </div>

                <div className="flex justify-start items-start gap-2 ">
                  <div>
                    <Label className="text-muted-foreground mb-2">
                      Speaking:{" "}
                      {
                        //<span className="text-red-600 font-semibold">*</span>
                      }
                    </Label>

                    <Controller
                      name={`languages.addedLanguages.${index}.speakingRating`}
                      control={control}
                      render={({ field }) => {
                        return (
                          <Select
                            value={field.value?.toString()}
                            onValueChange={(value) => {
                              field.onChange(parseInt(value));
                              handleUpdateEnglishLanguageField();
                            }}
                          >
                            <SelectTrigger className="">
                              <SelectValue placeholder="Rating" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectGroup>
                                <SelectLabel>Rating</SelectLabel>
                                {languageSkillRating.map((rating) => {
                                  return (
                                    <SelectItem value={rating.value}>
                                      {rating.value}
                                    </SelectItem>
                                  );
                                })}
                              </SelectGroup>
                            </SelectContent>
                          </Select>
                        );
                      }}
                    />
                    <p className="text-destructive text-sm">
                      {
                        profileForm.formState.errors.languages
                          ?.addedLanguages?.[index]?.speakingRating?.message
                      }
                    </p>
                  </div>

                  <div>
                    <Label className="text-muted-foreground mb-2">
                      Listening:{" "}
                      {
                        //<span className="text-red-600 font-semibold">*</span>
                      }
                    </Label>

                    <Controller
                      name={`languages.addedLanguages.${index}.listeningRating`}
                      control={control}
                      render={({ field }) => {
                        return (
                          <Select
                            value={field.value?.toString()}
                            onValueChange={(value) => {
                              field.onChange(parseInt(value));
                              handleUpdateEnglishLanguageField();
                            }}
                          >
                            <SelectTrigger className="">
                              <SelectValue placeholder="Rating" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectGroup>
                                <SelectLabel>Rating</SelectLabel>
                                {languageSkillRating.map((rating, index) => {
                                  return (
                                    <SelectItem
                                      key={index}
                                      value={rating.value}
                                    >
                                      {rating.value}
                                    </SelectItem>
                                  );
                                })}
                              </SelectGroup>
                            </SelectContent>
                          </Select>
                        );
                      }}
                    />
                    <p className="text-destructive text-sm">
                      {
                        profileForm.formState.errors.languages
                          ?.addedLanguages?.[index]?.listeningRating?.message
                      }
                    </p>
                  </div>

                  <div>
                    <Label className="text-muted-foreground mb-2">
                      Writing:{" "}
                      {
                        //<span className="text-red-600 font-semibold">*</span>
                      }
                    </Label>

                    <Controller
                      name={`languages.addedLanguages.${index}.writingRating`}
                      control={control}
                      render={({ field }) => {
                        return (
                          <Select
                            value={field.value?.toString()}
                            onValueChange={(value) => {
                              field.onChange(parseInt(value));
                              handleUpdateEnglishLanguageField();
                            }}
                          >
                            <SelectTrigger className="">
                              <SelectValue placeholder="Rating" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectGroup>
                                <SelectLabel>Rating</SelectLabel>
                                {languageSkillRating.map((rating, index) => {
                                  return (
                                    <SelectItem
                                      key={index}
                                      value={rating.value}
                                    >
                                      {rating.value}
                                    </SelectItem>
                                  );
                                })}
                              </SelectGroup>
                            </SelectContent>
                          </Select>
                        );
                      }}
                    />

                    <p className="text-destructive text-sm">
                      {
                        profileForm.formState.errors.languages
                          ?.addedLanguages?.[index]?.writingRating?.message
                      }
                    </p>
                  </div>

                  <div>
                    <Label className="text-muted-foreground mb-2">
                      Certificate (optional):
                    </Label>

                    <Controller
                      name={`languages.addedLanguages.${index}.mainLangCertificateId`}
                      control={control}
                      render={({ field }) => {
                        return (
                          <ComboBoxLanguageCertificate
                            mainLangCertIdValue={profileForm.getValues(
                              `languages.addedLanguages.${index}.mainLangCertificateId`,
                            )}
                            subLangCertIdValue={profileForm.getValues(
                              `languages.addedLanguages.${index}.subLangCertificateId`,
                            )}
                            onSelectValue={(mainLangCertId, subLangCertId) => {
                              profileForm.setValue(
                                `languages.addedLanguages.${index}.mainLangCertificateId`,
                                mainLangCertId,
                              );
                              profileForm.setValue(
                                `languages.addedLanguages.${index}.subLangCertificateId`,
                                subLangCertId,
                              );

                              handleUpdateEnglishLanguageField();
                            }}
                          />
                        );
                      }}
                    />
                    <p className="text-destructive text-sm">
                      {
                        profileForm.formState.errors.englishLanguage
                          ?.mainLangCertificateId?.message
                      }
                    </p>
                  </div>
                </div>
                <Separator orientation="horizontal" />
                <RatingGuide />
              </CardContent>
            </Card>
          );
        })}

        {/* ) : (
                <div></div>
              )} */}

        {!isLoading ? (
          <div className="flex justify-end mb-6">
            <Button
              size="sm"
              variant="outline"
              onClick={(e) => {
                e.preventDefault();
                addLanguage({
                  id: null,
                  languageName: "",
                  order:
                    profileForm.watch("languages.addedLanguages").length + 1,
                  speakingRating: undefined,
                  listeningRating: undefined,
                  writingRating: undefined,
                  mainLangCertificateId: undefined,
                  subLangCertificateId: undefined,
                });
              }}
            >
              <PlusCircleIcon className="text-muted-foreground" />
              Add more language
            </Button>
          </div>
        ) : (
          <></>
        )}

        <Card className="grid grid-cols mb-6 gap-2">
          <CardContent className="p-4 flex flex-col gap-3">
            <div className="flex flex-col">
              <Label className="text-muted-foreground font-bold text-base">
                English Language
                {/* <span className="text-red-600 font-semibold">*</span> */}
              </Label>

              {/* <Controller */}
              {/*   name="languages.englishLanguage.languageName" */}
              {/*   control={control} */}
              {/*   render={({ field }) => { */}
              {/*     return <Input value={"English"} readOnly />; */}
              {/*   }} */}
              {/* /> */}
            </div>

            <div className="flex justify-start items-start gap-2 ">
              <div>
                <Label className="text-muted-foreground mb-2">
                  Speaking:{" "}
                  {
                    //<span className="text-red-600 font-semibold">*</span>
                  }
                </Label>

                <Controller
                  name={`languages.englishLanguage.speakingRating`}
                  control={control}
                  render={({ field }) => {
                    return (
                      <Select
                        value={field.value?.toString()}
                        onValueChange={(value) =>
                          field.onChange(parseInt(value))
                        }
                      >
                        <SelectTrigger className="">
                          <SelectValue placeholder="Rating" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectLabel>Rating</SelectLabel>
                            {languageSkillRating.map((rating, index) => {
                              return (
                                <SelectItem key={index} value={rating.value}>
                                  {rating.value}
                                </SelectItem>
                              );
                            })}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    );
                  }}
                />
                <p className="text-destructive text-sm">
                  {
                    profileForm.formState.errors.languages?.englishLanguage
                      ?.speakingRating?.message
                  }
                </p>
              </div>

              <div>
                <Label className="text-muted-foreground mb-2">
                  Listening:{" "}
                  {
                    //<span className="text-red-600 font-semibold">*</span>
                  }
                </Label>

                <Controller
                  name={`languages.englishLanguage.listeningRating`}
                  control={control}
                  render={({ field }) => {
                    return (
                      <Select
                        value={field.value?.toString()}
                        onValueChange={(value) =>
                          field.onChange(parseInt(value))
                        }
                      >
                        <SelectTrigger className="">
                          <SelectValue placeholder="Rating" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectLabel>Rating</SelectLabel>
                            {languageSkillRating.map((rating, index) => {
                              return (
                                <SelectItem key={index} value={rating.value}>
                                  {rating.value}
                                </SelectItem>
                              );
                            })}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    );
                  }}
                />
                <p className="text-destructive text-sm">
                  {
                    profileForm.formState.errors.languages?.englishLanguage
                      ?.listeningRating?.message
                  }
                </p>
              </div>

              <div>
                <Label className="text-muted-foreground mb-2">
                  Writing:
                  {
                    //<span className="text-red-600 font-semibold">*</span>
                  }
                </Label>

                <Controller
                  name={`languages.englishLanguage.writingRating`}
                  control={control}
                  render={({ field }) => {
                    return (
                      <Select
                        value={field.value?.toString()}
                        onValueChange={(value) =>
                          field.onChange(parseInt(value))
                        }
                      >
                        <SelectTrigger className="">
                          <SelectValue placeholder="Rating" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectLabel>Rating</SelectLabel>
                            {languageSkillRating.map((rating, index) => {
                              return (
                                <SelectItem key={index} value={rating.value}>
                                  {rating.value}
                                </SelectItem>
                              );
                            })}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    );
                  }}
                />
                <p className="text-destructive text-sm">
                  {
                    profileForm.formState.errors.languages?.englishLanguage
                      ?.writingRating?.message
                  }
                </p>
              </div>

              <div>
                <Label className="text-muted-foreground mb-2">
                  Certificate (optional):
                </Label>

                <Controller
                  name={`languages.englishLanguage.mainLangCertificateId`}
                  control={control}
                  render={({ field }) => {
                    return (
                      <ComboBoxLanguageCertificate
                        mainLangCertIdValue={profileForm.getValues(
                          `languages.englishLanguage.mainLangCertificateId`,
                        )}
                        subLangCertIdValue={profileForm.getValues(
                          `languages.englishLanguage.subLangCertificateId`,
                        )}
                        onSelectValue={(mainLangCertId, subLangCertId) => {
                          profileForm.setValue(
                            `languages.englishLanguage.mainLangCertificateId`,
                            mainLangCertId,
                          );
                          profileForm.setValue(
                            `languages.englishLanguage.subLangCertificateId`,
                            subLangCertId,
                          );
                        }}
                      />
                    );
                  }}
                />
              </div>
            </div>
            <Separator orientation="horizontal" />
            <RatingGuide />
          </CardContent>
        </Card>

        {actionType === "afterRegistration" ? (
          <div className="flex justify-between items-center gap-3 mt-8">
            <Button
              type="button"
              variant="outline"
              onClick={() => onPrevPage()}
            >
              Previous
            </Button>
            {/* <Button onClick={() => onNextPage()}>Next</Button> */}
            <Button type="button" onClick={onNextPage}>
              Next
            </Button>
          </div>
        ) : (
          <div className="flex justify-end items-center gap-2 mt-8">
            {/* This will be changed in to cancel */}
            <Button variant="outline" onClick={() => onCancelProfileUpdate()}>
              Cancel
            </Button>
            <Button type="submit">
              {isRefetching ? (
                <>
                  Saving...{" "}
                  <Spinner className="text-white" show={isRefetching} />
                </>
              ) : (
                "Save"
              )}
            </Button>
          </div>
        )}
        {/* <div className="flex justify-end items-center mt-8">

            
            <Button onClick={() => onNextPage()}>Next</Button>
          </div> */}
      </ScrollArea>
    </>
  );
};

const RatingGuide = () => {
  return (
    <div className="text-primary italic text-sm w-fit flex justify-between gap-2 h-9 py-2">
      <div className="div">Rating Guide</div>
      <div className="div">Highest = 10</div>
      <div className="div">Lowest = 1</div>
    </div>
  );
};

export default LanguageFormDialog;
