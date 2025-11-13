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
import { Separator } from "@/components/ui/separator";
import { Card, CardContent } from "@/components/ui/card";
import { useEffect, useState } from "react";
import { PlusCircleIcon, X } from "lucide-react";
import ComboBoxLicense from "../ComboBox/ComboBoxLicense";
import ComboBoxCertificate from "../ComboBox/ComboBoxCertificate";
import { getApplicantEducationWithLicenseAndCerts } from "@/services/applicant/applicantProfileService";
import { useQuery } from "@tanstack/react-query";
import {
  Control,
  Controller,
  useFieldArray,
  UseFormReturn,
} from "react-hook-form";
import { applicantApi } from "@/services/axiosInstance";
import {
  ApplicantEducationWithLicenseAndCertificate,
  UpdateApplicantEducationWithLicenseRequest,
} from "@/models/applicantModels/applicantProfile";
import { Spinner } from "@/components/ui/spinner";
import { ProfileRegistrationFormType } from "./ProfileRegistrationFormDialog";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import MonthPickerPopover from "@/components/ui/month-picker-popover";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { z } from "zod";
import { EducationAndLicenseSchema } from "./ProfileFormSchema/ProfileFormSchema";

type Props = {
  profileForm: UseFormReturn<ProfileRegistrationFormType>; // Pass the central form
  control: Control<ProfileRegistrationFormType>; // Pass the form control
  onNextPage: () => void; // This prop is used during registration for clicking "Next" btn
  onPrevPage: () => void; // This prop is used during registration for clicking "Prev" btn
  actionType: "afterRegistration" | "update"; // whether this modal is used after registration or for updating profile
  currentFormValues: UpdateApplicantEducationWithLicenseRequest | undefined;
  onSaveProfile: () => void; // This prop is used when updating profile

  educFormDefaultValues: z.infer<typeof EducationAndLicenseSchema>;
  onCancelProfileUpdate: () => void; // This prop is used when canceling profile update
};

const EducationFormDialog = ({
  profileForm,
  control,
  educFormDefaultValues,
  onNextPage,
  onPrevPage,
  actionType,
  onCancelProfileUpdate,
}: Props) => {
  const [educationLevel, setEducationLevel] = useState<number | undefined>();
  const [showEducationLevels, setShowEducationLevels] = useState<{
    showPhd: boolean;
    showMasters: boolean;
    showBachelors: boolean;
    showVocational: boolean;
    showAssociate: boolean;
    showSeniorHigh: boolean;
    showJuniorHigh: boolean;
  }>({
    showPhd: false,
    showMasters: false,
    showBachelors: false,
    showVocational: false,
    showAssociate: false,
    showSeniorHigh: false,
    showJuniorHigh: false,
  });
  const {
    fields: phdDegreeFields,
    append: addPhdDegree,
    remove: removePhdDegree,
  } = useFieldArray({ control, name: "educationLicensesCerts.phd" });

  const {
    fields: masterDegreeFields,
    append: addMasterDegree,
    remove: removeMasterDegree,
  } = useFieldArray({ control, name: "educationLicensesCerts.masters" });

  const {
    fields: bachelorDegreeFields,
    append: addBachelorDegree,
    remove: removeBachelorDegree,
  } = useFieldArray({ control, name: "educationLicensesCerts.bachelor" });

  const {
    fields: vocationalDegreeFields,
    append: addVocationalDegree,
    remove: removeVocationalDegree,
  } = useFieldArray({ control, name: "educationLicensesCerts.vocational" });

  const {
    fields: associateDegreeFields,
    append: addAssociateDegree,
    remove: removeAssociateDegree,
  } = useFieldArray({ control, name: "educationLicensesCerts.associate" });

  const {
    fields: licenseFields,
    append: addLicense,
    remove: removeLicense,
  } = useFieldArray({ control, name: "educationLicensesCerts.licenses" });

  const {
    fields: certificateFields,
    append: addCertificate,
    remove: removeCertificate,
  } = useFieldArray({ control, name: "educationLicensesCerts.certificates" });

  //Fetch educ attainment options
  const { data: educAttainmentOptions } = useQuery({
    queryFn: async () => {
      const response = await applicantApi.get<{ id: number; name: string }[]>(
        "/api/masters/education-attainments",
      );

      return response.data;
    },
    queryKey: ["educationAttainmentOptions"],
    refetchOnWindowFocus: false,
  });

  // Fetch existing applicant education information
  const {
    data: applicantEducationsWithLicenseAndCerts,
    isLoading: isExistingDataLoading,
    error,
  } = useQuery({
    queryFn: getApplicantEducationWithLicenseAndCerts,
    queryKey: ["applicantEducations"],
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 20,
  });

  useEffect(() => {
    if (applicantEducationsWithLicenseAndCerts) {
      // We will populate the form fields here
      console.log(
        "Current Profile Education with License and Certs: ",
        applicantEducationsWithLicenseAndCerts,
      );

      profileForm.setValue(
        "educationLicensesCerts",
        transformIntoFormSchema(applicantEducationsWithLicenseAndCerts),
      );
    }
  }, [applicantEducationsWithLicenseAndCerts]);
  const [isRefetching, setIsRefetching] = useState(false);

  const transformIntoFormSchema = (
    existingEducationWithLicenseAndCerts:
      | ApplicantEducationWithLicenseAndCertificate
      | undefined,
  ) => {
    // Initialize list for phD, master, and bachelor
    const phD = !existingEducationWithLicenseAndCerts?.applicantEducations.some(
      (ed) => ed.level === "PhD",
    )
      ? educFormDefaultValues.phd
      : [];
    const masteral =
      !existingEducationWithLicenseAndCerts?.applicantEducations.some(
        (ed) => ed.level === "Masteral",
      )
        ? educFormDefaultValues.masters
        : [];

    const bachelor =
      !existingEducationWithLicenseAndCerts?.applicantEducations.some(
        (ed) => ed.level === "Bachelor",
      )
        ? educFormDefaultValues.bachelor
        : [];

    const vocational =
      !existingEducationWithLicenseAndCerts?.applicantEducations.some(
        (ed) => ed.level === "vocational",
      )
        ? educFormDefaultValues.vocational
        : [];

    const associates =
      !existingEducationWithLicenseAndCerts?.applicantEducations.some(
        (ed) => ed.level === "associate",
      )
        ? educFormDefaultValues.associate
        : [];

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

    if (existingEducationWithLicenseAndCerts !== undefined) {
      existingEducationWithLicenseAndCerts.applicantEducations.forEach(
        (existingEduc) => {
          if (existingEduc.level?.toLowerCase() == "phd") {
            setShowEducationLevels((prev) => ({ ...prev, showPhd: true }));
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
            setShowEducationLevels((prev) => ({ ...prev, showMasters: true }));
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
            setShowEducationLevels((prev) => ({
              ...prev,
              showBachelors: true,
            }));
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
            setShowEducationLevels((prev) => ({
              ...prev,
              showVocational: true,
            }));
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
            setShowEducationLevels((prev) => ({
              ...prev,
              showAssociate: true,
            }));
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
            setShowEducationLevels((prev) => ({
              ...prev,
              showSeniorHigh: true,
            }));
            seniorHigh.applicantEducId = existingEduc.id;
            seniorHigh.level = existingEduc.level;
            seniorHigh.universityName = existingEduc.university;
            seniorHigh.status = existingEduc.status;
            seniorHigh.dateFrom = existingEduc.dateFrom?.split("T")[0];
            seniorHigh.dateUntil = existingEduc.dateUntil?.split("T")[0];
          }

          if (existingEduc.level?.toLowerCase() == "junior high") {
            setShowEducationLevels((prev) => ({
              ...prev,
              showJuniorHigh: true,
            }));
            juniorHigh.applicantEducId = existingEduc.id;
            juniorHigh.level = existingEduc.level;
            juniorHigh.universityName = existingEduc.university;
            juniorHigh.status = existingEduc.status;
            juniorHigh.yearLevel = existingEduc.highestYearLevel?.trim(); // to be changed
            juniorHigh.dateFrom = existingEduc.dateFrom?.split("T")[0];
            juniorHigh.dateUntil = existingEduc.dateUntil?.split("T")[0];
          }
        },
      );

      // for licenses
      const existingAppplicantLicenses: {
        applicantLicenseId?: number | undefined;
        selectedLicense?: number | undefined;
        otherLicense?: string | undefined;
      }[] = [];

      existingEducationWithLicenseAndCerts.applicantLicenses.forEach(
        (existingLicense) => {
          existingAppplicantLicenses.push({
            applicantLicenseId:
              existingLicense.id === null ? undefined : existingLicense.id,
            selectedLicense:
              existingLicense.licenseId === null
                ? undefined
                : existingLicense.licenseId,
            otherLicense: existingLicense.otherLicense,
          });
        },
      );

      // For ceritificates
      const existingApplicantCerts: {
        applicantCertificateId?: number | undefined;
        selectedCertificate?: number | undefined;
        otherCertificate?: string | undefined;
      }[] = [];

      existingEducationWithLicenseAndCerts.applicantCertificates.forEach(
        (existingCert) => {
          existingApplicantCerts.push({
            applicantCertificateId:
              existingCert.id === null ? undefined : existingCert.id,
            selectedCertificate:
              existingCert.certificateId === null
                ? undefined
                : existingCert.certificateId,
            otherCertificate: existingCert.otherCertificateName,
          });
        },
      );

      const toFormSchema: z.infer<typeof EducationAndLicenseSchema> = {
        highestEducId:
          existingEducationWithLicenseAndCerts.applicantEducations.length >= 1
            ? existingEducationWithLicenseAndCerts.applicantEducations[0]
                .highestEducId
            : undefined,

        phd: phD,
        masters: masteral,
        bachelor: bachelor,
        seniorHigh:
          existingEducationWithLicenseAndCerts.applicantEducations.some(
            (e) => e.level === "Senior High",
          )
            ? seniorHigh
            : undefined,
        juniorHigh:
          existingEducationWithLicenseAndCerts.applicantEducations.some(
            (e) => e.level === "Junior High",
          )
            ? juniorHigh
            : undefined,
        vocational: vocational,
        associate: associates,
        licenses:
          existingAppplicantLicenses.length > 0
            ? existingAppplicantLicenses
            : profileForm.getValues("educationLicensesCerts.licenses"),
        certificates:
          existingApplicantCerts.length > 0
            ? existingApplicantCerts
            : profileForm.getValues("educationLicensesCerts.certificates"),
      };

      console.log("Transformed into form schema: ", toFormSchema);
      return toFormSchema;
    }
  };

  const handleAddMoreClick = (e: any) => {
    e.preventDefault();
    const {
      showPhd,
      showMasters,
      showAssociate,
      showBachelors,
      showJuniorHigh,
      showSeniorHigh,
      showVocational,
    } = showEducationLevels;

    if (!educationLevel) {
      toast.error("Please select an attainment!");
      return;
    }
    // Get current highest education level
    const highestEd = profileForm.watch(`educationLicensesCerts.highestEducId`);

    // Set highest education level
    if (!highestEd || educationLevel > highestEd!)
      profileForm.setValue(
        "educationLicensesCerts.highestEducId",
        educationLevel,
      );

    switch (educationLevel) {
      case 7:
        // if(profileForm.watch(`educationLicensesCerts.phd`).length)
        if (showPhd) {
          addPhdDegree({
            level: "PhD",
            course: undefined,
            specialization: undefined,
            universityName: undefined,
            status: undefined,
            dateFrom: undefined,
            dateUntil: undefined,
          });
        }

        setShowEducationLevels((prev) => {
          return { ...prev, showPhd: true };
        });
        return;
      case 6:
        if (showMasters) {
          addMasterDegree({
            level: "Masteral",
            course: undefined,
            specialization: undefined,
            universityName: undefined,
            status: undefined,
            dateFrom: undefined,
            dateUntil: undefined,
          });
        }
        setShowEducationLevels((prev) => {
          return { ...prev, showMasters: true };
        });
        return;
      case 5:
        if (showBachelors) {
          addBachelorDegree({
            level: "Bachelor",
            course: undefined,
            specialization: undefined,
            universityName: undefined,
            status: undefined,
            dateFrom: undefined,
            dateUntil: undefined,
          });
        }
        setShowEducationLevels((prev) => {
          return { ...prev, showBachelors: true };
        });
        return;
      case 4:
        if (showVocational) {
          addVocationalDegree({
            level: "Vocational",
            course: undefined,
            specialization: undefined,
            universityName: undefined,
            status: undefined,
            dateFrom: undefined,
            dateUntil: undefined,
          });
        }
        setShowEducationLevels((prev) => {
          return { ...prev, showVocational: true };
        });
        return;
      case 3:
        if (showAssociate) {
          addAssociateDegree({
            level: "Associate",
            course: undefined,
            specialization: undefined,
            universityName: undefined,
            status: undefined,
            dateFrom: undefined,
            dateUntil: undefined,
          });
        }
        setShowEducationLevels((prev) => {
          return { ...prev, showAssociate: true };
        });
        return;
      case 2:
        if (showSeniorHigh) {
          toast.error("Cannot add more Senior High School education!");
          return;
        }
        profileForm.setValue("educationLicensesCerts.seniorHigh", {
          applicantEducId: undefined,
          level: "Senior High",
          universityName: undefined,
          status: undefined,
          dateFrom: undefined,
          dateUntil: undefined,
        });
        setShowEducationLevels((prev) => {
          return { ...prev, showSeniorHigh: true };
        });
        return;
      case 1:
        if (showJuniorHigh) {
          profileForm.setValue("educationLicensesCerts.juniorHigh", {
            applicantEducId: undefined,
            level: "Senior High",
            universityName: undefined,
            status: undefined,
            dateFrom: undefined,
            dateUntil: undefined,
          });
          toast.error("Cannot add more Junior High/High School education!");
          return;
        }
        setShowEducationLevels((prev) => {
          return { ...prev, showJuniorHigh: true };
        });
        return;
      default:
        return;
    }
  };

  if (isExistingDataLoading && actionType == "update") {
    return <p>"Loading..."</p>;
  }

  return (
    <>
      <div>
        <DialogTitle className="text-center flex justify-center items-center gap-3 text-2xl font-bold">
          Education, Licenses, and Certificates
        </DialogTitle>
        <div className="flex flex-col gap-2 w-[50%] mt-4 h-fit">
          <Label className="text-muted-foreground ">
            Educational Attainment
          </Label>
          <div className="flex gap-2">
            <Select
              value={educationLevel?.toString()}
              onValueChange={(value) => setEducationLevel(Number(value))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select your attainment..." />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Degree</SelectLabel>
                  {educAttainmentOptions?.length &&
                    educAttainmentOptions.map((educAttainmentOption, index) => {
                      return (
                        <SelectItem
                          key={index}
                          value={educAttainmentOption.id.toString()}
                        >
                          {educAttainmentOption.name}
                        </SelectItem>
                      );
                    })}
                </SelectGroup>
              </SelectContent>
            </Select>
            <div className="flex justify-end mb-6">
              <Button size="sm" variant="outline" onClick={handleAddMoreClick}>
                <PlusCircleIcon className="text-muted-foreground" />
                Add more
              </Button>
            </div>
          </div>

          <p className="text-sm text-destructive">
            {
              profileForm.formState.errors.educationLicensesCerts?.highestEducId
                ?.message
            }
          </p>
        </div>
      </div>
      <ScrollArea className="h-[calc(100vh-450px)] pr-6 " viewportRef={null}>
        <div className="mb-8 ">
          <div className="mb-4">
            {/* <CardDescription className="text-lg font-semibold">
                Highest Educational Attainment
              </CardDescription> */}
          </div>

          {/* {profileForm.watch(`educationLicensesCerts.highestEducId`) === 7 ? ( */}
          {showEducationLevels.showPhd && (
            <>
              {phdDegreeFields.length !== 0 ? (
                <>
                  {profileForm
                    .watch("educationLicensesCerts.phd")
                    .map((phdDegree, index) => {
                      return (
                        <div
                          className="mb-6"
                          key={phdDegree.id}
                          onLoad={(e) => {
                            e.currentTarget.focus();
                          }}
                        >
                          <Label className="text-muted-foreground font-semibold text-lg ">
                            PhD
                          </Label>

                          <Card className="mt-3 relative">
                            <div
                              className="cursor-pointer p-2 rounded hover:bg-secondary bg-secondary text-secondary-foreground absolute top-2 right-2"
                              onClick={() => {
                                removePhdDegree(index);
                                if (
                                  profileForm.watch(
                                    "educationLicensesCerts.phd",
                                  ).length === 1
                                )
                                  setShowEducationLevels((prev) => ({
                                    ...prev,
                                    showPhd: false,
                                  }));
                              }}
                            >
                              <X size={12} />
                            </div>
                            <CardContent className="pt-6">
                              <div className="grid grid-cols-2 gap-x-3 mb-3">
                                <div className="flex flex-col gap-y-1">
                                  <Label className="text-muted-foreground">
                                    Program/Discipline
                                  </Label>
                                  <Controller
                                    name={`educationLicensesCerts.phd.${index}.course`}
                                    control={control}
                                    render={({ field }) => {
                                      return (
                                        <Input
                                          type="text"
                                          placeholder="(e.g) Doctor of Philosophy in Computer Science, etc."
                                          {...field} // Add proper binding for the field
                                        />
                                      );
                                    }}
                                  />
                                  <p className="text-sm text-destructive">
                                    {
                                      profileForm.formState.errors
                                        .educationLicensesCerts?.phd?.[index]
                                        ?.course?.message
                                    }
                                  </p>
                                </div>
                                <div className="flex flex-col gap-y-1">
                                  <Label className="text-muted-foreground">
                                    Specialization/Focus Area (Optional)
                                  </Label>

                                  <Controller
                                    name={`educationLicensesCerts.phd.${index}.specialization`}
                                    control={control}
                                    render={({ field }) => {
                                      return (
                                        <Input
                                          type="text"
                                          placeholder="(e.g) Machine Learning, Artificial Intelligence, etc."
                                          {...field} // Bind if necessary
                                        />
                                      );
                                    }}
                                  />
                                  <p className="text-sm text-destructive">
                                    {
                                      profileForm.formState.errors
                                        .educationLicensesCerts?.phd?.[index]
                                        ?.specialization?.message
                                    }
                                  </p>
                                </div>
                              </div>

                              <div className="grid grid-cols-2 gap-x-3 mb-3">
                                <div className="flex flex-col gap-y-1">
                                  <Label className="text-muted-foreground">
                                    School Name
                                  </Label>

                                  <Controller
                                    name={`educationLicensesCerts.phd.${index}.universityName`}
                                    control={control}
                                    render={({ field }) => {
                                      return (
                                        <Input
                                          type="text"
                                          placeholder="Enter your School Name"
                                          {...field} // Bind if necessary
                                        />
                                      );
                                    }}
                                  />

                                  <p className="text-sm text-destructive">
                                    {
                                      profileForm.formState.errors
                                        .educationLicensesCerts?.phd?.[index]
                                        ?.universityName?.message
                                    }
                                  </p>
                                </div>

                                <div className="flex flex-col gap-y-1">
                                  <Label className="text-muted-foreground ">
                                    Status
                                  </Label>
                                  <Controller
                                    name={`educationLicensesCerts.phd.${index}.status`}
                                    control={control}
                                    render={({ field }) => {
                                      return (
                                        <Select
                                          value={field.value}
                                          onValueChange={field.onChange}
                                        >
                                          <SelectTrigger className="">
                                            <SelectValue placeholder="Select Status" />
                                          </SelectTrigger>
                                          <SelectContent>
                                            <SelectGroup>
                                              <SelectItem value="complete">
                                                Completed
                                              </SelectItem>
                                              <SelectItem value="incomplete">
                                                Incomplete
                                              </SelectItem>
                                            </SelectGroup>
                                          </SelectContent>
                                        </Select>
                                      );
                                    }}
                                  />
                                  <p className="text-sm text-destructive">
                                    {
                                      profileForm.formState.errors
                                        .educationLicensesCerts?.phd?.[index]
                                        ?.status?.message
                                    }
                                  </p>
                                </div>
                              </div>

                              <div className="grid grid-cols-2 mb-3 gap-3">
                                <div className="flex flex-col gap-y-1">
                                  <Label className="text-muted-foreground ">
                                    Date From
                                  </Label>
                                  <Controller
                                    name={`educationLicensesCerts.phd.${index}.dateFrom`}
                                    control={control}
                                    render={({ field }) => {
                                      return (
                                        // <Input
                                        //   type="date"
                                        //   placeholder="Date From"
                                        //   {...field} // Bind if necessary
                                        // />
                                        <MonthPickerPopover
                                          month={field.value}
                                          setMonth={field.onChange}
                                        />
                                      );
                                    }}
                                  />
                                  <p className="text-sm text-destructive">
                                    {
                                      profileForm.formState.errors
                                        .educationLicensesCerts?.phd?.[index]
                                        ?.dateFrom?.message
                                    }
                                  </p>
                                </div>

                                <div className="flex flex-col gap-y-1">
                                  <Label className="text-muted-foreground ">
                                    Date Until
                                  </Label>
                                  <Controller
                                    name={`educationLicensesCerts.phd.${index}.dateUntil`}
                                    control={control}
                                    render={({ field }) => {
                                      return (
                                        // <Input
                                        //   type="date"
                                        //   placeholder="Date Until"
                                        //   {...field} // Bind if necessary
                                        // />
                                        <MonthPickerPopover
                                          month={field.value}
                                          setMonth={field.onChange}
                                        />
                                      );
                                    }}
                                  />{" "}
                                  <p className="text-sm text-destructive">
                                    {
                                      profileForm.formState.errors
                                        .educationLicensesCerts?.phd?.[index]
                                        ?.dateUntil?.message
                                    }
                                  </p>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        </div>
                      );
                    })}
                  <Separator className="my-4" />
                </>
              ) : null}
            </>
          )}

          {/* ) : ( */}
          {/*   <div></div> */}
          {/* )} */}

          {/* {profileForm.watch(`educationLicensesCerts.highestEducId`) >= 6 ? ( */}
          {showEducationLevels.showMasters && (
            <>
              {/* Master's Degree */}
              {profileForm
                .watch("educationLicensesCerts.masters")
                .map((masterDegree, index) => {
                  return (
                    <div
                      key={masterDegree.id}
                      className="mb-6"
                      onLoad={(e) => {
                        e.currentTarget.focus();
                      }}
                    >
                      <Label className="text-muted-foreground font-semibold text-lg ">
                        Master's Degree
                      </Label>

                      <Card className="mt-3 relative">
                        <div
                          className="cursor-pointer p-2 rounded hover:bg-secondary bg-secondary text-secondary-foreground absolute top-2 right-2"
                          onClick={() => {
                            removeMasterDegree(index);
                            if (
                              profileForm.watch(
                                "educationLicensesCerts.masters",
                              ).length === 1
                            )
                              setShowEducationLevels((prev) => ({
                                ...prev,
                                showMasters: false,
                              }));
                          }}
                        >
                          <X size={12} />
                        </div>

                        <CardContent className="pt-6 ">
                          <div className="grid grid-cols-2 gap-3 mb-3">
                            <div className="flex flex-col gap-y-1">
                              <Label className="text-muted-foreground">
                                Course
                              </Label>
                              <Controller
                                name={`educationLicensesCerts.masters.${index}.course`}
                                control={control}
                                render={({ field }) => {
                                  return (
                                    <Input
                                      {...field}
                                      type="text"
                                      placeholder="(e.g) Master of Business Administration (MBA)"
                                    />
                                  );
                                }}
                              />
                              <p className="text-sm text-destructive">
                                {
                                  profileForm.formState.errors
                                    .educationLicensesCerts?.masters?.[index]
                                    ?.course?.message
                                }
                              </p>
                            </div>
                            <div className="flex flex-col gap-y-1">
                              <Label className="text-muted-foreground">
                                Major in (Optional or applicable only for some
                                courses)
                              </Label>

                              <Controller
                                name={`educationLicensesCerts.masters.${index}.specialization`}
                                control={control}
                                render={({ field }) => {
                                  return (
                                    <Input
                                      type="text"
                                      placeholder="(e.g) Finance, Data Science, etc"
                                      {...field}
                                    />
                                  );
                                }}
                              />

                              <p className="text-sm text-destructive">
                                {
                                  profileForm.formState.errors
                                    .educationLicensesCerts?.masters?.[index]
                                    ?.specialization?.message
                                }
                              </p>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-x-3 mb-3">
                            <div className="flex flex-col gap-y-1">
                              <Label className="text-muted-foreground">
                                School Name
                              </Label>

                              <Controller
                                name={`educationLicensesCerts.masters.${index}.universityName`}
                                control={control}
                                render={({ field }) => {
                                  return (
                                    <Input
                                      type="text"
                                      placeholder="Enter your School Name"
                                      {...field}
                                    />
                                  );
                                }}
                              />
                              <p className="text-sm text-destructive">
                                {
                                  profileForm.formState.errors
                                    .educationLicensesCerts?.masters?.[index]
                                    ?.universityName?.message
                                }
                              </p>
                            </div>

                            <div className="flex flex-col gap-y-1">
                              <Label className="text-muted-foreground ">
                                Status
                              </Label>

                              <Controller
                                name={`educationLicensesCerts.masters.${index}.status`}
                                control={control}
                                render={({ field }) => {
                                  return (
                                    <Select
                                      value={field.value}
                                      onValueChange={field.onChange}
                                    >
                                      <SelectTrigger className="">
                                        <SelectValue placeholder="Select Status" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectGroup>
                                          <SelectItem value="complete">
                                            Completed
                                          </SelectItem>
                                          <SelectItem value="incomplete">
                                            Incomplete
                                          </SelectItem>
                                        </SelectGroup>
                                      </SelectContent>
                                    </Select>
                                  );
                                }}
                              />

                              <p className="text-sm text-destructive">
                                {
                                  profileForm.formState.errors
                                    .educationLicensesCerts?.masters?.[index]
                                    ?.status?.message
                                }
                              </p>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 mb-3 gap-3">
                            <div className="flex flex-col gap-y-1">
                              <Label className="text-muted-foreground ">
                                Date From
                              </Label>
                              <Controller
                                name={`educationLicensesCerts.masters.${index}.dateFrom`}
                                control={control}
                                render={({ field }) => {
                                  return (
                                    // <Input
                                    //   type="date"
                                    //   placeholder="Date From"
                                    //   {...field}
                                    // />
                                    <MonthPickerPopover
                                      month={field.value}
                                      setMonth={field.onChange}
                                    />
                                  );
                                }}
                              />
                              <p className="text-sm text-destructive">
                                {
                                  profileForm.formState.errors
                                    .educationLicensesCerts?.masters?.[index]
                                    ?.dateFrom?.message
                                }
                              </p>
                            </div>

                            <div className="flex flex-col gap-y-1">
                              <Label className="text-muted-foreground ">
                                Date Until
                              </Label>
                              <Controller
                                name={`educationLicensesCerts.masters.${index}.dateUntil`}
                                control={control}
                                render={({ field }) => {
                                  return (
                                    // <Input
                                    //   type="date"
                                    //   placeholder="Date Until"
                                    //   {...field}
                                    // />
                                    <MonthPickerPopover
                                      month={field.value}
                                      setMonth={field.onChange}
                                    />
                                  );
                                }}
                              />
                              <p className="text-sm text-destructive">
                                {
                                  profileForm.formState.errors
                                    .educationLicensesCerts?.masters?.[index]
                                    ?.dateUntil?.message
                                }
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  );
                })}
              <Separator className="my-4" />
            </>
          )}

          {/* ) : null} */}

          {/* {profileForm.watch(`educationLicensesCerts.highestEducId`) >= 5 ? ( */}
          {showEducationLevels.showBachelors && (
            <>
              {profileForm
                .watch("educationLicensesCerts.bachelor")
                .map((bachelorDegree, index) => {
                  return (
                    <div
                      key={bachelorDegree.id}
                      className="mb-6"
                      onLoad={(e) => {
                        e.currentTarget.focus();
                      }}
                    >
                      <Label className="text-muted-foreground font-semibold text-lg ">
                        Bachelor's Degree
                      </Label>

                      <Card className="mt-3 relative">
                        <div
                          className="cursor-pointer p-2 rounded hover:bg-secondary bg-secondary text-secondary-foreground absolute top-2 right-2"
                          onClick={() => {
                            removeBachelorDegree(index);
                            if (
                              profileForm.watch(
                                "educationLicensesCerts.bachelor",
                              ).length === 1
                            )
                              setShowEducationLevels((prev) => ({
                                ...prev,
                                showBachelors: false,
                              }));
                          }}
                        >
                          <X size={12} />
                        </div>

                        <CardContent className="pt-6 ">
                          <div className="grid grid-cols-2 gap-x-3 mb-3">
                            <div className="flex flex-col gap-y-1">
                              <Label className="text-muted-foreground">
                                Course
                              </Label>

                              <Controller
                                name={`educationLicensesCerts.bachelor.${index}.course`}
                                control={control}
                                render={({ field }) => {
                                  return (
                                    <Input
                                      type="text"
                                      placeholder="(e.g) B.S. Computer Science, B.S. Business Administration"
                                      {...field}
                                    />
                                  );
                                }}
                              />

                              <p className="text-sm text-destructive">
                                {
                                  profileForm.formState.errors
                                    .educationLicensesCerts?.bachelor?.[index]
                                    ?.course?.message
                                }
                              </p>
                            </div>
                            <div className="flex flex-col gap-y-1">
                              <Label className="text-muted-foreground">
                                Major in
                              </Label>

                              <Controller
                                name={`educationLicensesCerts.bachelor.${index}.specialization`}
                                control={control}
                                render={({ field }) => {
                                  return (
                                    <Input
                                      type="text"
                                      placeholder="(e.g) Game Development, Information Security, etc."
                                      {...field}
                                    />
                                  );
                                }}
                              />

                              <p className="text-sm text-destructive">
                                {
                                  profileForm.formState.errors
                                    .educationLicensesCerts?.bachelor?.[index]
                                    ?.specialization?.message
                                }
                              </p>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-x-3 mb-3">
                            <div className="flex flex-col gap-y-1">
                              <Label className="text-muted-foreground">
                                School Name
                              </Label>

                              <Controller
                                name={`educationLicensesCerts.bachelor.${index}.universityName`}
                                control={control}
                                render={({ field }) => {
                                  return (
                                    <Input
                                      type="text"
                                      placeholder="Enter your School Name"
                                      {...field}
                                    />
                                  );
                                }}
                              />

                              <p className="text-sm text-destructive">
                                {
                                  profileForm.formState.errors
                                    .educationLicensesCerts?.bachelor?.[index]
                                    ?.universityName?.message
                                }
                              </p>
                            </div>

                            <div className="flex flex-col gap-y-1">
                              <Label className="text-muted-foreground">
                                Status
                              </Label>

                              <Controller
                                name={`educationLicensesCerts.bachelor.${index}.status`}
                                control={control}
                                render={({ field }) => {
                                  return (
                                    <Select
                                      value={field.value}
                                      onValueChange={field.onChange}
                                    >
                                      <SelectTrigger className="">
                                        <SelectValue placeholder="Select Status" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectGroup>
                                          <SelectItem value="complete">
                                            Completed
                                          </SelectItem>
                                          <SelectItem value="incomplete">
                                            Incomplete
                                          </SelectItem>
                                        </SelectGroup>
                                      </SelectContent>
                                    </Select>
                                  );
                                }}
                              />

                              <p className="text-sm text-destructive">
                                {
                                  profileForm.formState.errors
                                    .educationLicensesCerts?.bachelor?.[index]
                                    ?.status?.message
                                }
                              </p>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 mb-3 gap-3">
                            <div className="flex flex-col gap-y-1">
                              <Label className="text-muted-foreground ">
                                Date From
                              </Label>
                              <Controller
                                name={`educationLicensesCerts.bachelor.${index}.dateFrom`}
                                render={({ field }) => {
                                  return (
                                    // <Input
                                    //   type="date"
                                    //   placeholder="Date From"
                                    //   {...field}
                                    // />
                                    <MonthPickerPopover
                                      month={field.value}
                                      setMonth={field.onChange}
                                    />
                                  );
                                }}
                              />

                              <p className="text-sm text-destructive">
                                {
                                  profileForm.formState.errors
                                    .educationLicensesCerts?.bachelor?.[index]
                                    ?.dateFrom?.message
                                }
                              </p>
                            </div>

                            <div className="flex flex-col gap-y-1">
                              <Label className="text-muted-foreground ">
                                Date Until
                              </Label>
                              <Controller
                                name={`educationLicensesCerts.bachelor.${index}.dateUntil`}
                                render={({ field }) => {
                                  return (
                                    // <Input
                                    //   type="date"
                                    //   placeholder="Date Until"
                                    //   {...field}
                                    // />
                                    <MonthPickerPopover
                                      month={field.value}
                                      setMonth={field.onChange}
                                    />
                                  );
                                }}
                              />

                              <p className="text-sm text-destructive">
                                {
                                  profileForm.formState.errors
                                    .educationLicensesCerts?.bachelor?.[index]
                                    ?.dateUntil?.message
                                }
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  );
                })}
              <Separator className="my-4" />
            </>
          )}

          {/* ) : null} */}

          {/* {profileForm.watch(`educationLicensesCerts.highestEducId`) >= 4 ? ( */}
          {showEducationLevels.showVocational && (
            <div className="mb-4">
              <Accordion
                type="single"
                collapsible
                className="w-full"
                defaultValue={
                  vocationalDegreeFields[0]?.course?.length ||
                  profileForm.watch("educationLicensesCerts.highestEducId") ===
                    4
                    ? "item-1" // This would open the accordion as default if vocation field has values
                    : undefined // otherwise it is closed
                }
              >
                <AccordionItem value="item-1">
                  <AccordionTrigger>
                    <Label className="text-muted-foreground font-semibold text-lg ">
                      Vocational Degree (optional)
                    </Label>
                  </AccordionTrigger>
                  <AccordionContent>
                    {profileForm
                      .watch("educationLicensesCerts.vocational")
                      .map((vocationalDegree, index) => {
                        return (
                          <div
                            key={vocationalDegree.id}
                            className="mb-6"
                            onLoad={(e) => {
                              e.currentTarget.focus();
                            }}
                          >
                            <Card className="mt-3 relative">
                              <div
                                className="cursor-pointer p-2 rounded hover:bg-secondary bg-secondary text-secondary-foreground absolute top-2 right-2"
                                onClick={() => {
                                  removeVocationalDegree(index);
                                  if (
                                    profileForm.watch(
                                      "educationLicensesCerts.vocational",
                                    ).length === 1
                                  )
                                    setShowEducationLevels((prev) => ({
                                      ...prev,
                                      showVocational: false,
                                    }));
                                }}
                              >
                                <X size={12} />
                              </div>

                              <CardContent className="pt-6 ">
                                <div className="grid grid-cols-2 gap-3 mb-3">
                                  <div className="flex flex-col gap-y-1">
                                    <Label className="text-muted-foreground">
                                      Course
                                    </Label>

                                    <Controller
                                      name={`educationLicensesCerts.vocational.${index}.level`}
                                      control={control}
                                      render={({ field }) => {
                                        return (
                                          <Input
                                            type="text"
                                            readOnly
                                            className="hidden"
                                            {...field}
                                          />
                                        );
                                      }}
                                    />

                                    <Controller
                                      name={`educationLicensesCerts.vocational.${index}.course`}
                                      control={control}
                                      render={({ field }) => {
                                        return (
                                          <Input
                                            type="text"
                                            placeholder="(e.g) B.S. Computer Science, B.S. Business Administration"
                                            value={field.value}
                                            onChange={(e) => {
                                              field.onChange(e);
                                              if (field.value?.length == 0) {
                                                profileForm.setValue(
                                                  `educationLicensesCerts.vocational.${index}.level`,
                                                  undefined,
                                                );
                                              } else {
                                                profileForm.setValue(
                                                  `educationLicensesCerts.vocational.${index}.level`,
                                                  "Vocational",
                                                );
                                              }
                                            }}
                                          />
                                        );
                                      }}
                                    />

                                    <p className="text-sm text-destructive">
                                      {
                                        profileForm.formState.errors
                                          .educationLicensesCerts?.vocational?.[
                                          index
                                        ]?.course?.message
                                      }
                                    </p>
                                  </div>
                                  <div className="flex flex-col gap-y-1">
                                    <Label className="text-muted-foreground">
                                      Major in
                                    </Label>

                                    <Controller
                                      name={`educationLicensesCerts.vocational.${index}.specialization`}
                                      control={control}
                                      render={({ field }) => {
                                        return (
                                          <Input
                                            type="text"
                                            placeholder="(e.g) Game Development, Information Security, etc."
                                            {...field}
                                          />
                                        );
                                      }}
                                    />

                                    <p className="text-sm text-destructive">
                                      {
                                        profileForm.formState.errors
                                          .educationLicensesCerts?.vocational?.[
                                          index
                                        ]?.specialization?.message
                                      }
                                    </p>
                                  </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3 mb-3">
                                  <div className="flex flex-col gap-y-1">
                                    <Label className="text-muted-foreground">
                                      School Name
                                    </Label>

                                    <Controller
                                      name={`educationLicensesCerts.vocational.${index}.universityName`}
                                      control={control}
                                      render={({ field }) => {
                                        return (
                                          <Input
                                            type="text"
                                            placeholder="Enter your School Name"
                                            {...field}
                                          />
                                        );
                                      }}
                                    />
                                    <p className="text-sm text-destructive">
                                      {
                                        profileForm.formState.errors
                                          .educationLicensesCerts?.vocational?.[
                                          index
                                        ]?.universityName?.message
                                      }
                                    </p>
                                  </div>

                                  <div className="flex flex-col gap-y-1">
                                    <Label className="text-muted-foreground ">
                                      Status
                                    </Label>

                                    <Controller
                                      name={`educationLicensesCerts.vocational.${index}.status`}
                                      control={control}
                                      render={({ field }) => {
                                        return (
                                          <Select
                                            value={field.value}
                                            onValueChange={field.onChange}
                                          >
                                            <SelectTrigger className="">
                                              <SelectValue placeholder="Select Status" />
                                            </SelectTrigger>
                                            <SelectContent>
                                              <SelectGroup>
                                                <SelectItem value="complete">
                                                  Completed
                                                </SelectItem>
                                                <SelectItem value="incomplete">
                                                  Incomplete
                                                </SelectItem>
                                              </SelectGroup>
                                            </SelectContent>
                                          </Select>
                                        );
                                      }}
                                    />
                                    <p className="text-sm text-destructive">
                                      {
                                        profileForm.formState.errors
                                          .educationLicensesCerts?.vocational?.[
                                          index
                                        ]?.status?.message
                                      }
                                    </p>
                                  </div>
                                </div>

                                <div className="grid grid-cols-2 mb-3 gap-3">
                                  <div className="flex flex-col gap-y-1">
                                    <Label className="text-muted-foreground ">
                                      Date From
                                    </Label>
                                    <Controller
                                      name={`educationLicensesCerts.vocational.${index}.dateFrom`}
                                      render={({ field }) => {
                                        return (
                                          // <Input
                                          //   type="date"
                                          //   placeholder="Date From"
                                          //   {...field}
                                          // />
                                          <MonthPickerPopover
                                            month={field.value}
                                            setMonth={field.onChange}
                                          />
                                        );
                                      }}
                                    />
                                    <p className="text-sm text-destructive">
                                      {
                                        profileForm.formState.errors
                                          .educationLicensesCerts?.vocational?.[
                                          index
                                        ]?.dateFrom?.message
                                      }
                                    </p>
                                  </div>

                                  <div className="flex flex-col gap-y-1">
                                    <Label className="text-muted-foreground ">
                                      Date Until
                                    </Label>
                                    <Controller
                                      name={`educationLicensesCerts.vocational.${index}.dateUntil`}
                                      render={({ field }) => {
                                        return (
                                          // <Input
                                          //   type="date"
                                          //   placeholder="Date Until"
                                          //   {...field}
                                          // />
                                          <MonthPickerPopover
                                            month={field.value}
                                            setMonth={field.onChange}
                                          />
                                        );
                                      }}
                                    />
                                    <p className="text-sm text-destructive">
                                      {
                                        profileForm.formState.errors
                                          .educationLicensesCerts?.vocational?.[
                                          index
                                        ]?.dateUntil?.message
                                      }
                                    </p>
                                  </div>
                                </div>
                              </CardContent>
                            </Card>
                          </div>
                        );
                      })}
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>
          )}

          {/* ) : null} */}

          {/* {profileForm.watch(`educationLicensesCerts.highestEducId`) >= 3 ? ( */}
          {showEducationLevels.showAssociate && (
            <div className="mb-4">
              <Accordion
                type="single"
                collapsible
                className="w-full"
                defaultValue={
                  associateDegreeFields[0]?.course?.length ||
                  profileForm.watch("educationLicensesCerts.highestEducId") ===
                    3
                    ? "item-1"
                    : undefined
                }
              >
                <AccordionItem value="item-1">
                  <AccordionTrigger>
                    <Label className="text-muted-foreground font-semibold text-lg ">
                      Associate Degree (optional)
                    </Label>
                  </AccordionTrigger>
                  <AccordionContent>
                    {profileForm
                      .watch("educationLicensesCerts.associate")
                      .map((associateDegree, index) => {
                        return (
                          <div
                            key={associateDegree.id}
                            className="mb-6"
                            onLoad={(e) => {
                              e.currentTarget.focus();
                            }}
                          >
                            <Card className="mt-3 relative">
                              <div
                                className="cursor-pointer p-2 rounded hover:bg-secondary bg-secondary text-secondary-foreground absolute top-2 right-2"
                                onClick={() => {
                                  removeAssociateDegree(index);
                                  if (
                                    profileForm.watch(
                                      "educationLicensesCerts.associate",
                                    ).length === 1
                                  )
                                    setShowEducationLevels((prev) => ({
                                      ...prev,
                                      showAssociate: false,
                                    }));
                                }}
                              >
                                <X size={12} />
                              </div>

                              <CardContent className="pt-6 ">
                                <div className="grid grid-cols-2 gap-3 mb-3">
                                  <div className="flex flex-col gap-y-1">
                                    <Label className="text-muted-foreground">
                                      Course
                                    </Label>

                                    <Controller
                                      name={`educationLicensesCerts.associate.${index}.level`}
                                      control={control}
                                      render={({ field }) => {
                                        return (
                                          <Input
                                            type="text"
                                            readOnly
                                            className="hidden"
                                            value={field.value}
                                            onChange={field.onChange}
                                          />
                                        );
                                      }}
                                    />

                                    <Controller
                                      name={`educationLicensesCerts.associate.${index}.course`}
                                      control={control}
                                      render={({ field }) => {
                                        return (
                                          <Input
                                            type="text"
                                            placeholder="(e.g) B.S. Computer Science, B.S. Business Administration"
                                            value={field.value}
                                            onChange={(e) => {
                                              field.onChange(e);
                                              if (field.value?.length == 0) {
                                                profileForm.setValue(
                                                  `educationLicensesCerts.associate.${index}.level`,
                                                  undefined,
                                                );
                                              } else {
                                                profileForm.setValue(
                                                  `educationLicensesCerts.associate.${index}.level`,
                                                  "Associate",
                                                );
                                              }
                                            }}
                                          />
                                        );
                                      }}
                                    />
                                    <p className="text-sm text-destructive">
                                      {
                                        profileForm.formState.errors
                                          .educationLicensesCerts?.associate?.[
                                          index
                                        ]?.course?.message
                                      }
                                    </p>
                                  </div>
                                  <div className="flex flex-col gap-y-1">
                                    <Label className="text-muted-foreground">
                                      Major in
                                    </Label>

                                    <Controller
                                      name={`educationLicensesCerts.associate.${index}.specialization`}
                                      control={control}
                                      render={({ field }) => {
                                        return (
                                          <Input
                                            type="text"
                                            placeholder="(e.g) Game Development, Information Security, etc."
                                            {...field}
                                          />
                                        );
                                      }}
                                    />

                                    <p className="text-sm text-destructive">
                                      {
                                        profileForm.formState.errors
                                          .educationLicensesCerts?.associate?.[
                                          index
                                        ]?.specialization?.message
                                      }
                                    </p>
                                  </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3 mb-3">
                                  <div className="flex flex-col gap-y-1">
                                    <Label className="text-muted-foreground">
                                      School Name
                                    </Label>

                                    <Controller
                                      name={`educationLicensesCerts.associate.${index}.universityName`}
                                      control={control}
                                      render={({ field }) => {
                                        return (
                                          <Input
                                            type="text"
                                            placeholder="Enter your School Name"
                                            {...field}
                                          />
                                        );
                                      }}
                                    />

                                    <p className="text-sm text-destructive">
                                      {
                                        profileForm.formState.errors
                                          .educationLicensesCerts?.associate?.[
                                          index
                                        ]?.universityName?.message
                                      }
                                    </p>
                                  </div>

                                  <div className="flex flex-col gap-y-1">
                                    <Label className="text-muted-foreground ">
                                      Status
                                    </Label>

                                    <Controller
                                      name={`educationLicensesCerts.associate.${index}.status`}
                                      control={control}
                                      render={({ field }) => {
                                        return (
                                          <Select
                                            value={field.value}
                                            onValueChange={field.onChange}
                                          >
                                            <SelectTrigger className="">
                                              <SelectValue placeholder="Select Status" />
                                            </SelectTrigger>
                                            <SelectContent>
                                              <SelectGroup>
                                                <SelectItem value="complete">
                                                  Completed
                                                </SelectItem>
                                                <SelectItem value="incomplete">
                                                  Incomplete
                                                </SelectItem>
                                              </SelectGroup>
                                            </SelectContent>
                                          </Select>
                                        );
                                      }}
                                    />
                                    <p className="text-sm text-destructive">
                                      {
                                        profileForm.formState.errors
                                          .educationLicensesCerts?.associate?.[
                                          index
                                        ]?.status?.message
                                      }
                                    </p>
                                  </div>
                                </div>

                                <div className="grid grid-cols-2 mb-3 gap-3">
                                  <div className="flex flex-col gap-y-1">
                                    <Label className="text-muted-foreground ">
                                      Date From
                                    </Label>
                                    <Controller
                                      name={`educationLicensesCerts.associate.${index}.dateFrom`}
                                      render={({ field }) => {
                                        return (
                                          // <Input
                                          //   type="date"
                                          //   placeholder="Date From"
                                          //   {...field}
                                          // />
                                          <MonthPickerPopover
                                            month={field.value}
                                            setMonth={field.onChange}
                                          />
                                        );
                                      }}
                                    />
                                    <p className="text-sm text-destructive">
                                      {
                                        profileForm.formState.errors
                                          .educationLicensesCerts?.associate?.[
                                          index
                                        ]?.dateFrom?.message
                                      }
                                    </p>
                                  </div>

                                  <div className="flex flex-col gap-y-1">
                                    <Label className="text-muted-foreground ">
                                      Date Until
                                    </Label>
                                    <Controller
                                      name={`educationLicensesCerts.associate.${index}.dateUntil`}
                                      render={({ field }) => {
                                        return (
                                          // <Input
                                          //   type="date"
                                          //   placeholder="Date Until"
                                          //   {...field}
                                          // />
                                          <MonthPickerPopover
                                            month={field.value}
                                            setMonth={field.onChange}
                                          />
                                        );
                                      }}
                                    />
                                    <p className="text-sm text-destructive">
                                      {
                                        profileForm.formState.errors
                                          .educationLicensesCerts?.associate?.[
                                          index
                                        ]?.dateUntil?.message
                                      }
                                    </p>
                                  </div>
                                </div>
                              </CardContent>
                            </Card>
                          </div>
                        );
                      })}
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>
          )}

          {/* {profileForm.watch(`educationLicensesCerts.highestEducId`) >= 3 ? (
            <>
              {associateDegreeFields.map((associateDegree, index) => {
                return (
                  <div key={associateDegree.id} className="mb-6">
                    <Label className="text-muted-foreground font-semibold text-lg ">
                      Associate Degree (optional)
                    </Label>

                    <Card className="mt-3 relative">
                      {index !== 0 ? (
                        <div
                          className="cursor-pointer p-2 rounded hover:bg-secondary bg-secondary text-secondary-foreground absolute top-2 right-2"
                          onClick={() => {
                            removeAssociateDegree(index);
                          }}
                        >
                          <X size={12} />
                        </div>
                      ) : null}

                      <CardContent className="pt-6 ">
                        <div className="grid grid-cols-2 gap-3 mb-3">
                          <div className="flex flex-col gap-y-1">
                            <Label className="text-muted-foreground">
                              Course
                            </Label>

                            <Controller
                              name={`educationLicensesCerts.associate.${index}.level`}
                              control={control}
                              render={({ field }) => {
                                return (
                                  <Input
                                    type="text"
                                    readOnly
                                    className="hidden"
                                    value={field.value}
                                    onChange={field.onChange}
                                  />
                                );
                              }}
                            />

                            <Controller
                              name={`educationLicensesCerts.associate.${index}.course`}
                              control={control}
                              render={({ field }) => {
                                return (
                                  <Input
                                    type="text"
                                    placeholder="(e.g) B.S. Computer Science, B.S. Business Administration"
                                    value={field.value}
                                    onChange={(e) => {
                                      field.onChange(e);
                                      if (field.value?.length == 0) {
                                        profileForm.setValue(
                                          `educationLicensesCerts.associate.${index}.level`,
                                          undefined
                                        );
                                      } else {
                                        profileForm.setValue(
                                          `educationLicensesCerts.associate.${index}.level`,
                                          "Associate"
                                        );
                                      }
                                    }}
                                  />
                                );
                              }}
                            />
                            <p className="text-sm text-destructive">
                              {
                                profileForm.formState.errors
                                  .educationLicensesCerts?.associate?.[index]
                                  ?.course?.message
                              }
                            </p>
                          </div>
                          <div className="flex flex-col gap-y-1">
                            <Label className="text-muted-foreground">
                              Major in
                            </Label>

                            <Controller
                              name={`educationLicensesCerts.associate.${index}.specialization`}
                              control={control}
                              render={({ field }) => {
                                return (
                                  <Input
                                    type="text"
                                    placeholder="(e.g) Game Development, Information Security, etc."
                                    {...field}
                                  />
                                );
                              }}
                            />

                            <p className="text-sm text-destructive">
                              {
                                profileForm.formState.errors
                                  .educationLicensesCerts?.associate?.[index]
                                  ?.specialization?.message
                              }
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3 mb-3">
                          <div className="flex flex-col gap-y-1">
                            <Label className="text-muted-foreground">
                              School Name
                            </Label>

                            <Controller
                              name={`educationLicensesCerts.associate.${index}.universityName`}
                              control={control}
                              render={({ field }) => {
                                return (
                                  <Input
                                    type="text"
                                    placeholder="Enter your School Name"
                                    {...field}
                                  />
                                );
                              }}
                            />

                            <p className="text-sm text-destructive">
                              {
                                profileForm.formState.errors
                                  .educationLicensesCerts?.associate?.[index]
                                  ?.universityName?.message
                              }
                            </p>
                          </div>

                          <div className="flex flex-col gap-y-1">
                            <Label className="text-muted-foreground ">
                              Status
                            </Label>

                            <Controller
                              name={`educationLicensesCerts.associate.${index}.status`}
                              control={control}
                              render={({ field }) => {
                                return (
                                  <Select
                                    value={field.value}
                                    onValueChange={field.onChange}
                                  >
                                    <SelectTrigger className="">
                                      <SelectValue placeholder="Select Status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectGroup>
                                        <SelectItem value="complete">
                                          Completed
                                        </SelectItem>
                                        <SelectItem value="incomplete">
                                          Incomplete
                                        </SelectItem>
                                      </SelectGroup>
                                    </SelectContent>
                                  </Select>
                                );
                              }}
                            />
                            <p className="text-sm text-destructive">
                              {
                                profileForm.formState.errors
                                  .educationLicensesCerts?.associate?.[index]
                                  ?.status?.message
                              }
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 mb-3 gap-3">
                          <div className="flex flex-col gap-y-1">
                            <Label className="text-muted-foreground ">
                              Date From
                            </Label>
                            <Controller
                              name={`educationLicensesCerts.associate.${index}.dateFrom`}
                              render={({ field }) => {
                                return (
                                  <Input
                                    type="date"
                                    placeholder="Date From"
                                    {...field}
                                  />
                                );
                              }}
                            />
                            <p className="text-sm text-destructive">
                              {
                                profileForm.formState.errors
                                  .educationLicensesCerts?.associate?.[index]
                                  ?.dateFrom?.message
                              }
                            </p>
                          </div>

                          <div className="flex flex-col gap-y-1">
                            <Label className="text-muted-foreground ">
                              Date Until
                            </Label>
                            <Controller
                              name={`educationLicensesCerts.associate.${index}.dateUntil`}
                              render={({ field }) => {
                                return (
                                  <Input
                                    type="date"
                                    placeholder="Date Until"
                                    {...field}
                                  />
                                );
                              }}
                            />
                            <p className="text-sm text-destructive">
                              {
                                profileForm.formState.errors
                                  .educationLicensesCerts?.associate?.[index]
                                  ?.dateUntil?.message
                              }
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                );
              })}

              <div className="flex justify-end mb-6">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={(e) => {
                    e.preventDefault();
                    addAssociateDegree({
                      level: "Associate",
                      course: undefined,
                      specialization: undefined,
                      universityName: undefined,
                      status: undefined,
                      dateFrom: undefined,
                      dateUntil: undefined,
                    });
                  }}
                >
                  <PlusCircleIcon className="text-muted-foreground" />
                  Add more
                </Button>
              </div>

              <Separator className="my-4" />
            </>
          ) : null} */}

          {/* {profileForm.watch(`educationLicensesCerts.highestEducId`) >= 2 ? ( */}
          {showEducationLevels.showSeniorHigh && (
            <div
              className="mb-6"
              onLoad={(e) => {
                e.currentTarget.focus();
              }}
            >
              <Label className="text-muted-foreground font-semibold text-lg ">
                Senior High School
              </Label>

              <Card className="mt-3 relative">
                <div
                  className="cursor-pointer p-2 rounded hover:bg-secondary bg-secondary text-secondary-foreground absolute top-2 right-2"
                  onClick={() => {
                    setShowEducationLevels((prev) => ({
                      ...prev,
                      showSeniorHigh: false,
                    }));
                    profileForm.setValue(
                      "educationLicensesCerts.seniorHigh",
                      undefined,
                    );
                  }}
                >
                  <X size={12} />
                </div>
                <CardContent className="pt-6 ">
                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div className="flex flex-col gap-y-1">
                      <Label className="text-muted-foreground">
                        School Name:{" "}
                      </Label>

                      <Controller
                        name={`educationLicensesCerts.seniorHigh.level`}
                        control={control}
                        render={({ field }) => {
                          return (
                            <Input
                              className="hidden"
                              readOnly
                              type="text"
                              {...field}
                            />
                          );
                        }}
                      />

                      <Controller
                        name={`educationLicensesCerts.seniorHigh.universityName`}
                        control={control}
                        render={({ field }) => {
                          return (
                            <Input
                              type="text"
                              placeholder="Enter your School Name"
                              {...field}
                            />
                          );
                        }}
                      />
                      <p className="text-sm text-destructive">
                        {
                          profileForm.formState.errors.educationLicensesCerts
                            ?.seniorHigh?.universityName?.message
                        }
                      </p>
                    </div>

                    <div className="flex flex-col gap-y-1">
                      <Label className="text-muted-foreground ">Status</Label>

                      <Controller
                        name={`educationLicensesCerts.seniorHigh.status`}
                        control={control}
                        render={({ field }) => {
                          return (
                            <Select
                              value={field.value}
                              onValueChange={field.onChange}
                            >
                              <SelectTrigger className="">
                                <SelectValue placeholder="Select Status" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectGroup>
                                  <SelectItem value="complete">
                                    Completed
                                  </SelectItem>
                                  <SelectItem value="incomplete">
                                    Incomplete
                                  </SelectItem>
                                </SelectGroup>
                              </SelectContent>
                            </Select>
                          );
                        }}
                      />
                      <p className="text-sm text-destructive">
                        {
                          profileForm.formState.errors.educationLicensesCerts
                            ?.seniorHigh?.status?.message
                        }
                      </p>
                    </div>
                  </div>

                  {/* <div className="grid grid-cols-2 gap-3 mb-3"></div> */}

                  <div className="grid grid-cols-2 mb-6 gap-3">
                    <div className="flex flex-col gap-y-1">
                      <Label className="text-muted-foreground ">
                        Date From
                      </Label>

                      <Controller
                        name={`educationLicensesCerts.seniorHigh.dateFrom`}
                        control={control}
                        render={({ field }) => {
                          return (
                            // <Input
                            //   type="date"
                            //   placeholder="Date From"
                            //   {...field}
                            // />
                            <MonthPickerPopover
                              month={field.value}
                              setMonth={field.onChange}
                            />
                          );
                        }}
                      />
                      <p className="text-sm text-destructive">
                        {
                          profileForm.formState.errors.educationLicensesCerts
                            ?.seniorHigh?.dateFrom?.message
                        }
                      </p>
                    </div>

                    <div className="flex flex-col gap-y-1">
                      <Label className="text-muted-foreground ">
                        Date Until
                      </Label>
                      <Controller
                        name={`educationLicensesCerts.seniorHigh.dateUntil`}
                        control={control}
                        render={({ field }) => {
                          return (
                            // <Input
                            //   type="date"
                            //   placeholder="Date Until"
                            //   {...field}
                            // />
                            <MonthPickerPopover
                              month={field.value}
                              setMonth={field.onChange}
                            />
                          );
                        }}
                      />
                      <p className="text-sm text-destructive">
                        {
                          profileForm.formState.errors.educationLicensesCerts
                            ?.seniorHigh?.dateUntil?.message
                        }
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* ) : null} */}

          {showEducationLevels.showJuniorHigh && (
            <div
              className="mb-6"
              onLoad={(e) => {
                e.currentTarget.focus();
              }}
            >
              <Label className="text-muted-foreground font-semibold text-lg ">
                Junior High/High School
              </Label>

              <Card className="mt-3 relative">
                <div
                  className="cursor-pointer p-2 rounded hover:bg-secondary bg-secondary text-secondary-foreground absolute top-2 right-2"
                  onClick={() => {
                    setShowEducationLevels((prev) => ({
                      ...prev,
                      showJuniorHigh: false,
                    }));
                    profileForm.setValue(
                      "educationLicensesCerts.juniorHigh",
                      undefined,
                    );
                  }}
                >
                  <X size={12} />
                </div>
                <CardContent className="pt-6 ">
                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div className="flex flex-col gap-y-1">
                      <Label className="text-muted-foreground">
                        School Name:{" "}
                      </Label>

                      <Controller
                        name={`educationLicensesCerts.juniorHigh.level`}
                        control={control}
                        render={({ field }) => {
                          return (
                            <Input
                              type="text"
                              readOnly
                              className="hidden"
                              {...field}
                            />
                          );
                        }}
                      />

                      <Controller
                        name={`educationLicensesCerts.juniorHigh.universityName`}
                        control={control}
                        render={({ field }) => {
                          return (
                            <Input
                              type="text"
                              placeholder="Enter your School Name"
                              {...field}
                            />
                          );
                        }}
                      />
                      <p className="text-sm text-destructive">
                        {
                          profileForm.formState.errors.educationLicensesCerts
                            ?.juniorHigh?.universityName?.message
                        }
                      </p>
                    </div>

                    <div className="flex flex-col gap-y-1">
                      <Label className="text-muted-foreground">
                        Year Level:{" "}
                      </Label>

                      <Controller
                        name={`educationLicensesCerts.juniorHigh.yearLevel`}
                        control={control}
                        render={({ field }) => {
                          return (
                            <Select
                              value={field.value}
                              onValueChange={field.onChange}
                            >
                              <SelectTrigger className="">
                                <SelectValue placeholder="Please Select" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectGroup>
                                  <SelectLabel>Year Level</SelectLabel>
                                  <SelectItem value="1st year">
                                    1st Year
                                  </SelectItem>
                                  <SelectItem value="2nd year">
                                    2nd Year
                                  </SelectItem>
                                  <SelectItem value="3rd year">
                                    3rd Year
                                  </SelectItem>
                                  <SelectItem value="4th year">
                                    4th Year
                                  </SelectItem>
                                </SelectGroup>
                              </SelectContent>
                            </Select>
                          );
                        }}
                      />
                      <p className="text-sm text-destructive">
                        {
                          profileForm.formState.errors.educationLicensesCerts
                            ?.juniorHigh?.yearLevel?.message
                        }
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div className="flex flex-col gap-y-1">
                      <Label className="text-muted-foreground ">Status</Label>

                      <Controller
                        name={`educationLicensesCerts.juniorHigh.status`}
                        control={control}
                        render={({ field }) => {
                          return (
                            <Select
                              value={field.value}
                              onValueChange={field.onChange}
                            >
                              <SelectTrigger className="">
                                <SelectValue placeholder="Select Status" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectGroup>
                                  <SelectItem value="complete">
                                    Completed
                                  </SelectItem>
                                  <SelectItem value="incomplete">
                                    Incomplete
                                  </SelectItem>
                                </SelectGroup>
                              </SelectContent>
                            </Select>
                          );
                        }}
                      />

                      <p className="text-sm text-destructive">
                        {
                          profileForm.formState.errors.educationLicensesCerts
                            ?.juniorHigh?.status?.message
                        }
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 mb-6 gap-3">
                    <div className="flex flex-col gap-y-1">
                      <Label className="text-muted-foreground ">
                        Date From
                      </Label>
                      <Controller
                        name={`educationLicensesCerts.juniorHigh.dateFrom`}
                        control={control}
                        render={({ field }) => {
                          return (
                            // <Input
                            //   type="date"
                            //   placeholder="Date From"
                            //   {...field}
                            // />
                            <MonthPickerPopover
                              month={field.value}
                              setMonth={field.onChange}
                            />
                          );
                        }}
                      />
                      <p className="text-sm text-destructive">
                        {
                          profileForm.formState.errors.educationLicensesCerts
                            ?.juniorHigh?.dateFrom?.message
                        }
                      </p>
                    </div>

                    <div className="flex flex-col gap-y-1">
                      <Label className="text-muted-foreground">
                        Date Until
                      </Label>

                      <Controller
                        name={`educationLicensesCerts.juniorHigh.dateUntil`}
                        control={control}
                        render={({ field }) => {
                          return (
                            // <Input
                            //   type="date"
                            //   placeholder="Date Until"
                            //   {...field}
                            // />
                            <MonthPickerPopover
                              month={field.value}
                              setMonth={field.onChange}
                            />
                          );
                        }}
                      />
                      <p className="text-sm text-destructive">
                        {
                          profileForm.formState.errors.educationLicensesCerts
                            ?.juniorHigh?.dateUntil?.message
                        }
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {!showEducationLevels.showJuniorHigh &&
            !showEducationLevels.showPhd &&
            !showEducationLevels.showMasters &&
            !showEducationLevels.showBachelors &&
            !showEducationLevels.showVocational &&
            !showEducationLevels.showSeniorHigh &&
            !showEducationLevels.showAssociate && (
              <Separator className="my-4" />
            )}

          <div className="mb-2">
            <Label className="text-muted-foreground font-semibold text-lg">
              Licenses (optional)
            </Label>
          </div>
          {licenseFields.map((licenseField, index) => {
            return (
              <div
                key={index}
                className="grid grid-cols-2 gap-3 items-end mb-4 relative"
              >
                {index !== 0 ? ( // The "X" button will only appear to the added fields
                  <div
                    onClick={() => removeLicense(index)}
                    className={cn(
                      "absolute top-1  p-2 rounded hover:text-secondary-foreground hover:cursor-pointer",
                      profileForm.watch(
                        `educationLicensesCerts.licenses.${index}.selectedLicense`,
                      ) !== 0
                        ? "right-[47%]"
                        : "right-0",
                    )}
                  >
                    <X size={12} />
                  </div>
                ) : null}

                <div className="flex flex-col">
                  <Controller
                    name={`educationLicensesCerts.licenses.${index}.selectedLicense`}
                    control={control}
                    render={({ field }) => {
                      return (
                        <ComboBoxLicense
                          value={field.value}
                          selectedLicenses={profileForm
                            .watch(`educationLicensesCerts.licenses`)
                            .map((d) => d.selectedLicense)}
                          onSelectLicense={(id: number) => {
                            field.onChange(id);
                          }}
                        />
                      );
                    }}
                  />
                </div>

                {profileForm.watch(
                  `educationLicensesCerts.licenses.${index}.selectedLicense`,
                ) === 0 && (
                  <div className="flex flex-col gap-1 items-start">
                    <Controller
                      name={`educationLicensesCerts.licenses.${index}.otherLicense`}
                      control={control}
                      render={({ field }) => {
                        return (
                          // @ts-ignore
                          <Input
                            placeholder="If Others (Pls. Specify)"
                            type="text"
                            {...field}
                          />
                        );
                      }}
                    />
                  </div>
                )}
              </div>
            );
          })}

          <div className="flex justify-end mb-6">
            <Button
              size="sm"
              variant="outline"
              onClick={(e) => {
                e.preventDefault();
                addLicense({
                  applicantLicenseId: undefined,
                  selectedLicense: undefined,
                  otherLicense: undefined,
                });
              }}
            >
              <PlusCircleIcon className="text-muted-foreground" />
              Add more
            </Button>
          </div>

          <Separator className="my-4" />

          <div className="mb-2">
            <Label className="text-muted-foreground font-semibold text-lg">
              Certificates (optional)
            </Label>
          </div>
          {certificateFields.map((certificateField, index) => {
            return (
              <div
                key={index}
                className="grid grid-cols-2 gap-3 items-end mb-4 relative"
              >
                {index !== 0 ? ( // The "X" button will only appear to the added fields
                  <div
                    onClick={() => removeCertificate(index)}
                    className={cn(
                      "absolute top-1  p-2 rounded hover:text-secondary-foreground hover:cursor-pointer",
                      profileForm.watch(
                        `educationLicensesCerts.certificates.${index}.selectedCertificate`,
                      ) !== 0
                        ? "right-[47%]"
                        : "right-0",
                    )}
                  >
                    <X size={12} />
                  </div>
                ) : null}
                <div className="flex flex-col">
                  <Controller
                    name={`educationLicensesCerts.certificates.${index}.selectedCertificate`}
                    control={control}
                    render={({ field }) => {
                      return (
                        <ComboBoxCertificate
                          value={field.value}
                          selectedCertificates={profileForm
                            .watch(`educationLicensesCerts.certificates`)
                            .map((d) => d.selectedCertificate)}
                          onSelectCertificate={(id: number) => {
                            field.onChange(id);
                          }}
                        />
                      );
                    }}
                  />
                </div>

                {profileForm.watch(
                  `educationLicensesCerts.certificates.${index}.selectedCertificate`,
                ) === 0 && (
                  <div className="flex flex-col gap-1 items-start">
                    <Controller
                      name={`certificates.${index}.otherCertificate`}
                      render={({ field }) => {
                        return (
                          <Input
                            placeholder="If Others (Pls. Specify)"
                            type="text"
                            {...field}
                          />
                        );
                      }}
                    />
                  </div>
                )}
              </div>
            );
          })}

          <div className="flex justify-end mb-6">
            <Button
              size="sm"
              variant="outline"
              onClick={(e) => {
                e.preventDefault();
                addCertificate({
                  applicantCertificateId: undefined,
                  selectedCertificate: undefined,
                  otherCertificate: undefined,
                });
              }}
            >
              <PlusCircleIcon className="text-muted-foreground" />
              Add more
            </Button>
          </div>

          {/* <div className="flex justify-end items-center mt-8">
            <Button onClick={() => onNextPage()}>Next</Button>
          </div> */}

          {/* End of form */}
        </div>
      </ScrollArea>
      {actionType === "afterRegistration" ? (
        <div className="flex justify-between items-center gap-3 mt-8">
          <Button
            variant="outline"
            type="button"
            onClick={(e) => {
              e.preventDefault();
              onPrevPage();
            }}
          >
            Previous
          </Button>
          <Button
            onClick={(e) => {
              e.preventDefault();
              onNextPage();
            }}
            type="button"
          >
            Next
          </Button>
        </div>
      ) : (
        <div className="flex justify-end items-center gap-2 mt-8">
          {/* This will be changed in to cancel */}
          <Button
            variant="outline"
            onClick={(e) => {
              e.preventDefault();
              onCancelProfileUpdate();
            }}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={
              !profileForm.getFieldState("educationLicensesCerts").isDirty
            }
          >
            {isRefetching ? (
              <>
                Saving... <Spinner className="text-white" show={isRefetching} />
              </>
            ) : (
              "Save"
            )}
          </Button>
        </div>
      )}
    </>
  );
};

export default EducationFormDialog;
