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
import { PlusCircleIcon, X, Info } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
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
  { value: "10", label: "10 - Native/Fluent" },
  { value: "9", label: "9 - Near Native" },
  { value: "8", label: "8 - Very Advanced" },
  { value: "7", label: "7 - Advanced" },
  { value: "6", label: "6 - Upper Intermediate" },
  { value: "5", label: "5 - Intermediate" },
  { value: "4", label: "4 - Lower Intermediate" },
  { value: "3", label: "3 - Elementary" },
  { value: "2", label: "2 - Basic" },
  { value: "1", label: "1 - Beginner" },
];

type LanguageFormValues = z.infer<typeof languageFormSchema>;

type Props = {
  onSaveProfile: () => void;
  onCancelProfileUpdate: () => void;
};

const UpdateLanguageFormDialog = ({
  onSaveProfile,
  onCancelProfileUpdate,
}: Props) => {
  const [currentLanguages, setCurrentLanguages] = useState<
    UpdateApplicantLanguageRequest[]
  >([]);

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
      addedLanguages: [], // Add this default value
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

  const { control } = form;

  const {
    fields: addedLanguageFields,
    append: addLanguage,
    remove: removeLanguage,
  } = useFieldArray({
    control,
    name: "addedLanguages",
  });

  const { data: applicantLanguages, isLoading } = useQuery({
    queryFn: getApplicantLanguages,
    queryKey: ["applicantLanguage"],
    staleTime: 1000 * 60 * 20,
  });

  useEffect(() => {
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
      
      // Separate English from other languages
      const englishLang = sortedApplicantLanguages.find(
        (applicantLang) => applicantLang.languageName?.toLowerCase() === "english"
      );
      
      // Get non-English languages
      const nonEnglishLanguages = sortedApplicantLanguages.filter(
        (applicantLang) => applicantLang.languageName?.toLowerCase() !== "english"
      );
      
      // First non-English language becomes the primary language
      const firstLanguage = nonEnglishLanguages[0] || {
        languageName: "",
        order: 1,
        speakingRating: undefined,
        listeningRating: undefined,
        writingRating: undefined,
        mainLangCertificateId: undefined,
        subLangCertificateId: undefined,
      };
      
      // Rest become additional languages (excluding English)
      const additionalLanguages = nonEnglishLanguages.slice(1);
      
      form.reset({
        firstLanguage: firstLanguage,
        addedLanguages: additionalLanguages,
        englishLanguage: englishLang || {
          languageName: "English",
          speakingRating: undefined,
          listeningRating: undefined,
          writingRating: undefined,
          mainLangCertificateId: undefined,
          subLangCertificateId: undefined,
        },
      });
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

  const handleLanguageUpdate = (data: LanguageFormValues) => {
    const updatedApplicantLanguages: UpdateApplicantLanguageRequest[] = [];
    
    // Add first language (non-English primary language)
    updatedApplicantLanguages.push({
      id: data.firstLanguage.id || null,
      languageName: data.firstLanguage.languageName,
      order: 1,
      speakingRating: data.firstLanguage.speakingRating,
      listeningRating: data.firstLanguage.listeningRating,
      writingRating: data.firstLanguage.writingRating,
      mainLangCertificateId: data.firstLanguage.mainLangCertificateId || null,
      subLangCertificateId: data.firstLanguage.subLangCertificateId || null,
    });
    
    // Add English language (always required)
    if (
      data.englishLanguage.speakingRating != undefined &&
      data.englishLanguage.listeningRating != undefined &&
      data.englishLanguage.writingRating != undefined
    ) {
      updatedApplicantLanguages.push({
        id: data.englishLanguage.id || null,
        languageName: "English",
        order: 2,
        speakingRating: data.englishLanguage.speakingRating,
        listeningRating: data.englishLanguage.listeningRating,
        writingRating: data.englishLanguage.writingRating,
        mainLangCertificateId: data.englishLanguage.mainLangCertificateId || null,
        subLangCertificateId: data.englishLanguage.subLangCertificateId || null,
      });
    } else {
      toast.error("Please provide English language proficiency ratings");
      return;
    }
    
    // Add additional languages (excluding English if somehow present)
    const additionalLangs = data.addedLanguages
      .filter(lang => lang.languageName?.toLowerCase() !== "english")
      .map((lang, index) => ({
        id: lang.id || null,
        languageName: lang.languageName,
        order: index + 3, // Start from 3 since English is 2
        speakingRating: lang.speakingRating,
        listeningRating: lang.listeningRating,
        writingRating: lang.writingRating,
        mainLangCertificateId: lang.mainLangCertificateId || null,
        subLangCertificateId: lang.subLangCertificateId || null,
      }));
    
    updatedApplicantLanguages.push(...additionalLangs);

    console.log("Ready to send: ", updatedApplicantLanguages);

    toast.promise(mutation.mutateAsync(updatedApplicantLanguages), {
      loading: "Updating Languages...",
    });
  };

  const handleUpdateEnglishLanguageField = () => {
    // This function is now simplified since English is always a separate field
    // We don't need to sync it anymore from other fields
  };

  return (
    <>
      <div className="border-b pb-4">
        <DialogTitle className="text-2xl font-semibold text-foreground">
          Language Proficiency
        </DialogTitle>
        <p className="text-sm text-muted-foreground mt-1">
          Add your language skills and proficiency levels
        </p>
      </div>

      <ScrollArea
        className="h-[calc(100vh-270px)] mt-6 pr-4"
        viewportRef={null}
      >
        {isLoading && (
          <div className="flex justify-center items-center py-12">
            <Spinner show={true} />
            <p className="ml-2 text-muted-foreground">Loading languages...</p>
          </div>
        )}

        <FormProvider {...form}>
          <form
            onSubmit={form.handleSubmit(handleLanguageUpdate)}
            className="space-y-6"
          >
            {/* First Language Card */}
            <Card className="border-l-4 border-l-primary">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-semibold flex items-center gap-2">
                    Primary Language
                    <Badge variant="secondary" className="text-xs">Required</Badge>
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-sm font-medium">
                    Language Name <span className="text-destructive">*</span>
                  </Label>
                  <Controller
                    name="firstLanguage.languageName"
                    control={control}
                    render={({ field }) => {
                      // Get all selected languages to exclude from dropdown
                      const addedLanguages = form.watch("addedLanguages") || [];
                      const selectedLanguages = [
                        "English", // Always exclude English from primary language
                        ...addedLanguages
                          .map(lang => lang.languageName)
                          .filter(Boolean)
                      ];
                      
                      return (
                        <ComboBoxLanguage
                          value={field.value}
                          onSelectItem={(languageValue) => {
                            // Check if language is already selected
                            if (selectedLanguages.includes(languageValue)) {
                              toast.error(`${languageValue} is already selected`);
                              return;
                            }
                            field.onChange(languageValue);
                          }}
                        />
                      );
                    }}
                  />
                  {form.formState.errors.firstLanguage?.languageName && (
                    <p className="text-destructive text-xs mt-1">
                      {form.formState.errors.firstLanguage.languageName.message}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Speaking</Label>
                    <Controller
                      name="firstLanguage.speakingRating"
                      control={control}
                      render={({ field }) => {
                        return (
                          <Select
                            value={field.value?.toString()}
                            onValueChange={(value) => {
                              field.onChange(parseInt(value));
                            }}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select level" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectGroup>
                                {languageSkillRating.map((rating, index) => (
                                  <SelectItem key={index} value={rating.value}>
                                    {rating.label}
                                  </SelectItem>
                                ))}
                              </SelectGroup>
                            </SelectContent>
                          </Select>
                        );
                      }}
                    />
                    {form.formState.errors.firstLanguage?.speakingRating && (
                      <p className="text-destructive text-xs">
                        {form.formState.errors.firstLanguage.speakingRating.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Listening</Label>
                    <Controller
                      name="firstLanguage.listeningRating"
                      render={({ field }) => {
                        return (
                          <Select
                            value={field.value?.toString()}
                            onValueChange={(value) => {
                              field.onChange(parseInt(value));
                            }}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select level" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectGroup>
                                {languageSkillRating.map((rating, index) => (
                                  <SelectItem key={index} value={rating.value}>
                                    {rating.label}
                                  </SelectItem>
                                ))}
                              </SelectGroup>
                            </SelectContent>
                          </Select>
                        );
                      }}
                    />
                    {form.formState.errors.firstLanguage?.listeningRating && (
                      <p className="text-destructive text-xs">
                        {form.formState.errors.firstLanguage.listeningRating.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Writing</Label>
                    <Controller
                      name="firstLanguage.writingRating"
                      control={control}
                      render={({ field }) => {
                        return (
                          <Select
                            value={field.value?.toString()}
                            onValueChange={(value) => {
                              field.onChange(parseInt(value));
                            }}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select level" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectGroup>
                                {languageSkillRating.map((rating, index) => (
                                  <SelectItem key={index} value={rating.value}>
                                    {rating.label}
                                  </SelectItem>
                                ))}
                              </SelectGroup>
                            </SelectContent>
                          </Select>
                        );
                      }}
                    />
                    {form.formState.errors.firstLanguage?.writingRating && (
                      <p className="text-destructive text-xs">
                        {form.formState.errors.firstLanguage.writingRating.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-medium">
                      Certificate <span className="text-muted-foreground text-xs">(Optional)</span>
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
                            }}
                          />
                        );
                      }}
                    />
                  </div>
                </div>

                <Separator />
                <RatingGuide />
              </CardContent>
            </Card>

            {/* English Language Card (Default - Always Visible) */}
            <Card className="border-l-4 border-l-blue-500 bg-blue-50/50 dark:bg-blue-950/20">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-semibold flex items-center gap-2">
                    English Language Proficiency
                    <Badge className="text-xs">Required</Badge>
                  </CardTitle>
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                  English proficiency is mandatory for all applicants
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Language Name</Label>
                  <Input value="English" readOnly className="bg-muted cursor-not-allowed" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">
                      Speaking <span className="text-destructive">*</span>
                    </Label>
                    <Controller
                      name="englishLanguage.speakingRating"
                      control={control}
                      render={({ field }) => {
                        return (
                          <Select
                            value={field.value?.toString()}
                            onValueChange={(value) => field.onChange(parseInt(value))}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select level" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectGroup>
                                {languageSkillRating.map((rating, index) => (
                                  <SelectItem key={index} value={rating.value}>
                                    {rating.label}
                                  </SelectItem>
                                ))}
                              </SelectGroup>
                            </SelectContent>
                          </Select>
                        );
                      }}
                    />
                    {form.formState.errors.englishLanguage?.speakingRating && (
                      <p className="text-destructive text-xs">
                        {form.formState.errors.englishLanguage.speakingRating.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-medium">
                      Listening <span className="text-destructive">*</span>
                    </Label>
                    <Controller
                      name="englishLanguage.listeningRating"
                      control={control}
                      render={({ field }) => {
                        return (
                          <Select
                            value={field.value?.toString()}
                            onValueChange={(value) => field.onChange(parseInt(value))}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select level" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectGroup>
                                {languageSkillRating.map((rating, index) => (
                                  <SelectItem key={index} value={rating.value}>
                                    {rating.label}
                                  </SelectItem>
                                ))}
                              </SelectGroup>
                            </SelectContent>
                          </Select>
                        );
                      }}
                    />
                    {form.formState.errors.englishLanguage?.listeningRating && (
                      <p className="text-destructive text-xs">
                        {form.formState.errors.englishLanguage.listeningRating.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-medium">
                      Writing <span className="text-destructive">*</span>
                    </Label>
                    <Controller
                      name="englishLanguage.writingRating"
                      control={control}
                      render={({ field }) => {
                        return (
                          <Select
                            value={field.value?.toString()}
                            onValueChange={(value) => field.onChange(parseInt(value))}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select level" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectGroup>
                                {languageSkillRating.map((rating, index) => (
                                  <SelectItem key={index} value={rating.value}>
                                    {rating.label}
                                  </SelectItem>
                                ))}
                              </SelectGroup>
                            </SelectContent>
                          </Select>
                        );
                      }}
                    />
                    {form.formState.errors.englishLanguage?.writingRating && (
                      <p className="text-destructive text-xs">
                        {form.formState.errors.englishLanguage.writingRating.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-medium">
                      Certificate <span className="text-muted-foreground text-xs">(Optional)</span>
                    </Label>
                    <Controller
                      name="englishLanguage.mainLangCertificateId"
                      control={control}
                      render={({ field }) => {
                        return (
                          <ComboBoxLanguageCertificate
                            mainLangCertIdValue={form.getValues(
                              "englishLanguage.mainLangCertificateId",
                            )}
                            subLangCertIdValue={form.getValues(
                              "englishLanguage.subLangCertificateId",
                            )}
                            onSelectValue={(mainLangCertId, subLangCertId) => {
                              form.setValue(
                                "englishLanguage.mainLangCertificateId",
                                mainLangCertId,
                              );
                              form.setValue(
                                "englishLanguage.subLangCertificateId",
                                subLangCertId,
                              );
                            }}
                          />
                        );
                      }}
                    />
                  </div>
                </div>

                <Separator />
                <RatingGuide />
              </CardContent>
            </Card>

            {/* Additional Languages */}
            {addedLanguageFields.map((field, index) => {
              return (
                <Card key={field.id}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg font-semibold flex items-center gap-2">
                        Additional Language #{index + 1}
                        <Badge variant="outline" className="text-xs">
                          Optional
                        </Badge>
                      </CardTitle>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => removeLanguage(index)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Language Name</Label>
                      <Controller
                        name={`addedLanguages.${index}.languageName`}
                        control={control}
                        render={({ field }) => {
                          // Get all selected languages to exclude from dropdown
                          const addedLanguages = form.watch("addedLanguages") || [];
                          const selectedLanguages = [
                            form.watch("firstLanguage.languageName"),
                            "English", // Always exclude English
                            ...addedLanguages
                              .filter((_, i) => i !== index) // Exclude current field
                              .map(lang => lang.languageName)
                              .filter(Boolean)
                          ];
                          
                          return (
                            <ComboBoxLanguage
                              value={field.value ? field.value : undefined}
                              onSelectItem={(languageValue) => {
                                // Check if language is already selected
                                if (selectedLanguages.includes(languageValue)) {
                                  toast.error(`${languageValue} is already selected`);
                                  return;
                                }
                                field.onChange(languageValue);
                              }}
                            />
                          );
                        }}
                      />
                      {form.formState.errors.addedLanguages?.[index]?.languageName && (
                        <p className="text-destructive text-xs">
                          {form.formState.errors.addedLanguages[index].languageName.message}
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div className="space-y-2">
                        <Label className="text-sm font-medium">Speaking</Label>
                        <Controller
                          name={`addedLanguages.${index}.speakingRating`}
                          control={control}
                          render={({ field }) => {
                            return (
                              <Select
                                value={field.value?.toString()}
                                onValueChange={(value) => {
                                  field.onChange(parseInt(value));
                                }}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Select level" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectGroup>
                                    {languageSkillRating.map((rating, index) => (
                                      <SelectItem key={index} value={rating.value}>
                                        {rating.label}
                                      </SelectItem>
                                    ))}
                                  </SelectGroup>
                                </SelectContent>
                              </Select>
                            );
                          }}
                        />
                        {form.formState.errors.addedLanguages?.[index]?.speakingRating && (
                          <p className="text-destructive text-xs">
                            {form.formState.errors.addedLanguages[index].speakingRating.message}
                          </p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label className="text-sm font-medium">Listening</Label>
                        <Controller
                          name={`addedLanguages.${index}.listeningRating`}
                          control={control}
                          render={({ field }) => {
                            return (
                              <Select
                                value={field.value?.toString()}
                                onValueChange={(value) => {
                                  field.onChange(parseInt(value));
                                }}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Select level" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectGroup>
                                    {languageSkillRating.map((rating, index) => (
                                      <SelectItem key={index} value={rating.value}>
                                        {rating.label}
                                      </SelectItem>
                                    ))}
                                  </SelectGroup>
                                </SelectContent>
                              </Select>
                            );
                          }}
                        />
                        {form.formState.errors.addedLanguages?.[index]?.listeningRating && (
                          <p className="text-destructive text-xs">
                            {form.formState.errors.addedLanguages[index].listeningRating.message}
                          </p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label className="text-sm font-medium">Writing</Label>
                        <Controller
                          name={`addedLanguages.${index}.writingRating`}
                          control={control}
                          render={({ field }) => {
                            return (
                              <Select
                                value={field.value?.toString()}
                                onValueChange={(value) => {
                                  field.onChange(parseInt(value));
                                }}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Select level" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectGroup>
                                    {languageSkillRating.map((rating, index) => (
                                      <SelectItem key={index} value={rating.value}>
                                        {rating.label}
                                      </SelectItem>
                                    ))}
                                  </SelectGroup>
                                </SelectContent>
                              </Select>
                            );
                          }}
                        />
                        {form.formState.errors.addedLanguages?.[index]?.writingRating && (
                          <p className="text-destructive text-xs">
                            {form.formState.errors.addedLanguages[index].writingRating.message}
                          </p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label className="text-sm font-medium">
                          Certificate <span className="text-muted-foreground text-xs">(Optional)</span>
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
                                onSelectValue={(mainLangCertId, subLangCertId) => {
                                  form.setValue(
                                    `addedLanguages.${index}.mainLangCertificateId`,
                                    mainLangCertId,
                                  );
                                  form.setValue(
                                    `addedLanguages.${index}.subLangCertificateId`,
                                    subLangCertId,
                                  );
                                }}
                              />
                            );
                          }}
                        />
                      </div>
                    </div>

                    <Separator />
                    <RatingGuide />
                  </CardContent>
                </Card>
              );
            })}

            {/* Add Language Button */}
            {!isLoading ? (
              <div className="flex justify-end mb-6">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={(e) => {
                    e.preventDefault();

                    const totalLanguages =
                      2 + form.watch("addedLanguages").length; // 2 = firstLanguage + English

                    if (totalLanguages >= 10) {
                      toast.warning("You can only add up to 10 languages.");
                      return;
                    }

                    addLanguage({
                      id: null,
                      languageName: "",
                      order: form.watch("addedLanguages").length + 3, // Start after Primary(1) and English(2)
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

            {/* Action Buttons */}
            <div className="flex justify-end items-center gap-3 pt-6 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={() => onCancelProfileUpdate()}
                disabled={mutation.isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={mutation.isPending} className="min-w-[100px]">
                {mutation.isPending ? (
                  <>
                    <Spinner className="mr-2 h-4 w-4" show={mutation.isPending} />
                    Saving...
                  </>
                ) : (
                  "Save Changes"
                )}
              </Button>
            </div>
          </form>
        </FormProvider>
      </ScrollArea>
    </>
  );
};

const RatingGuide = () => {
  return (
    <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/50 rounded-md p-3">
      <Info className="h-4 w-4 flex-shrink-0" />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <span className="font-medium">Rating Guide:</span>
        <span>10 = Native/Fluent</span>
        <span>•</span>
        <span>5 = Intermediate</span>
        <span>•</span>
        <span>1 = Beginner</span>
      </div>
    </div>
  );
};

export default UpdateLanguageFormDialog;
