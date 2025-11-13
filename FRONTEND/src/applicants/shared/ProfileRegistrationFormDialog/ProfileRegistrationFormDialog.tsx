import React, { useEffect, useState } from "react";

import PersonalInformationFormDialog from "./PersonalInformationFormDialog";

import WorkPreferenceForm from "./WorkPreferenceForm";
import EducationFormDialog from "./EducationFormDialog";
import AddSkillFormDialog from "./AddSkillFormDialog";
import LanguageFormDialog from "./LanguageFormDialog";
import WorkExpFormDialog from "./WorkExpFormDialog";
import UploadFilesFormDialog from "./UploadFilesFormDialog";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { PocketIcon } from "lucide-react";
import {
  ICreateApplicantInfoRequest,
  ICreateApplicantWorkPreferenceRequest,
} from "@/models/applicantModels/IApplicantInformation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createApplicantProfile,
  getApplicantLanguages,
  getProfile,
  updateApplicantEducationWithLicenseAndCert,
  updateApplicantExperiences,
  updateApplicantLanguages,
  updateApplicantPersonalInfo,
  updateApplicantSkills,
  updateApplicantWorkPreferences,
} from "@/services/applicant/applicantProfileService";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { hideApplicantInfoDialog } from "@/redux/slices/applicantInfoDialogSlice";
import ProgressBar from "../ProgressBar/ProgressBar";

import { showNotificationModal } from "@/redux/slices/notificationModalSlice";
import { z } from "zod";
import {
  EducationAndLicenseSchema,
  languageFormSchema,
  personalInfoFormSchema,
  skillFormSchema,
  WorkExperienceFormSchema,
  workPreferenceFormSchema,
} from "./ProfileFormSchema/ProfileFormSchema";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ApplicantLanguageResponseDto,
  ApplicantProfileResponseDto,
  CreateUpdateApplicantCertificateRequest,
  CreateUpdateApplicantEducationRequest,
  CreateUpdateApplicantLicenseRequest,
  CreateUpdateApplicantSkillsRequest,
  UpdateApplicantEducationWithLicenseRequest,
  UpdateApplicantExperience,
  UpdateApplicantLanguageRequest,
  UpdateApplicantPersonalInfoRequest,
} from "@/models/applicantModels/applicantProfile";
import { toast } from "sonner";
import ClosingNoticeDialog from "./ClosingNoticeDialog";
import { AxiosError } from "axios";
import CompleteRegistrationDialog from "./CompleteRegistrationDialog";
import {
  hideCompleteRegistrationModal,
  showCompleteRegistrationModal,
} from "@/redux/slices/completeRegistrationSlice";
import { PreviewProfileDialogApplicant } from "./PreviewProfileDialog";

const ProfileFormRegistrationSchema = z.object({
  personalInformation: personalInfoFormSchema,
  preferences: workPreferenceFormSchema,
  languages: languageFormSchema,
  educationLicensesCerts: EducationAndLicenseSchema,
  experiences: WorkExperienceFormSchema,
  skills: skillFormSchema,
});
export type ProfileRegistrationFormType = z.infer<
  typeof ProfileFormRegistrationSchema
>;

// Define fields per step
const stepFieldsMap: Record<number, string[]> = {
  1: ["personalInformation", "personalInformation.phoneNumbers"],
  2: [
    "preferences",
    "preferences.dreamCountries",
    "preferences.preferredJobs",
    "preferences.preferredIndustries",
    "preferences.preferredEmpType",
  ],
  3: ["languages", "languages.firstLanguage", "languages.englishLanguage"],
  4: [
    "educationLicensesCerts",
    "educationLicensesCerts.highestEducId",
    "educationLicensesCerts.phd",
    "educationLicensesCerts.masters",
    "educationLicensesCerts.bachelor",
    "educationLicensesCerts.seniorHigh",
    "educationLicensesCerts.juniorHigh",
    "educationLicensesCerts.vocational",
    "educationLicensesCerts.associate",
    "educationLicensesCerts.licenses",
    "educationLicensesCerts.certificates",
  ],
  5: ["experiences"],
  6: ["skills"],
};

type Props = {};

type EducationFormValues = z.infer<typeof EducationAndLicenseSchema>;

const educFormDefaultValues: EducationFormValues = {
  highestEducId: undefined,
  phd: [
    {
      applicantEducId: undefined,
      level: "PhD",
      course: undefined,
      specialization: undefined,
      universityName: undefined,
      status: undefined,
      dateFrom: undefined,
      dateUntil: undefined,
    },
  ],
  masters: [
    {
      applicantEducId: undefined,
      level: "Masteral",
      course: undefined,
      specialization: undefined,
      universityName: undefined,
      status: undefined,
      dateFrom: undefined,
      dateUntil: undefined,
    },
  ],
  bachelor: [
    {
      applicantEducId: undefined,
      level: "Bachelor",
      course: undefined,
      specialization: undefined,
      universityName: undefined,
      status: undefined,
      dateFrom: undefined,
      dateUntil: undefined,
    },
  ],

  seniorHigh: {
    applicantEducId: undefined,
    level: "Senior High",
    universityName: undefined,
    status: undefined,
    dateFrom: undefined,
    dateUntil: undefined,
  },

  juniorHigh: {
    applicantEducId: undefined,
    level: "Junior High",
    universityName: undefined,
    yearLevel: undefined,
    status: undefined,
    dateFrom: undefined,
    dateUntil: undefined,
  },

  vocational: [
    {
      applicantEducId: undefined,
      level: "vocational",
      course: undefined,
      specialization: undefined,
      universityName: undefined,
      status: undefined,
      dateFrom: undefined,
      dateUntil: undefined,
    },
  ],
  associate: [
    {
      applicantEducId: undefined,
      level: "associate",
      course: undefined,
      specialization: undefined,
      universityName: undefined,
      status: undefined,
      dateFrom: undefined,
      dateUntil: undefined,
    },
  ],

  licenses: [
    {
      applicantLicenseId: undefined,
      selectedLicense: undefined,
      otherLicense: undefined,
    },
  ],

  certificates: [
    {
      applicantCertificateId: undefined,
      selectedCertificate: undefined,
      otherCertificate: undefined,
    },
  ],
};

const ProfileRegistrationFormDialog = (props: Props) => {
  const isDialogVisible = useSelector(
    (state: RootState) => state.applicantInfoDialog.isDisplayed,
  );

  const [stepType, setStepType] = useState<"Previous" | "Next">("Next");

  const dispatch = useDispatch();
  const [currentPage, setCurrentPage] = useState(1);

  const [isClosingDialogNoticeOpen, setIsClosingDialogNoticeOpen] =
    useState(false);

  const profileForm = useForm<ProfileRegistrationFormType>({
    resolver: zodResolver(ProfileFormRegistrationSchema),
    defaultValues: {
      personalInformation: {
        firstName: "",
        lastName: "",
        middleName: "",
        nickName: "",
        emailAddress: "",
        gender: "",
        birthdate: "undefined",
        maritalStatus: "",
        currentAddress: "",
        foreignCurrentAddress: undefined,
        phoneNumbers: [{ id: null, countryCode: "", phoneNumber: "" }],
      },
      preferences: {
        dreamCountries: [],
        preferredJobs: [],
        preferredIndustries: [],
        preferredEmpType: [],
        currentSalaryCurrency: undefined,
        currentSalaryRangeFrom: undefined,
        currentSalaryRangeTo: undefined,
        expectedSalaryCurrency: undefined,
        expectedSalaryRangeFrom: undefined,
        expectedSalaryRangeTo: undefined,
      },
      languages: {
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
      educationLicensesCerts: educFormDefaultValues,
      experiences: [],
      skills: {
        addedSkills: [],
        strongPoint: "",
      },
    },
  });

  // Form schema keys
  const stepSchemas = [
    "personalInformation",
    "preferences",
    "languages",
    "educationLicensesCerts",
    "experiences",
    "skills",
  ] as const;

  // Manual validation by schema name
  const validateCurrentStep = async (stepType?: "Previous" | "Next") => {
    const currentStepSchemaKey = stepSchemas[currentPage - 1];

    console.log("Current Step Schema to be trigger", currentStepSchemaKey);

    if (currentPage === 2 && stepType === "Previous") {
      profileForm.clearErrors("preferences");
      if (profileForm.getFieldState("preferences").isDirty) {
        setCurrentPage(currentPage - 1);
        return false;
      }
      return true;
    }

    // triger validation
    const isValid = await profileForm.trigger(currentStepSchemaKey);

    return isValid;
  };

  // Check whether there are changes in the current form step
  const isStepDirty = (stepFields: string[]) => {
    if (currentPage > 6) return false;
    return stepFields.some((field) => profileForm.getFieldState(field).isDirty);
  };

  const handleStepChange = async (stepType: "Previous" | "Next") => {
    setStepType(stepType);
    const isValid = await validateCurrentStep(stepType);
    if (isValid) {
      console.log("Current Form Values: ", profileForm.getValues());

      const currentStepFields = stepFieldsMap[currentPage];

      // Only save if current step has dirty or updated fields
      if (isStepDirty(currentStepFields)) {
        // if (true) {
        console.log("Step is dirty");
        switch (currentPage) {
          case 1:
            // Call the api and save

            toast.promise(
              savePersonalInfoMutation.mutateAsync(
                transformToCreateUpdatePersonalInformationRequest(
                  profileForm.getValues("personalInformation"),
                ),
              ),
              {
                loading: "Saving Personal Information...",
              },
            );
            profileForm.resetField("personalInformation", {
              defaultValue: profileForm.getValues("personalInformation"),
            });
            savePersonalInfoMutation.isPending && toast.loading("Saving...");
            break;

          case 2:
            // Call the api and save applicant preferences
            toast.promise(
              savePreferencesMutation.mutateAsync(
                mapWorkPreferences(profileForm.getValues("preferences")),
              ),
              {
                loading: "Saving Work Preferences...",
              },
            );
            profileForm.resetField("preferences", {
              defaultValue: profileForm.getValues("preferences"),
            });
            savePersonalInfoMutation.isPending && toast.loading("Saving...");
            break;

          case 3:
            // Call the api amd save languages
            toast.promise(
              saveLangugesMutation.mutateAsync(
                transformToCreateLanguagesRequest(
                  profileForm.getValues("languages"),
                ),
              ),
              {
                loading: "Saving Languages...",
              },
            );
            profileForm.resetField("languages", {
              defaultValue: profileForm.getValues("languages"),
            });
            savePersonalInfoMutation.isPending && toast.loading("Saving...");
            break;

          case 4:
            toast.promise(
              saveEducationMutation.mutateAsync(
                transformToCreateUpdateEducationRequest(
                  profileForm.getValues("educationLicensesCerts"),
                ),
              ),
              {
                loading: "Saving Education, Licenses, Certificates...",
              },
            );
            profileForm.resetField("educationLicensesCerts", {
              defaultValue: profileForm.getValues("educationLicensesCerts"),
            });
            savePersonalInfoMutation.isPending && toast.loading("Saving...");
            break;

          case 5:
            // Only Save Experiences when it has any content
            toast.promise(
              saveExperiencesMutation.mutateAsync(
                profileForm.getValues("experiences")!.map((ex) => ({
                  ...ex,
                  start: new Date(ex.start!),
                  end: ex.isStillInRole ? undefined : new Date(ex.end!),
                })),
              ),
              {
                loading: "Saving Work Experience...",
              },
            );
            profileForm.resetField("experiences", {
              defaultValue: profileForm.getValues("experiences"),
            });
            savePersonalInfoMutation.isPending && toast.loading("Saving...");
            break;

          case 6:
            toast.promise(
              saveSkillsMutation.mutateAsync(
                transformToCreateSkillRequest(profileForm.getValues("skills")),
              ),
              {
                loading: "Saving Skills...",
              },
            );

            profileForm.resetField("skills", {
              defaultValue: profileForm.getValues("skills"),
            });
            savePersonalInfoMutation.isPending && toast.loading("Saving...");
            break;
          default:
            break;
        }
      } else {
        // Proceed to step change if not dirty
        console.error(profileForm.formState.errors);
        if (stepType === "Next") setCurrentPage(currentPage + 1);
        else if (stepType === "Previous") setCurrentPage(currentPage - 1);
        else return;
      }
    }
    console.error(profileForm.formState.errors);
  };

  // const isDialogVisible = true;profileregistration

  const [applicantInfo, setApplicantInfo] =
    useState<ICreateApplicantInfoRequest | null>(null);

  // Retrieve Applicant Information
  const { data, isLoading, error } = useQuery({
    queryFn: getProfile,
    queryKey: ["applicantPersonalInfo"],
    enabled: useSelector(
      (state: RootState) => state.applicantInfoDialog.isDisplayed,
    ),
    refetchOnWindowFocus: false,
  });

  // Retreive Applicant Language
  const {
    data: applicantLanguage,
    isLoading: isLanguageLoading,
    error: isLanguageError,
  } = useQuery({
    queryFn: getApplicantLanguages,
    queryKey: ["applicantLanguage"],
    enabled: isDialogVisible,
    refetchOnWindowFocus: false,
  });

  // Populate the form with the retrieved applicant information and languages
  useEffect(() => {
    // Close modal if user has already a work preferences
    if (data && data.applicantWorkPreference != null) {
      dispatch(hideApplicantInfoDialog());
      // return;
    }
    if (data && applicantLanguage) {
      console.log("API call in Applicant Info Dialog is triggered", data);
      // call method to populate personal information form
      populatePersonalInformationForm(data);

      //call method to populate languages form
      populateLanguagesForm(applicantLanguage);

      // populate education form
      data.applicantEducations?.length && populateEducationForm(data);

      // populate experiences form
      data.applicantExperiences?.length && populateWorkExperienceForm(data);

      // populate skills form
      data.applicantSkills?.length && populateSkillsForm(data);

      // populateExperiencesForm()
      // setApplicantInfo({
      //   ...applicantInfo,
      //   applicantPersonalInfo: {
      //     ...data,
      //     updatedApplicantPhoneNumbers: data.applicantPhoneNumbers,
      //   },
      //   applicantLanguages: applicantLanguage,
      // });
    }

    setCurrentPage(1);
  }, [data, applicantLanguage, isDialogVisible]);

  // For populating personal information form
  const populatePersonalInformationForm = (
    data: ApplicantProfileResponseDto,
  ) => {
    profileForm.setValue("personalInformation", {
      firstName: data.firstName,
      lastName: data.lastName,
      middleName: data.middleName,
      nickName: data.nickname,
      foreignName: data.foreignName,
      emailAddress: data.email,
      phoneNumbers: data.applicantPhoneNumbers.map((phoneNum) => {
        return {
          id: phoneNum.id,
          countryCode: phoneNum.countryCode,
          phoneNumber: phoneNum.phoneNumber,
        };
      }),
      gender: data.gender == 1 ? "Male" : "Female",
      birthdate: data.birthdate ? data.birthdate.split("T")[0] : "",
      maritalStatus: data.maritalStatus == 1 ? "Single" : "Married",
      currentAddress: data.currentAddress,
      foreignCurrentAddress: data.foreignCurrentAddress ?? undefined,
      country: data.country,
      city: data.city,
      nationality: data.nationality,
    });
  };

  // For populating languages form
  const populateLanguagesForm = (
    applicantLanguage: ApplicantLanguageResponseDto[],
  ) => {
    // populate languages form
    const firstLang = applicantLanguage?.find((lang) => lang.order === 1);
    const firstLanguage = firstLang
      ? {
          id: firstLang.id,
          languageName: firstLang.languageName || "",
          order: firstLang.order,
          speakingRating: firstLang.speakingRating,
          listeningRating: firstLang.listeningRating,
          writingRating: firstLang.writingRating,
          mainLangCertificateId: firstLang.mainLangCertificateId,
          subLangCertificateId: firstLang.subLangCertificateId,
        }
      : profileForm.getValues("languages.firstLanguage");

    profileForm.setValue("languages.firstLanguage", firstLanguage);

    const addedLanguages = applicantLanguage
      ?.filter((applicantLang) => applicantLang.order != 1)
      .map((addedLang) => {
        return {
          id: addedLang.id,
          languageName: addedLang.languageName || "",
          order: addedLang.order,
          speakingRating: addedLang.speakingRating,
          listeningRating: addedLang.listeningRating,
          writingRating: addedLang.writingRating,
          mainLangCertificateId: addedLang.mainLangCertificateId,
          subLangCertificateId: addedLang.subLangCertificateId,
        };
      });

    profileForm.setValue("languages.addedLanguages", addedLanguages);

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

  // For populating education form
  const populateEducationForm = (data: ApplicantProfileResponseDto) => {
    interface EducationSchema {
      applicantEducId: number | undefined;
      level: string | undefined;
      course: string | undefined;
      specialization: string | undefined;
      universityName: string | undefined;
      status: string | undefined;
      dateFrom: string | undefined;
      dateUntil: string | undefined;
    }

    // Initialize list for phD, master, and bachelor
    const phD: EducationSchema[] = [];

    const masteral: EducationSchema[] = [];

    const bachelor: EducationSchema[] = [];

    const vocational: EducationSchema[] = [];

    const associates: EducationSchema[] = [];

    const seniorHigh: {
      applicantEducId: number | undefined;
      level: string | undefined;
      universityName: string | undefined;
      status: string | undefined;
      dateFrom: string | undefined;
      dateUntil: string | undefined;
    } = {
      applicantEducId: undefined,
      level: "Senior High",
      universityName: undefined,
      status: undefined,
      dateFrom: undefined,
      dateUntil: undefined,
    };

    const juniorHigh: {
      applicantEducId: number | undefined;
      level: string | undefined;
      universityName: string | undefined;
      yearLevel: string | undefined;
      status: string | undefined;
      dateFrom: string | undefined;
      dateUntil: string | undefined;
    } = {
      applicantEducId: undefined,
      level: "Junior High",
      universityName: undefined,
      status: undefined,
      yearLevel: undefined,
      dateFrom: undefined,
      dateUntil: undefined,
    };

    data.applicantEducations.forEach((existingEduc) => {
      if (existingEduc.level?.toLowerCase() == "phd") {
        phD.push({
          applicantEducId: existingEduc.id,
          level: existingEduc.level,
          course: existingEduc.course,
          specialization: existingEduc.major,
          universityName: existingEduc.university,
          status: existingEduc.status,
          dateFrom: existingEduc.dateFrom?.split("T")[0],
          dateUntil: existingEduc.dateUntil?.split("T")[0],
        });
      }
      if (existingEduc.level?.toLowerCase().trim() == "masteral") {
        masteral.push({
          applicantEducId: existingEduc.id,
          level: existingEduc.level,
          course: existingEduc.course,
          specialization: existingEduc.major,
          universityName: existingEduc.university,
          status: existingEduc.status,
          dateFrom: existingEduc.dateFrom?.split("T")[0],
          dateUntil: existingEduc.dateUntil?.split("T")[0],
        });
      }
      if (existingEduc.level?.toLowerCase().trim() == "bachelor") {
        bachelor.push({
          applicantEducId: existingEduc.id,
          level: existingEduc.level,
          course: existingEduc.course,
          specialization: existingEduc.major,
          universityName: existingEduc.university,
          status: existingEduc.status,
          dateFrom: existingEduc.dateFrom?.split("T")[0],
          dateUntil: existingEduc.dateUntil?.split("T")[0],
        });
      }
      if (existingEduc.level?.toLowerCase().trim() == "vocational") {
        vocational.push({
          applicantEducId: existingEduc.id,
          level: existingEduc.level,
          course: existingEduc.course,
          specialization: existingEduc.major,
          universityName: existingEduc.university,
          status: existingEduc.status,
          dateFrom: existingEduc.dateFrom?.split("T")[0],
          dateUntil: existingEduc.dateUntil?.split("T")[0],
        });
      }
      if (existingEduc.level?.toLowerCase().trim() == "associate") {
        associates.push({
          applicantEducId: existingEduc.id,
          level: existingEduc.level,
          course: existingEduc.course,
          specialization: existingEduc.major,
          universityName: existingEduc.university,
          status: existingEduc.status,
          dateFrom: existingEduc.dateFrom?.split("T")[0],
          dateUntil: existingEduc.dateUntil?.split("T")[0],
        });
      }

      if (existingEduc.level?.toLowerCase() == "senior high") {
        seniorHigh.applicantEducId = existingEduc.id;
        seniorHigh.level = existingEduc.level;
        seniorHigh.universityName = existingEduc.university;
        seniorHigh.status = existingEduc.status;
        seniorHigh.dateFrom = existingEduc.dateFrom?.split("T")[0];
        seniorHigh.dateUntil = existingEduc.dateUntil?.split("T")[0];
      }

      if (existingEduc.level?.toLowerCase() == "junior high") {
        juniorHigh.applicantEducId = existingEduc.id;
        juniorHigh.level = existingEduc.level;
        juniorHigh.universityName = existingEduc.university;
        juniorHigh.status = existingEduc.status;
        juniorHigh.yearLevel = existingEduc.highestYearLevel?.trim(); // to be changed
        juniorHigh.dateFrom = existingEduc.dateFrom?.split("T")[0];
        juniorHigh.dateUntil = existingEduc.dateUntil?.split("T")[0];
      }
    });

    // for licenses
    const existingAppplicantLicenses: {
      applicantLicenseId?: number | undefined;
      selectedLicense?: number | undefined;
      otherLicense?: string | undefined;
    }[] = [];

    data.applicantLicenses.forEach((existingLicense) => {
      existingAppplicantLicenses.push({
        applicantLicenseId:
          existingLicense.id === null ? undefined : existingLicense.id,
        selectedLicense:
          existingLicense.licenseId === null
            ? undefined
            : existingLicense.licenseId,
        otherLicense: existingLicense.otherLicense,
      });
    });

    // For ceritificates
    const existingApplicantCerts: {
      applicantCertificateId?: number | undefined;
      selectedCertificate?: number | undefined;
      otherCertificate?: string | undefined;
    }[] = [];

    data.applicantCertificates.forEach((existingCert) => {
      existingApplicantCerts.push({
        applicantCertificateId:
          existingCert.id === null ? undefined : existingCert.id,
        selectedCertificate:
          existingCert.certificateId === null
            ? undefined
            : existingCert.certificateId,
        otherCertificate: existingCert.otherCertificateName,
      });
    });

    const toEducationFormSchema: z.infer<typeof EducationAndLicenseSchema> = {
      highestEducId:
        data.applicantEducations.length >= 1
          ? data.applicantEducations[0].highestEducId
          : undefined,

      phd:
        phD.length > 0
          ? phD
          : profileForm.getValues("educationLicensesCerts.phd"),
      masters:
        masteral.length > 0
          ? masteral
          : profileForm.getValues("educationLicensesCerts.masters"),
      bachelor:
        bachelor.length > 0
          ? bachelor
          : profileForm.getValues("educationLicensesCerts.bachelor"),
      seniorHigh: seniorHigh,
      juniorHigh: juniorHigh,
      vocational:
        vocational.length > 0
          ? vocational
          : profileForm.getValues("educationLicensesCerts.vocational"),
      associate:
        associates.length > 0
          ? associates
          : profileForm.getValues("educationLicensesCerts.associate"),
      licenses:
        existingAppplicantLicenses.length > 0
          ? existingAppplicantLicenses
          : profileForm.getValues("educationLicensesCerts.licenses"),
      certificates:
        existingApplicantCerts.length > 0
          ? existingApplicantCerts
          : profileForm.getValues("educationLicensesCerts.certificates"),
    };

    console.log("Transformed into form schema: ", toEducationFormSchema);
    profileForm.setValue("educationLicensesCerts", toEducationFormSchema);
  };

  // For populating experiences form
  const populateWorkExperienceForm = (data: ApplicantProfileResponseDto) => {
    const experiencesInFormSchemaFormat = data.applicantExperiences.map(
      (exp) => {
        const updateApplicantExperience: UpdateApplicantExperience = {
          id: exp.id,
          companyName: exp.companyName,
          position: exp.position,
          industry: exp.industry,
          location: exp.location,
          description: exp.description,
          start: exp.start.toString().split("T")[0], // exclude time
          end: exp.end ? exp.end.toString().split("T")[0] : undefined, // exclude time
          isStillInRole: exp.isStillInRole,
        };
        return updateApplicantExperience;
      },
    );

    profileForm.setValue("experiences", experiencesInFormSchemaFormat);
  };

  // For populating skills form
  const populateSkillsForm = (data: ApplicantProfileResponseDto) => {
    // Holds Skill Main Category Id to track duplicates
    const foundMainCategoryIds: number[] = [];

    const groupedSkills: {
      mainCategoryId: number;
      other?: string;
      // subSkills: {
      //   subSkillCategoryId?: number;
      //   mainCategoryId?: number;
      //   name?: string;
      // }[];
    }[] = [];

    // If get from API as response
    if (data.applicantSkills !== undefined) {
      data.applicantSkills.forEach((skill) => {
        if (
          skill.mainSkillCategoryId != undefined &&
          !foundMainCategoryIds.includes(skill.mainSkillCategoryId)
        ) {
          // Create an object that matches the groupedSkills shape
          const skillToGroup: {
            mainCategoryId: number;
            other?: string;
            // subSkills: {
            //   subSkillCategoryId?: number;
            //   mainCategoryId?: number;
            //   name?: string;
            // }[];
          } = {
            mainCategoryId: skill.mainSkillCategoryId,
            other: skill.other,
            // subSkills: [
            //   {
            //     subSkillCategoryId: skill.subSkillId,
            //     mainCategoryId: skill.mainSkillCategoryId,
            //     name: skill.subSkillName,
            //   },
            // ], // insert the first record
          };

          // Push the skill to the grouped skill array
          groupedSkills.push(skillToGroup);

          // Push the main category id to the foundMainCategoryIds array
          foundMainCategoryIds.push(skill.mainSkillCategoryId);
        }
        // else {
        //   // loop through each skill within the grouped skills
        //   groupedSkills.forEach((groupedSkill) => {
        //     if (groupedSkill.mainCategoryId == skill.mainSkillCategoryId) {
        //       groupedSkill.subSkills.push({
        //         subSkillCategoryId: skill.subSkillId,
        //         mainCategoryId: skill.mainSkillCategoryId,
        //         name: skill.subSkillName,
        //       });
        //     }
        //   });
        // }
      });

      console.log("After Group: ", groupedSkills);
      profileForm.setValue("skills", {
        addedSkills: groupedSkills,
        strongPoint: data.myStrongPoint!,
      });
      // return groupedSkills;
    }
  };

  const handleCloseDialog = () => {
    if (isDialogVisible) {
      // Confirm to save changes
      setIsClosingDialogNoticeOpen(true);
    }
  };

  const queryClient = useQueryClient();

  // Create profile
  const createProfileMutation = useMutation({
    mutationFn: createApplicantProfile,
    onSuccess: async (response) => {
      dispatch(hideApplicantInfoDialog()); // hide current form dialog
      dispatch(showCompleteRegistrationModal()); // hide current form dialog
      // queryClient.clear();
      // Show notification modal upon successful fill up
      // dispatch(
      //   showNotificationModal({
      //     title: "Congratulations for creating your resume!",
      //     message:
      //       "You're one step closer to your next bilingual career. Start your search today!",
      //   }),
      // );

      await queryClient.invalidateQueries({ queryKey: ["applicantProfile"] });
      await queryClient.refetchQueries({ queryKey: ["applicantProfile"] });
    },
    onError: (error: AxiosError<{ message: string }>) => {
      console.error(error.response?.data.message);
      toast.error(error.response?.data.message);
      // toast.error(
      //   "An error occured while processing profile registration. Please try again later."
      // );
    },
  });

  const onSaveApplicantInformation = (e?: React.FormEvent) => {
    if (e) {
      e.preventDefault();
    }

    console.log("Profile Form Ready for submission...");
    profileForm.handleSubmit(
      (data) => {
        console.log(data);
        return;
        handleSubmit(data);
      },
      (error) => {
        console.error(error);
      },
    )();

    // if (applicantInfo != null) {
    //   mutation.mutate(applicantInfo);
    // }
  };

  // // Upload files
  // const uploadFileMutation = useMutation({
  //   mutationFn: uploadFile,
  //   onSuccess: (data) => {
  //     if (applicantInfo != null) {
  //       mutation.mutate(applicantInfo);
  //     }
  //   },
  // });

  // const handleFileUpload = (uploadedFiles: FormData) => {
  //   uploadFileMutation.mutate(uploadedFiles);
  // };

  const steps = [
    { name: "Personal Info", schema: "personalInformation" },
    { name: "Preferences", schema: "preferences" },
    { name: "Languages", schema: "languages" },
    { name: "Education", schema: "educationLicensesCerts" },
    { name: "Experiences", schema: "experiences" },
    { name: "Skills", schema: "skills" },
    { name: "Upload" },
    { name: "Preview" },
  ];

  const handleSubmit = (data: ProfileRegistrationFormType) => {
    // setIsCompleteDialogOpen(false);
    // return;
    console.log("Proceed to map form data into ICreateProfile Interface...");

    // Map form data into ICreateApplicantInfoRequest
    const applicantProfileToCreate: ICreateApplicantInfoRequest = {
      applicantPersonalInfo: {
        email: data.personalInformation.emailAddress,
        firstName: data.personalInformation.firstName,
        lastName: data.personalInformation.lastName,
        middleName: data.personalInformation.middleName,
        nickname: data.personalInformation.nickName,
        foreignName: data.personalInformation.foreignName,
        gender: data.personalInformation.gender,
        birthDate: data.personalInformation.birthdate,
        maritalStatus: data.personalInformation.maritalStatus,
        nationality: data.personalInformation.nationality,
        country: data.personalInformation.country,
        city: data.personalInformation.city,
        currentAddress: data.personalInformation.currentAddress,
        foreignCurrentAddress: data.personalInformation.foreignCurrentAddress,
        updatedApplicantPhoneNumbers: data.personalInformation.phoneNumbers,
      },
      applicantLanguages: transformToCreateLanguagesRequest(data.languages),
      applicantEducationsWithLicensesAndCerts:
        transformToCreateUpdateEducationRequest(data.educationLicensesCerts),
      applicantExperiences: transformToCreateExperienceRequest(
        data.experiences,
      )!,
      applicantSkills: data.skills.addedSkills.length
        ? transformToCreateSkillRequest(data.skills)
        : data.skills,
      applicantWorkPreferences: profileForm.getFieldState("preferences").isDirty
        ? mapWorkPreferences(data.preferences)
        : undefined,
    };

    console.log(applicantProfileToCreate);
    // call the mutation function
    toast.promise(createProfileMutation.mutateAsync(applicantProfileToCreate), {
      loading: "Saving profile...",
    });
    console.log(data);
  };

  const handleFillUpLater = () => {
    dispatch(hideApplicantInfoDialog());
  };

  const handleOnConfirmCloseDialog = async () => {
    if (profileForm.formState.isDirty) {
      const isValid = await validateCurrentStep();
      if (isValid) {
        console.log("Current Form Values: ", profileForm.getValues());
        handleSubmit(profileForm.getValues());
      } else {
        toast.error("Some  fields are missing or invalid");
        setIsClosingDialogNoticeOpen(false);
      }

      // } else {
      //   toast.error("Some fields are invalid or required");
      // }
    } else {
      setIsClosingDialogNoticeOpen(false);
      dispatch(hideApplicantInfoDialog());
    }
  };

  //  Mapping for Personal Information
  const transformToCreateUpdatePersonalInformationRequest = (
    data: z.infer<typeof personalInfoFormSchema>,
  ) => {
    // Map form data into ICreateApplicantInfoRequest
    const updatedApplicantPersonalInfo: UpdateApplicantPersonalInfoRequest = {
      firstName: data.firstName,
      lastName: data.lastName,
      middleName: data.middleName,
      nickname: data.nickName,
      foreignName: data.foreignName,
      gender: data.gender,
      birthDate: data.birthdate,
      maritalStatus: data.maritalStatus,
      nationality: data.nationality,
      country: data.country,
      city: data.city,
      currentAddress: data.currentAddress,
      foreignCurrentAddress: data.foreignCurrentAddress,
      updatedApplicantPhoneNumbers: data.phoneNumbers,
      firstSecurityQuestionId: data.firstSecurityQuestionId,
      firstSecurityQuestionAnswer: data.firstSecurityQuestionAnswer,
      secondSecurityQuestionId: data.secondSecurityQuestionId,
      secondSecurityQuestionAnswer: data.secondSecurityQuestionAnswer,
    };
    return updatedApplicantPersonalInfo;
  };

  // Mapping for Languages
  const transformToCreateLanguagesRequest = (
    data: z.infer<typeof languageFormSchema>,
  ) => {
    const updatedApplicantLanguages: UpdateApplicantLanguageRequest[] = [
      data.firstLanguage,
    ];

    // For added languages
    if (data.addedLanguages.length) {
      data.addedLanguages.forEach((addedLanguage) => {
        if (
          addedLanguage.languageName != undefined &&
          addedLanguage.order != undefined &&
          addedLanguage.speakingRating != undefined &&
          addedLanguage.listeningRating != undefined &&
          addedLanguage.writingRating != undefined
        ) {
          const languageToAdd: UpdateApplicantLanguageRequest = {
            id: addedLanguage.id,
            order: addedLanguage.order,
            languageName: addedLanguage.languageName,
            speakingRating: addedLanguage.speakingRating,
            writingRating: addedLanguage.writingRating,
            listeningRating: addedLanguage.listeningRating,
            mainLangCertificateId: addedLanguage.mainLangCertificateId,
            subLangCertificateId: addedLanguage.subLangCertificateId,
          };
          updatedApplicantLanguages.push(languageToAdd);
        }
      });
    }

    // If English isn't included in the first language or in the added languages
    if (
      data.firstLanguage.languageName !== "English" &&
      data.addedLanguages.find(
        (addedLang) => addedLang.languageName === "English",
      ) == undefined
    ) {
      updatedApplicantLanguages.push({
        ...data.englishLanguage,
        order: updatedApplicantLanguages.length + 1,
      });
    }

    return updatedApplicantLanguages;
  };

  // Mapped to 'UpdateApplicantEducationWithLicenseRequest
  const transformToCreateUpdateEducationRequest = (
    data: z.infer<typeof EducationAndLicenseSchema>,
  ) => {
    const educationProfile: CreateUpdateApplicantEducationRequest[] = [];

    // Check if Phd degree is provided
    if (
      data.phd &&
      data.phd.length > 0 &&
      data.phd[0] &&
      data.phd[0].course != undefined &&
      data.phd[0].course.length
    ) {
      data.phd.forEach((phD) => {
        // Transform the form data for Phd into the desired shape
        const educ = phD!;
        const updatedPhD: CreateUpdateApplicantEducationRequest = {
          id: educ.applicantEducId,
          highestEducId: data.highestEducId!,
          level: educ.level, // phD
          course: educ.course,
          major: educ.specialization,
          university: educ.universityName,
          status: educ.status,
          dateFrom: new Date(educ.dateFrom + " UTC"),
          dateUntil: new Date(educ.dateUntil + " UTC"),
        };

        educationProfile.push(updatedPhD);
      });
    }

    // Check if Master degree is provided
    if (
      data.masters &&
      data.masters.length > 0 &&
      data.masters[0] &&
      data.masters[0].course != undefined &&
      data.masters[0].course.length
    ) {
      data.masters.forEach((masteral) => {
        const educ = masteral!;
        const updatedMasteral: CreateUpdateApplicantEducationRequest = {
          id: educ.applicantEducId,
          highestEducId: data.highestEducId!,
          level: educ.level, // Masteral
          course: educ.course,
          major: educ.specialization,
          university: educ.universityName,
          status: educ.status,
          dateFrom: new Date(educ.dateFrom + " UTC"),
          dateUntil: new Date(educ.dateUntil + " UTC"),
        };

        educationProfile.push(updatedMasteral);
      });
    }

    // Check if Bachelor degree is provided
    if (
      data.bachelor &&
      data.bachelor.length > 0 &&
      data.bachelor[0] &&
      data.bachelor[0].course != undefined &&
      data.bachelor[0].course.length
    ) {
      data.bachelor.forEach((bachelor) => {
        const educ = bachelor!;
        const updatedBachelor: CreateUpdateApplicantEducationRequest = {
          id: educ.applicantEducId,
          highestEducId: data.highestEducId!,
          level: educ.level, // Bachelor
          course: educ.course,
          major: educ.specialization,
          university: educ.universityName,
          status: educ.status,
          dateFrom: new Date(educ.dateFrom + " UTC"),
          dateUntil: new Date(educ.dateUntil + " UTC"),
        };

        educationProfile.push(updatedBachelor);
      });
    }

    // Check if Vocational degree is provided
    if (
      data.vocational &&
      data.vocational.length > 0 &&
      data.vocational[0] &&
      data.vocational[0].course != undefined &&
      data.vocational[0].course.length
    ) {
      data.vocational.forEach((vocational) => {
        const educ = vocational!;
        const updatedVocational: CreateUpdateApplicantEducationRequest = {
          id: educ.applicantEducId,
          highestEducId: data.highestEducId!,
          level: educ.level, // Vocational
          course: educ.course,
          major: educ.specialization,
          university: educ.universityName,
          status: educ.status,
          dateFrom: new Date(educ.dateFrom + " UTC"),
          dateUntil: new Date(educ.dateUntil + " UTC"),
        };

        educationProfile.push(updatedVocational);
      });
    }

    // Check if Associate degree is provided
    if (
      data.associate &&
      data.associate.length > 0 &&
      data.associate[0] &&
      data.associate[0].course != undefined &&
      data.associate[0].course.length
    ) {
      data.associate.forEach((associate) => {
        const educ = associate!;
        const updatedAssociate: CreateUpdateApplicantEducationRequest = {
          id: educ.applicantEducId,
          highestEducId: data.highestEducId!,
          level: educ.level, // Vocational
          course: educ.course,
          major: educ.specialization,
          university: educ.universityName,
          status: educ.status,
          dateFrom: new Date(educ.dateFrom + " UTC"),
          dateUntil: new Date(educ.dateUntil + " UTC"),
        };

        educationProfile.push(updatedAssociate);
      });
    }

    // Check if Senior highschool field is provided
    if (data.seniorHigh?.universityName != undefined) {
      const updatedSeniorHighEduc: CreateUpdateApplicantEducationRequest = {
        id: data.seniorHigh.applicantEducId,
        highestEducId: data.highestEducId!,
        level: data.seniorHigh.level, // Senior High
        university: data.seniorHigh.universityName,
        status: data.seniorHigh.status,
        dateFrom: new Date(data.seniorHigh.dateFrom + " UTC"),
        dateUntil: new Date(data.seniorHigh.dateUntil + " UTC"),
      };

      educationProfile.push(updatedSeniorHighEduc);
    }

    // Check if junior highschool field is provided
    if (data.juniorHigh?.universityName != undefined) {
      const updatedJuniorHighEduc: CreateUpdateApplicantEducationRequest = {
        id: data.juniorHigh.applicantEducId,
        highestEducId: data.highestEducId!,
        level: data.juniorHigh.level, // Junior High
        university: data.juniorHigh.universityName,
        status: data.juniorHigh.status,
        highestYearLevel: data.juniorHigh.yearLevel,
        dateFrom: new Date(data.juniorHigh.dateFrom + " UTC"),
        dateUntil: new Date(data.juniorHigh.dateUntil + " UTC"),
      };

      educationProfile.push(updatedJuniorHighEduc);
    }

    // Holds applicant licenses to be updated
    const licensesProfile: CreateUpdateApplicantLicenseRequest[] = [];

    // Check if licenses is also provided
    if (
      data.licenses.length > 0 &&
      (data.licenses[0].selectedLicense != undefined ||
        data.licenses[0].otherLicense != undefined)
    ) {
      data.licenses.forEach((license) => {
        // if the "Other" license field is provided, this will be saved
        if (license.otherLicense != undefined) {
          licensesProfile.push({
            id: license.applicantLicenseId,
            otherLicense: license.otherLicense,
            licenseId: license.selectedLicense, // the selected license ID
          });
        } else {
          // Push the one with selected license
          licensesProfile.push({
            id: license.applicantLicenseId,
            licenseId: license.selectedLicense, // the selected license ID
          });
        }
      });
    }

    // Holds applicant certificates to be updated
    const certificatesProfile: CreateUpdateApplicantCertificateRequest[] = [];
    // Check if certificates are also provided
    if (
      data.certificates.length > 0 &&
      (data.certificates[0].selectedCertificate != undefined ||
        data.certificates[0].otherCertificate != undefined)
    ) {
      data.certificates.forEach((certificate) => {
        // if the "Other" certificate field is provided, this will be saved
        if (certificate.otherCertificate != undefined) {
          certificatesProfile.push({
            id: certificate.applicantCertificateId,
            otherCertificate: certificate.otherCertificate,
            certificateId: certificate.selectedCertificate, // the selected certificate ID
          });
        } else {
          // Push the one with selected certificate
          certificatesProfile.push({
            id: certificate.applicantCertificateId,
            certificateId: certificate.selectedCertificate, // the selected certificate ID
          });
        }
      });
    }

    // Once all transformations are done, transform them into UpdateApplicantEducationwithLicense Request

    const updatedApplicantEducationWithLicenseRequest: UpdateApplicantEducationWithLicenseRequest =
      {
        updatedApplicantEducations: educationProfile,
        updatedLicenses: licensesProfile,
        updatedCertificates: certificatesProfile,
      };
    return updatedApplicantEducationWithLicenseRequest;
  };

  // Mapped to CreateApplicantExperience
  const transformToCreateExperienceRequest = (
    data: z.infer<typeof WorkExperienceFormSchema>,
  ) => {
    if (!data || data.length === 0) return data;

    return data.map((exp) => ({
      ...exp,
      start: new Date(exp.start!),
      end: exp.end ? new Date(exp.end!) : undefined,
    }));
  };

  // Map Skills
  const transformToCreateSkillRequest = (
    data: z.infer<typeof skillFormSchema>,
  ) => {
    // List of Skills Added
    const skillsRequest: {
      AddedSkills: CreateUpdateApplicantSkillsRequest[];
      StrongPoint: string;
    } = { AddedSkills: [], StrongPoint: "" };
    if (data.addedSkills.length) {
      data.addedSkills.forEach((skill) => {
        skillsRequest.AddedSkills.push(skill);
      });
    }
    skillsRequest.StrongPoint = data.strongPoint;

    return skillsRequest;
  };

  // Map Work Preferences
  const mapWorkPreferences = (
    data: z.infer<typeof workPreferenceFormSchema>,
  ) => {
    const applicantWorkPreference: ICreateApplicantWorkPreferenceRequest = {
      updatedApplicantPrefLocations: data.dreamCountries.map((dreamCountry) => {
        return { id: dreamCountry.id, locationName: dreamCountry.name };
      }),
      updatedApplicantPrefJobs: data.preferredJobs.map((preferredJob) => {
        return { id: preferredJob.id, jobName: preferredJob.jobName };
      }),
      updatedApplicantPrefIndustries: data.preferredIndustries.map(
        (prefIndustry) => {
          return {
            id: prefIndustry.id,
            industryName: prefIndustry.industryName,
          };
        },
      ),
      updatedApplicantPrefEmpTypes: data.preferredEmpType.map(
        (preferredEmpType) => {
          return {
            id: preferredEmpType.id,
            employmentTypeId: preferredEmpType.employmentTypeId,
            employmentTypeName: preferredEmpType.employmentTypeName,
          };
        },
      ),
      currentSalaryCurrency: data.currentSalaryCurrency,
      currentSalaryRangeFrom: data.currentSalaryRangeFrom,
      currentSalaryRangeTo: data.currentSalaryRangeTo,
      currentSalaryType: data.currentSalaryType,
      expectedSalaryCurrency: data.expectedSalaryCurrency,
      expectedSalaryRangeFrom: data.expectedSalaryRangeFrom,
      expectedSalaryRangeTo: data.expectedSalaryRangeTo,
      expectedSalaryType: data.expectedSalaryType,
      availabilityToStart: data.availabilityToStart,
    };

    return applicantWorkPreference;
  };

  // Save Personal Information Mutation (Step 1)
  const savePersonalInfoMutation = useMutation({
    mutationFn: updateApplicantPersonalInfo,
    onSuccess: async () => {
      // Proceed to next step
      if (stepType === "Next") {
        setCurrentPage(currentPage + 1);
      } else {
        setCurrentPage(currentPage - 1);
      }
      await queryClient.invalidateQueries({
        queryKey: ["applicantProfile"],
      });
      toast.success("Personal Information data was saved.");
    },
    onError: () => {
      toast.warning(
        "we couldn't save your information. Please fill the required fields.",
      );
    },
  });

  // Save Preferences Mutation (Step 2)
  const savePreferencesMutation = useMutation({
    mutationFn: updateApplicantWorkPreferences,
    onSuccess: async () => {
      // Proceed to next step
      if (stepType === "Next") {
        setCurrentPage(currentPage + 1);
      } else {
        setCurrentPage(currentPage - 1);
      }
      await queryClient.invalidateQueries({
        queryKey: ["applicantProfile"],
      });
      toast.success("Preferences details were saved.");
    },
    onError: () => {
      toast.warning(
        "we couldn't save your information. Please fill the required fields.",
      );
    },
  });

  // Save Languages mutation (step 3)
  const saveLangugesMutation = useMutation({
    mutationFn: updateApplicantLanguages,
    onSuccess: async () => {
      // Proceed to next step
      if (stepType === "Next") {
        setCurrentPage(currentPage + 1);
      } else {
        setCurrentPage(currentPage - 1);
      }
      await queryClient.invalidateQueries({
        queryKey: ["applicantProfile"],
      });
      toast.success("Languages details were saved.");
    },
  });

  // Save Education Mutation (Step 4)
  const saveEducationMutation = useMutation({
    mutationFn: updateApplicantEducationWithLicenseAndCert,
    onSuccess: async () => {
      if (stepType === "Next") {
        setCurrentPage(currentPage + 1);
      } else {
        setCurrentPage(currentPage - 1);
      }
      await queryClient.invalidateQueries({
        queryKey: ["applicantEducations"],
      });
      toast.success("Education details were saved.");
    },
  });

  // Save Experiences Mutation (Step 5)
  const saveExperiencesMutation = useMutation({
    mutationFn: updateApplicantExperiences,
    onSuccess: async () => {
      if (stepType === "Next") {
        setCurrentPage(currentPage + 1);
      } else {
        setCurrentPage(currentPage - 1);
      }
      await queryClient.invalidateQueries({
        queryKey: ["applicantProfile"],
      });
      toast.success("Experiences details were saved.");
    },
    onError: () => {
      toast.warning(
        "we couldn't save your information. Please fill the required fields.",
      );
    },
  });

  // Save Skills mutation (step 6)
  const saveSkillsMutation = useMutation({
    mutationFn: updateApplicantSkills,
    onSuccess: async () => {
      if (stepType === "Next") {
        setCurrentPage(currentPage + 1);
      } else {
        setCurrentPage(currentPage - 1);
      }
      await queryClient.invalidateQueries({
        queryKey: ["applicantProfile"],
      });
      toast.success("Skills details were saved.");
    },
  });

  if (!isLoading && isDialogVisible) {
    // if (true && true) {
    return (
      <>
        <Dialog open={isDialogVisible} onOpenChange={handleCloseDialog}>
          <DialogContent
            className="max-w-4xl  pr-0"
            onInteractOutside={(e) => e.preventDefault()}
          >
            <DialogHeader>
              <DialogTitle className="text-lg font-bold flex items-center gap-3">
                <PocketIcon />
                Bilingual Jobs{" "}
              </DialogTitle>
            </DialogHeader>

            {/* Progress Status */}
            <section className="pr-6">
              {/* <progress value={currentPage / 7} /> */}
              <ProgressBar
                profileForm={profileForm}
                currentStep={currentPage}
                steps={steps}
              />
            </section>

            <FormProvider {...profileForm}>
              <form
                onSubmit={profileForm.handleSubmit(
                  (data) => {
                    handleSubmit(data);
                  },
                  (e) => {
                    console.log(e);
                  },
                )}
              >
                <div className="pr-6">
                  {currentPage === 1 ? (
                    <PersonalInformationFormDialog
                      profileForm={profileForm}
                      control={profileForm.control}
                      onNextPage={() => handleStepChange("Next")}
                      actionType={"afterRegistration"}
                      currentFormValues={
                        applicantInfo
                          ? applicantInfo.applicantPersonalInfo
                          : undefined
                      }
                      onFillUpLater={handleFillUpLater}
                      onSaveProfile={function (): void {
                        throw new Error("Function not implemented.");
                      }}
                      onCancelProfileUpdate={function (): void {
                        throw new Error("Function not implemented.");
                      }}
                    />
                  ) : null}

                  {currentPage === 2 ? (
                    <WorkPreferenceForm
                      profileForm={profileForm}
                      control={profileForm.control}
                      onNextPage={() => handleStepChange("Next")}
                      onPrevPage={() => {
                        handleStepChange("Previous");
                      }}
                      actionType={"afterRegistration"}
                      currentFormValues={
                        applicantInfo
                          ? applicantInfo.applicantWorkPreferences
                          : undefined
                      }
                      onSaveProfile={function (): void {
                        throw new Error("Function not implemented.");
                      }}
                      onCancelProfileUpdate={function (): void {
                        throw new Error("Function not implemented.");
                      }}
                    />
                  ) : null}

                  {currentPage === 3 ? (
                    <LanguageFormDialog
                      profileForm={profileForm}
                      control={profileForm.control}
                      onNextPage={() => handleStepChange("Next")}
                      onPrevPage={() => {
                        handleStepChange("Previous");
                      }}
                      actionType={"afterRegistration"}
                      currentFormValues={
                        applicantInfo
                          ? applicantInfo?.applicantLanguages
                          : undefined
                      }
                      onSaveProfile={function (): void {
                        throw new Error("Function not implemented.");
                      }}
                      onCancelProfileUpdate={function (): void {
                        throw new Error("Function not implemented.");
                      }}
                    />
                  ) : null}

                  {currentPage === 4 ? (
                    <EducationFormDialog
                      educFormDefaultValues={educFormDefaultValues}
                      profileForm={profileForm}
                      control={profileForm.control}
                      onNextPage={() => handleStepChange("Next")}
                      onPrevPage={() => {
                        handleStepChange("Previous");
                      }}
                      actionType={"afterRegistration"}
                      currentFormValues={
                        applicantInfo
                          ? applicantInfo.applicantEducationsWithLicensesAndCerts
                          : undefined
                      }
                      onSaveProfile={function (): void {
                        throw new Error("Function not implemented.");
                      }}
                      onCancelProfileUpdate={function (): void {
                        throw new Error("Function not implemented.");
                      }}
                    />
                  ) : null}

                  {currentPage === 5 ? (
                    <WorkExpFormDialog
                      profileForm={profileForm}
                      control={profileForm.control}
                      onNextPage={() => handleStepChange("Next")}
                      onPrevPage={() => {
                        handleStepChange("Previous");
                      }}
                      actionType={"afterRegistration"}
                      currentFormValues={
                        applicantInfo
                          ? applicantInfo.applicantExperiences
                          : undefined
                      }
                      onCancelProfileUpdate={function (): void {
                        throw new Error("Function not implemented.");
                      }}
                    />
                  ) : null}

                  {currentPage === 6 ? (
                    <AddSkillFormDialog
                      profileForm={profileForm}
                      control={profileForm.control}
                      onNextPage={() => handleStepChange("Next")}
                      onPrevPage={() => {
                        handleStepChange("Previous");
                      }}
                      actionType={"afterRegistration"}
                      currentFormValues={
                        applicantInfo
                          ? applicantInfo.applicantSkills
                          : undefined
                      }
                      onSaveProfile={function (): void {
                        throw new Error("Function not implemented.");
                      }}
                      onCancelProfileUpdate={function (): void {
                        throw new Error("Function not implemented.");
                      }}
                    />
                  ) : null}

                  {currentPage === 7 ? (
                    <UploadFilesFormDialog
                      onNextPage={() => handleStepChange("Next")}
                      onPrevPage={() => {
                        handleStepChange("Previous");
                      }}
                      actionType={"afterRegistration"}
                      // onSaveProfile={onSaveApplicantInformation}
                      onCancelProfileUpdate={function (): void {
                        throw new Error("Function not implemented.");
                      }}
                      // onUploadFile={handleFileUpload}
                    />
                  ) : null}
                  {currentPage === 8 ? (
                    <PreviewProfileDialogApplicant
                      // onComplete={onSaveApplicantInformation}
                      onPrevPage={() => {
                        handleStepChange("Previous");
                      }}
                    />
                  ) : null}
                </div>
              </form>
            </FormProvider>

            {/* <DialogFooter className='w-full flex justify-between'>
                  
              </DialogFooter> */}

            <ClosingNoticeDialog
              isOpen={isClosingDialogNoticeOpen}
              onOpenChange={setIsClosingDialogNoticeOpen}
              onConfirmAction={handleOnConfirmCloseDialog}
              isFormDirty={profileForm.formState.isDirty}
            />
          </DialogContent>
        </Dialog>
      </>
    );
  }
};

export default ProfileRegistrationFormDialog;
