import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { useEffect, useState } from "react";

import ComboBoxLanguage from "@/applicants/shared/ComboBox/ComboBoxLanguage";
import { z } from "zod";
import ComboBoxLanguageCertificate from "@/applicants/shared/ComboBox/ComboBoxLanguageCertificate";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getApplicantLanguages,
  updateApplicantLanguages,
} from "@/services/applicant/applicantProfileService";
import { UpdateApplicantLanguageRequest } from "@/models/applicantModels/applicantProfile";
import {
  Controller,
  FormProvider,
  useFieldArray,
  useForm,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "sonner";
import { AxiosError } from "axios";
import { languageFormSchema } from "@/applicants/shared/ProfileRegistrationFormDialog/ProfileFormSchema/ProfileFormSchema";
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

type LanguageFormValues = z.infer<typeof languageFormSchema>;

type Props = {
  onSaveProfile: () => void; // This prop is used when updating profile

  onCancelProfileUpdate: () => void; // This prop is used when canceling profile update
};

const UpdateLanguageFormDialog = ({
  onSaveProfile,
  onCancelProfileUpdate,
}: Props) => {
  // Hold the state of languages
  const [currentLanguages, setCurrentLanguages] = useState<
    UpdateApplicantLanguageRequest[]
  >([]);

  // Intialize form
  const form = useForm<LanguageFormValues>({
    resolver: zodResolver(languageFormSchema),
    defaultValues: {
      firstLanguage: {
        languageName: "",
        order: 1,
        speakingRating: undefined,
        listeningRating: undefined,
        writingRating: undefined,
        mainLangCertificateId: undefined,
        subLangCertificateId: undefined,
      },
      englishLanguage: {
        languageName: "English",
        speakingRating: undefined,
        listeningRating: undefined,
        writingRating: undefined,
        mainLangCertificateId: undefined,
        subLangCertificateId: undefined,
      },
    },
  });

  // Extract control from useForm hook
  const { control } = form;

  // For managing added languages fields
  const {
    fields: addedLanguageFields,
    append: addLanguage,
    remove: removeLanguage,
  } = useFieldArray({
    control,
    name: "addedLanguages",
  });

  // fetch existing applicant languages from api only if the action is "update"
  const { data: applicantLanguages, isLoading } = useQuery({
    queryFn: getApplicantLanguages,
    queryKey: ["applicantLanguage"],
    staleTime: 1000 * 60 * 20,
  });

  // Set form values upon component render
  useEffect(() => {
    // if the action is to update the existing applicant languages for their profile
    if (applicantLanguages) {
      console.log("Fetched applicant languages: ", applicantLanguages);
      const sortedApplicantLanguages = applicantLanguages.map(
        (applicantLang, index) => {
          return { ...applicantLang, order: index + 1 };
        },
      );
      console.log(
        "Transformed applicant order languages: ",
        sortedApplicantLanguages,
      );
      form.reset({
        firstLanguage: sortedApplicantLanguages.find(
          // Set the first language value
          (applicantLang) => applicantLang.order == 1,
        ),
        // Add to the added languages the remaining language
        addedLanguages: sortedApplicantLanguages.filter(
          (applicantLang) => applicantLang.order !== 1,
        ),
        englishLanguage: sortedApplicantLanguages.find(
          (applicantLang) => applicantLang.languageName == "English",
        ),
      });
      console.log("Added languages length: ", addedLanguageFields.length);
    }
  }, [applicantLanguages]);

  const [isRefetching, setIsRefetching] = useState(false);

  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: updateApplicantLanguages,
    onSuccess: async (response) => {
      setIsRefetching(true);
      await queryClient.invalidateQueries({
        queryKey: ["applicantProfile"],
      });
      await queryClient.invalidateQueries({
        queryKey: ["applicantLanguage"],
      });
      setIsRefetching(false);
      toast.success(response.message);
      onSaveProfile();
    },
    onError: (error: AxiosError<{ message: string }>) => {
      if (error.status === 304) {
        toast.warning("No changes were made!");
      } else {
        toast.error(error.response?.data.message);
      }
      onSaveProfile();
    },
  });

 const handleLanguageUpdate = async (data: LanguageFormValues) => {
  const updatedApplicantLanguages: UpdateApplicantLanguageRequest[] = [data.firstLanguage];

  // Include all manually added languages
  if (data.addedLanguages?.length) {
    data.addedLanguages.forEach((addedLanguage) => {
      if (
        addedLanguage.languageName &&
        addedLanguage.order &&
        addedLanguage.speakingRating !== undefined &&
        addedLanguage.listeningRating !== undefined &&
        addedLanguage.writingRating !== undefined
      ) {
        updatedApplicantLanguages.push({
          id: addedLanguage.id,
          order: addedLanguage.order,
          languageName: addedLanguage.languageName,
          speakingRating: addedLanguage.speakingRating,
          writingRating: addedLanguage.writingRating,
          listeningRating: addedLanguage.listeningRating,
          mainLangCertificateId: addedLanguage.mainLangCertificateId,
          subLangCertificateId: addedLanguage.subLangCertificateId,
        });
      }
    });
  }

  // 🧠 Always include English if missing
  const hasEnglish = updatedApplicantLanguages.some(
    (lang) => lang.languageName?.toLowerCase() === "english"
  );

  if (!hasEnglish) {
    updatedApplicantLanguages.push({
      languageName: "English",
      order: updatedApplicantLanguages.length + 1,
      speakingRating: 5,
      listeningRating: 5,
      writingRating: 5,
      mainLangCertificateId: undefined,
      subLangCertificateId: undefined,
    });
  }

  // 🧹 Filter out incomplete entries just in case
  const validLanguages = updatedApplicantLanguages.filter(
    (lang) =>
      lang.languageName &&
      lang.speakingRating !== undefined &&
      lang.listeningRating !== undefined &&
      lang.writingRating !== undefined
  );

  console.log("📦 Final payload:", validLanguages);

  await toast.promise(mutation.mutateAsync(validLanguages), {
    loading: "Updating Languages...",
  });
};


  // To set english language field value, whenever "English" was selected either as their first language or one of the their added languages
  const handleUpdateEnglishLanguageField = () => {
    // Get the first language form field value if their first language is English
    const englishAsFirstLanguage =
      form.getValues("firstLanguage")?.languageName?.toLowerCase() === "english"
        ? form.getValues("firstLanguage")
        : undefined;

    // Find an existing english language in the added languages form field array value
    const englishAsAddedLanguageEntry = form
      .getValues("addedLanguages")
      .find((lang) => {
        return lang.languageName?.toLowerCase() === "english";
      });

    if (englishAsFirstLanguage) {
      form.setValue("englishLanguage", {
        languageName: "English",
        speakingRating: englishAsFirstLanguage.speakingRating
          ? englishAsFirstLanguage.speakingRating
          : form.getValues("englishLanguage.speakingRating"),
        listeningRating: englishAsFirstLanguage.listeningRating
          ? englishAsFirstLanguage.listeningRating
          : form.getValues("englishLanguage.listeningRating"),
        writingRating: englishAsFirstLanguage.writingRating
          ? englishAsFirstLanguage.writingRating
          : form.getValues("englishLanguage.writingRating"),
        mainLangCertificateId: englishAsFirstLanguage.mainLangCertificateId
          ? englishAsFirstLanguage.mainLangCertificateId
          : form.getValues("englishLanguage.mainLangCertificateId"),
        subLangCertificateId: englishAsFirstLanguage.subLangCertificateId
          ? englishAsFirstLanguage.subLangCertificateId
          : form.getValues("englishLanguage.subLangCertificateId"),
      });
    }

    if (englishAsAddedLanguageEntry) {
      form.setValue("englishLanguage", {
        languageName: "English",
        speakingRating: englishAsAddedLanguageEntry.speakingRating
          ? englishAsAddedLanguageEntry.speakingRating
          : form.getValues("englishLanguage.speakingRating"),
        listeningRating: englishAsAddedLanguageEntry.listeningRating
          ? englishAsAddedLanguageEntry.listeningRating
          : form.getValues("englishLanguage.listeningRating"),
        writingRating: englishAsAddedLanguageEntry.writingRating
          ? englishAsAddedLanguageEntry.writingRating
          : form.getValues("englishLanguage.writingRating"),
        mainLangCertificateId: englishAsAddedLanguageEntry.mainLangCertificateId
          ? englishAsAddedLanguageEntry.mainLangCertificateId
          : form.getValues("englishLanguage.mainLangCertificateId"),
        subLangCertificateId: englishAsAddedLanguageEntry.subLangCertificateId
          ? englishAsAddedLanguageEntry.subLangCertificateId
          : form.getValues("englishLanguage.subLangCertificateId"),
      });
    }

    if (
      englishAsFirstLanguage == undefined &&
      englishAsAddedLanguageEntry == undefined
    ) {
      form.resetField("englishLanguage", {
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
        {isLoading && (
          <div className="flex justify-center items-center">
            <p>Loading...</p>
          </div>
        )}

        <FormProvider {...form}>
          <form
            onSubmit={form.handleSubmit(handleLanguageUpdate)}
            className="px-2"
          >
            <Card className="grid grid-cols mb-6 gap-2">
              <CardContent className="p-4 flex flex-col gap-2">
                <div className="grid md:grid-cols-2 grid-cols-1 gap-2">
                  <div className="flex flex-col">
                    <Label className="text-muted-foreground font-bold text-base mb-2">
                      First Language{" "}
                      <span className="text-red-600 font-semibold">*</span>
                    </Label>

                    <Controller
                      name="firstLanguage.languageName"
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
                        form.formState.errors.firstLanguage?.languageName
                          ?.message
                      }
                    </p>
                  </div>
                </div>

                <div className="flex md:flex-row flex-col md:justify-start md:items-start gap-2 ">
                  <div>
                    <Label className="text-muted-foreground mb-2">
                      Speaking:{" "}
                      {/* <span className="text-red-600 font-semibold">*</span> */}
                    </Label>

                    <Controller
                      name="firstLanguage.speakingRating"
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
                        form.formState.errors.firstLanguage?.speakingRating
                          ?.message
                      }
                    </p>
                  </div>

                  <div>
                    <Label className="text-muted-foreground mb-2">
                      Listening:{" "}
                      {/* <span className="text-red-600 font-semibold">*</span> */}
                    </Label>

                    <Controller
                      name="firstLanguage.listeningRating"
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
                        form.formState.errors.firstLanguage?.listeningRating
                          ?.message
                      }
                    </p>
                  </div>

                  <div>
                    <Label className="text-muted-foreground mb-2">
                      Writing:{" "}
                      {/* <span className="text-red-600 font-semibold">*</span> */}
                    </Label>

                    <Controller
                      name="firstLanguage.writingRating"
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
                        form.formState.errors.firstLanguage?.speakingRating
                          ?.message
                      }
                    </p>
                  </div>

                  <div className="">
                    <Label className="text-muted-foreground mb-2">
                      Language Certificate (optional):
                    </Label>

                    <Controller
                      name="firstLanguage.mainLangCertificateId"
                      control={control}
                      render={({ field }) => {
                        return (
                          <ComboBoxLanguageCertificate
                            mainLangCertIdValue={form.getValues(
                              "firstLanguage.mainLangCertificateId",
                            )}
                            subLangCertIdValue={form.getValues(
                              "firstLanguage.subLangCertificateId",
                            )}
                            onSelectValue={(mainLangCertId, subLangCertId) => {
                              form.setValue(
                                "firstLanguage.mainLangCertificateId",
                                mainLangCertId,
                              );
                              form.setValue(
                                "firstLanguage.subLangCertificateId",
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
                <RatingGuide />
              </CardContent>
            </Card>

            {addedLanguageFields.map((field, index) => {
              return (
                <Card key={field.id} className="grid grid-cols mb-6 gap-2">
                  <CardContent className="p-4 flex flex-col gap-2">
                    <div className="grid md:grid-cols-2 grid-cols-1 gap-2">
                      <div className="flex flex-col">
                        <div className="flex justify-between items-start">
                          <Label className="text-muted-foreground font-bold text-base mb-2">
                            {index + 2 == 2
                              ? "2nd"
                              : index + 2 == 3
                                ? "3rd"
                                : index + 2 + "th"}{" "}
                            Language (optional)
                            {/* <span className="text-red-600 font-semibold">*</span> */}
                          </Label>

                          <div
                            className=" cursor-pointer p-2 rounded hover:bg-secondary"
                            onClick={() => {
                              removeLanguage(index);
                            }}
                          >
                            <X size={12} />
                          </div>
                        </div>

                        <Controller
                          name={`addedLanguages.${index}.languageName`}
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
                            form.formState.errors.addedLanguages?.[index]
                              ?.languageName?.message
                          }
                        </p>
                      </div>
                    </div>

                    <div className="flex md:flex-row flex-col md:justify-start md:items-start gap-2 ">
                      <div>
                        <Label className="text-muted-foreground mb-2">
                          Speaking:{" "}
                          {/* <span className="text-red-600 font-semibold">*</span> */}
                        </Label>

                        <Controller
                          name={`addedLanguages.${index}.speakingRating`}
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
                            form.formState.errors.addedLanguages?.[index]
                              ?.speakingRating?.message
                          }
                        </p>
                      </div>

                      <div>
                        <Label className="text-muted-foreground mb-2">
                          Listening:{" "}
                          {/* <span className="text-red-600 font-semibold">*</span> */}
                        </Label>

                        <Controller
                          name={`addedLanguages.${index}.listeningRating`}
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
                                    {languageSkillRating.map(
                                      (rating, index) => {
                                        return (
                                          <SelectItem
                                            key={index}
                                            value={rating.value}
                                          >
                                            {rating.value}
                                          </SelectItem>
                                        );
                                      },
                                    )}
                                  </SelectGroup>
                                </SelectContent>
                              </Select>
                            );
                          }}
                        />
                        <p className="text-destructive text-sm">
                          {
                            form.formState.errors.addedLanguages?.[index]
                              ?.listeningRating?.message
                          }
                        </p>
                      </div>

                      <div>
                        <Label className="text-muted-foreground mb-2">
                          Writing:{" "}
                          {/* <span className="text-red-600 font-semibold">*</span> */}
                        </Label>

                        <Controller
                          name={`addedLanguages.${index}.writingRating`}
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
                                    {languageSkillRating.map(
                                      (rating, index) => {
                                        return (
                                          <SelectItem
                                            key={index}
                                            value={rating.value}
                                          >
                                            {rating.value}
                                          </SelectItem>
                                        );
                                      },
                                    )}
                                  </SelectGroup>
                                </SelectContent>
                              </Select>
                            );
                          }}
                        />

                        <p className="text-destructive text-sm">
                          {
                            form.formState.errors.addedLanguages?.[index]
                              ?.writingRating?.message
                          }
                        </p>
                      </div>

                      <div className="">
                        <Label className="text-muted-foreground mb-2">
                          Certificate (optional):
                        </Label>

                        <Controller
                          name={`addedLanguages.${index}.mainLangCertificateId`}
                          control={control}
                          render={({ field }) => {
                            return (
                              <ComboBoxLanguageCertificate
                                mainLangCertIdValue={form.getValues(
                                  `addedLanguages.${index}.mainLangCertificateId`,
                                )}
                                subLangCertIdValue={form.getValues(
                                  `addedLanguages.${index}.subLangCertificateId`,
                                )}
                                onSelectValue={(
                                  mainLangCertId,
                                  subLangCertId,
                                ) => {
                                  form.setValue(
                                    `addedLanguages.${index}.mainLangCertificateId`,
                                    mainLangCertId,
                                  );
                                  form.setValue(
                                    `addedLanguages.${index}.subLangCertificateId`,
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
                            form.formState.errors.englishLanguage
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
                      order: form.watch("addedLanguages").length + 1,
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
              <CardContent className="p-4 flex flex-col gap-2">
                <div className="grid md:grid-cols-2 grid-cols-1 gap-2">
                  <div className="flex flex-col">
                    <Label className="text-muted-foreground font-bold text-base mb-2">
                      English Language
                      <span className="text-red-600 font-semibold">*</span>
                    </Label>

                    <Controller
                      name="englishLanguage.languageName"
                      control={control}
                      render={({ field }) => {
                        return <Input value={"English"} readOnly />;
                      }}
                    />
                  </div>
                </div>

                <div className="flex md:flex-row flex-col md:justify-start md:items-start gap-2 ">
                  <div>
                    <Label className="text-muted-foreground mb-2">
                      Speaking:{" "}
                      {/* <span className="text-red-600 font-semibold">*</span> */}
                    </Label>

                    <Controller
                      name={`englishLanguage.speakingRating`}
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
                        form.formState.errors.englishLanguage?.speakingRating
                          ?.message
                      }
                    </p>
                  </div>

                  <div>
                    <Label className="text-muted-foreground mb-2">
                      Listening:{" "}
                      {/* <span className="text-red-600 font-semibold">*</span> */}
                    </Label>

                    <Controller
                      name={`englishLanguage.listeningRating`}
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
                        form.formState.errors.englishLanguage?.listeningRating
                          ?.message
                      }
                    </p>
                  </div>

                  <div>
                    <Label className="text-muted-foreground mb-2">
                      Writing:{" "}
                      {/* <span className="text-red-600 font-semibold">*</span> */}
                    </Label>

                    <Controller
                      name={`englishLanguage.writingRating`}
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
                        form.formState.errors.englishLanguage?.writingRating
                          ?.message
                      }
                    </p>
                  </div>

                  <div>
                    <Label className="text-muted-foreground mb-2">
                      Certificate (optional):
                    </Label>

                    <Controller
                      name={`englishLanguage.mainLangCertificateId`}
                      control={control}
                      render={({ field }) => {
                        return (
                          <ComboBoxLanguageCertificate
                            mainLangCertIdValue={form.getValues(
                              `englishLanguage.mainLangCertificateId`,
                            )}
                            subLangCertIdValue={form.getValues(
                              `englishLanguage.subLangCertificateId`,
                            )}
                            onSelectValue={(mainLangCertId, subLangCertId) => {
                              form.setValue(
                                `englishLanguage.mainLangCertificateId`,
                                mainLangCertId,
                              );
                              form.setValue(
                                `englishLanguage.subLangCertificateId`,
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

            <div className="flex justify-end items-center gap-2 mt-8">
              {/* This will be changed in to cancel */}
              <Button variant="outline" onClick={() => onCancelProfileUpdate()}>
                Cancel
              </Button>
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending ? (
                  <>
                    Saving...{" "}
                    <Spinner className="text-white" show={mutation.isPending} />
                  </>
                ) : (
                  "Save"
                )}
              </Button>
            </div>

            {/* <div className="flex justify-end items-center mt-8">
            
            <Button onClick={() => onNextPage()}>Next</Button>
          </div> */}
          </form>
        </FormProvider>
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

export default UpdateLanguageFormDialog;
