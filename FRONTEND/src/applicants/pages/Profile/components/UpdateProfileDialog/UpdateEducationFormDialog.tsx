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
import { useEffect, useRef, useState } from "react";
import { PlusCircleIcon, X } from "lucide-react";
import ComboBoxLicense from "@/applicants/shared/ComboBox/ComboBoxLicense";
import ComboBoxCertificate from "@/applicants/shared/ComboBox/ComboBoxCertificate";
import { z } from "zod";
import {
  getApplicantEducationWithLicenseAndCerts,
  updateApplicantEducationWithLicenseAndCert,
} from "@/services/applicant/applicantProfileService";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Controller,
  FormProvider,
  useFieldArray,
  useForm,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { applicantApi } from "@/services/axiosInstance";
import {
  ApplicantEducationWithLicenseAndCertificate,
  CreateUpdateApplicantCertificateRequest,
  CreateUpdateApplicantEducationRequest,
  CreateUpdateApplicantLicenseRequest,
  UpdateApplicantEducationWithLicenseRequest,
} from "@/models/applicantModels/applicantProfile";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "sonner";
import { AxiosError } from "axios";
import { EducationAndLicenseSchema } from "@/applicants/shared/ProfileRegistrationFormDialog/ProfileFormSchema/ProfileFormSchema";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from "@/lib/utils";
import MonthPickerPopover from "@/components/ui/month-picker-popover";

type EducationFormValues = z.infer<typeof EducationAndLicenseSchema>;

type Props = {
  actionType: "afterRegistration" | "update"; // whether this modal is used after registration or for updating profile
  onSaveProfile: () => void; // This prop is used when updating profile
  onCancelProfileUpdate: () => void; // This prop is used when canceling profile update
  updateSection: "education" | "licenses" | "certificates";
};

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

const UpdateEducationFormDialog = ({
  actionType,
  onCancelProfileUpdate,
  onSaveProfile,
  updateSection,
}: Props) => {
  // Ref for education Section
  const educRef = useRef<HTMLDivElement>(null);
  // Ref for licences Section
  const licenseRef = useRef<HTMLDivElement>(null);
  // Ref for certificate Section
  const certRef = useRef<HTMLDivElement>(null);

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
  const form = useForm<EducationFormValues>({
    resolver: zodResolver(EducationAndLicenseSchema),
    defaultValues: educFormDefaultValues,
  });

  const { control } = form;

  const {
    fields: phdDegreeFields,
    append: addPhdDegree,
    remove: removePhdDegree,
  } = useFieldArray({ control, name: "phd" });

  const {
    fields: masterDegreeFields,
    append: addMasterDegree,
    remove: removeMasterDegree,
  } = useFieldArray({ control, name: "masters" });

  const {
    fields: bachelorDegreeFields,
    append: addBachelorDegree,
    remove: removeBachelorDegree,
  } = useFieldArray({ control, name: "bachelor" });

  const {
    fields: vocationalDegreeFields,
    append: addVocationalDegree,
    remove: removeVocationalDegree,
  } = useFieldArray({ control, name: "vocational" });

  const {
    fields: associateDegreeFields,
    append: addAssociateDegree,
    remove: removeAssociateDegree,
  } = useFieldArray({ control, name: "associate" });

  const {
    fields: licenseFields,
    append: addLicense,
    remove: removeLicense,
  } = useFieldArray({ control, name: "licenses" });

  const {
    fields: certificateFields,
    append: addCertificate,
    remove: removeCertificate,
  } = useFieldArray({ control, name: "certificates" });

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
    staleTime: Infinity,
  });

  // Fetch existing applicant education information
  const {
    data: applicantEducationsWithLicenseAndCerts,
    isLoading: isExistingDataLoading,
  } = useQuery({
    queryFn: getApplicantEducationWithLicenseAndCerts,
    queryKey: ["applicantEducations"],
    enabled: actionType === "update",
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 5,
  });

  const [isRefetching, setIsRefetching] = useState(false);

  useEffect(() => {
    if (applicantEducationsWithLicenseAndCerts && actionType === "update") {
      // We will populate the form fields here
      console.log(
        "Current Profile Education with License and Certs: ",
        applicantEducationsWithLicenseAndCerts,
      );

      form.reset(
        transformIntoFormSchema(applicantEducationsWithLicenseAndCerts),
      );
    }
  }, [applicantEducationsWithLicenseAndCerts]);
  const handleAddMoreClick = async (e: any) => {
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
    const highestEd = form.watch(`highestEducId`);

    // Set highest education level
    if (!highestEd || educationLevel > highestEd!)
      form.setValue("highestEducId", educationLevel);

    switch (educationLevel) {
      case 7:
        if (showPhd) {
          addPhdDegree({
            applicantEducId: undefined,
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
        form.setValue("seniorHigh", {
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
          toast.error("Cannot add more Junior High School education!");
          return;
        }
        form.setValue("juniorHigh", {
          applicantEducId: undefined,
          level: "Senior High",
          universityName: undefined,
          status: undefined,
          dateFrom: undefined,
          dateUntil: undefined,
        });
        setShowEducationLevels((prev) => {
          return { ...prev, showJuniorHigh: true };
        });
        return;
      default:
        return;
    }
  };
  // Transforms the fetched existing data into the shape of the form schema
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
    console.log("phd", phD);

    if (
      actionType === "update" &&
      existingEducationWithLicenseAndCerts !== undefined
    ) {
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

      const toFormSchema: EducationFormValues = {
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
            : form.getValues("licenses"),
        certificates:
          existingApplicantCerts.length > 0
            ? existingApplicantCerts
            : form.getValues("certificates"),
      };

      console.log("Transformed into form schema: ", toFormSchema);
      return toFormSchema;
    }
  };

  useEffect(() => {
    if (!educRef.current || !licenseRef.current || !certRef.current) return;
    switch (updateSection) {
      case "education":
        educRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        break;
      case "licenses":
        licenseRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
        break;
      case "certificates":
        certRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        break;
      default:
        return;
    }
  }, [educRef.current, licenseRef.current, certRef.current]);

  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: updateApplicantEducationWithLicenseAndCert,
    onSuccess: async (response) => {
      setIsRefetching(true);
      // Invalidate applicantProfile query
      await queryClient.invalidateQueries({
        queryKey: ["applicantProfile"],
      });

      // Invalidate applicantEducations query
      await queryClient.invalidateQueries({
        queryKey: ["applicantEducations"],
      });

      // Refetch
      // await queryClient.refetchQueries({
      //   queryKey: ["applicantProfile"] as const,
      // });

      setIsRefetching(false);
      toast.success(response.message);
      onSaveProfile();
    },
    onError: (error: AxiosError<{ message: string }>) => {
      if (error.response?.status == 400) {
        toast.warning(error.response?.data.message);
      } else if (error.response?.status == 500) {
        toast.error(error.response?.data.message);
      } else {
        toast.error(error.response);
      }
    },
  });

  const handleSubmitEducationForm = (data: EducationFormValues) => {
    console.log("form data: ", data);
    // Holds applicant education to be posted
    const educationToUpdate: CreateUpdateApplicantEducationRequest[] = [];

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
          dateFrom: new Date(educ.dateFrom + "UTC"),
          dateUntil: new Date(educ.dateUntil + "UTC"),
        };

        educationToUpdate.push(updatedPhD);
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
          dateFrom: new Date(educ.dateFrom + "UTC"),
          dateUntil: new Date(educ.dateUntil + "UTC"),
        };

        educationToUpdate.push(updatedMasteral);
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
          dateFrom: new Date(educ.dateFrom + "UTC"),
          dateUntil: new Date(educ.dateUntil + "UTC"),
        };

        educationToUpdate.push(updatedBachelor);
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
          dateFrom: new Date(educ.dateFrom + "UTC"),
          dateUntil: new Date(educ.dateUntil + "UTC"),
        };

        educationToUpdate.push(updatedVocational);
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
          level: educ.level, // Associate
          course: educ.course,
          major: educ.specialization,
          university: educ.universityName,
          status: educ.status,
          dateFrom: new Date(educ.dateFrom + "UTC"),
          dateUntil: new Date(educ.dateUntil + "UTC"),
        };

        educationToUpdate.push(updatedAssociate);
      });
    }

    // Check if Senior highschool field is provided
    if (data?.seniorHigh?.universityName != undefined) {
      const updatedSeniorHighEduc: CreateUpdateApplicantEducationRequest = {
        id: data.seniorHigh.applicantEducId,
        highestEducId: data.highestEducId!,
        level: data.seniorHigh.level, // Senior High
        university: data.seniorHigh.universityName,
        status: data.seniorHigh.status,
        dateFrom: new Date(data.seniorHigh.dateFrom + "UTC"),
        dateUntil: new Date(data.seniorHigh.dateUntil + "UTC"),
      };

      educationToUpdate.push(updatedSeniorHighEduc);
    }

    // Check if junior highschool field is provided
    if (data?.juniorHigh?.universityName != undefined) {
      const updatedJuniorHighEduc: CreateUpdateApplicantEducationRequest = {
        id: data.juniorHigh.applicantEducId,
        highestEducId: data.highestEducId!,
        level: data.juniorHigh.level, // Junior High
        university: data.juniorHigh.universityName,
        status: data.juniorHigh.status,
        highestYearLevel: data.juniorHigh.yearLevel,
        dateFrom: new Date(data.juniorHigh.dateFrom + "UTC"),
        dateUntil: new Date(data.juniorHigh.dateUntil + "UTC"),
      };

      educationToUpdate.push(updatedJuniorHighEduc);
    }

    // Holds applicant licenses to be updated
    const licensesToUpdate: CreateUpdateApplicantLicenseRequest[] = [];

    // Check if licenses is also provided
    if (
      data.licenses.length > 0 &&
      (data.licenses[0].selectedLicense != undefined ||
        !!data.licenses[0].otherLicense)
    ) {
      data.licenses.forEach((license) => {
        // if the "Other" license field is provided, this will be saved
        if (license.otherLicense != undefined) {
          licensesToUpdate.push({
            id: license.applicantLicenseId,
            licenseId: license.selectedLicense, // the selected license ID
            otherLicense: license.otherLicense,
          });
        } else {
          // Push the one with selected license
          licensesToUpdate.push({
            id: license.applicantLicenseId,
            licenseId: license.selectedLicense, // the selected license ID
          });
        }
      });
    }

    // Holds applicant certificates to be updated
    const certificatesToUpdate: CreateUpdateApplicantCertificateRequest[] = [];
    // Check if certificates are also provided
    if (
      data.certificates.length > 0 &&
      (data.certificates[0].selectedCertificate != undefined ||
        !!data.certificates[0].otherCertificate)
    ) {
      data.certificates.forEach((certificate) => {
        // if the "Other" certificate field is provided, this will be saved
        if (certificate.otherCertificate != undefined) {
          certificatesToUpdate.push({
            id: certificate.applicantCertificateId,
            otherCertificate: certificate.otherCertificate,
            certificateId: certificate.selectedCertificate, // the selected certificate ID
          });
        } else {
          // Push the one with selected certificate
          certificatesToUpdate.push({
            id: certificate.applicantCertificateId,
            certificateId: certificate.selectedCertificate, // the selected certificate ID
          });
        }
      });
    }

    // Once all transformations are done, transform them into UpdateApplicantEducationwithLicense Request

    const updatedApplicantEducationWithLicenseRequest: UpdateApplicantEducationWithLicenseRequest =
      {
        updatedApplicantEducations: educationToUpdate,
        updatedLicenses: licensesToUpdate.filter(
          (li) => li.licenseId || !!li.otherLicense,
        ),
        updatedCertificates: certificatesToUpdate.filter(
          (cert) => cert.certificateId || !!cert.otherCertificate,
        ),
      };

    // Call the mutation function to make API request
    console.log("Ready to post: ", updatedApplicantEducationWithLicenseRequest);

    toast.promise(
      mutation.mutateAsync(updatedApplicantEducationWithLicenseRequest),
      {
        loading: "Updating Education...",
      },
    );
  };

  if (isExistingDataLoading && actionType == "update") {
    return <p>"Loading..."</p>;
  }

  // console.log(educAttainmentOptions);

  return (
    <>
      <div className="">
        <DialogTitle className="text-center flex justify-center items-center gap-3 text-2xl font-bold">
          Education, Licenses, and Certificates
        </DialogTitle>
      </div>
      <ScrollArea
        className="h-[calc(100vh-270px)] mt-4 pr-6 pb-6"
        viewportRef={null}
      >
        <FormProvider {...form}>
          <form
            onSubmit={form.handleSubmit(
              (data) => {
                handleSubmitEducationForm(data);
              },
              (errors) => console.log(errors),
            )}
            className="px-2"
          >
            <div className="mb-8">
              <div className="mb-4">
                {/* <CardDescription className="text-lg font-semibold">
              Highest Educational Attainment
            </CardDescription> */}

                <div className="flex flex-col gap-2 md:w-[50%]" ref={educRef}>
                  <Label className="text-muted-foreground ">
                    Educational Attainment
                  </Label>

                  {/* <Controller */}
                  {/*   name={`highestEducId`} */}
                  {/*   control={control} */}
                  {/*   render={({ field }) => { */}
                  {/*     return ( */}
                  {/*       <Select */}
                  {/*         value={field.value?.toString()} */}
                  {/*         onValueChange={(value) => */}
                  {/*           field.onChange(parseInt(value)) */}
                  {/*         } */}
                  {/*       > */}
                  {/*         <SelectTrigger> */}
                  {/*           <SelectValue placeholder="Select your attainment..." /> */}
                  {/*         </SelectTrigger> */}
                  {/*         <SelectContent> */}
                  {/*           <SelectGroup> */}
                  {/*             <SelectLabel>Degree</SelectLabel> */}
                  {/*             {educAttainmentOptions?.length && */}
                  {/*               educAttainmentOptions.map( */}
                  {/*                 (educAttainmentOption, index) => { */}
                  {/*                   return ( */}
                  {/*                     <SelectItem */}
                  {/*                       key={index} */}
                  {/*                       value={educAttainmentOption.id.toString()} */}
                  {/*                     > */}
                  {/*                       {educAttainmentOption.name} */}
                  {/*                     </SelectItem> */}
                  {/*                   ); */}
                  {/*                 }, */}
                  {/*               )} */}
                  {/*           </SelectGroup> */}
                  {/*         </SelectContent> */}
                  {/*       </Select> */}
                  {/*     ); */}
                  {/*   }} */}
                  {/* /> */}
                  <div className="flex gap-2">
                    <Select
                      value={educationLevel?.toString()}
                      onValueChange={(value) =>
                        setEducationLevel(Number(value))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select your attainment..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectLabel>Degree</SelectLabel>
                          {educAttainmentOptions?.length &&
                            educAttainmentOptions.map(
                              (educAttainmentOption, index) => {
                                return (
                                  <SelectItem
                                    key={index}
                                    value={educAttainmentOption.id.toString()}
                                  >
                                    {educAttainmentOption.name}
                                  </SelectItem>
                                );
                              },
                            )}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                    <div className="flex justify-end mb-6">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={handleAddMoreClick}
                      >
                        <PlusCircleIcon className="text-muted-foreground" />
                        Add more
                      </Button>
                    </div>
                  </div>
                  <p className="text-sm text-destructive">
                    {form.formState.errors?.highestEducId?.message}
                  </p>
                </div>
              </div>

              {/* <Separator className="my-4" /> */}

              {showEducationLevels.showPhd && phdDegreeFields.length !== 0 ? (
                <>
                  {phdDegreeFields.map((phdDegree, index) => {
                    return (
                      <div className="mb-6" key={phdDegree.id}>
                        <Label className="text-muted-foreground font-semibold text-lg ">
                          PhD
                        </Label>

                        <Card className="mt-3 relative">
                          <div
                            className="cursor-pointer p-2 rounded hover:bg-secondary bg-secondary text-secondary-foreground absolute top-2 right-2"
                            onClick={() => {
                              removePhdDegree(index);
                            }}
                          >
                            <X size={12} />
                          </div>

                          <CardContent className="pt-6">
                            <div className="grid md:grid-cols-2 gap-3 mb-3">
                              <div className="flex flex-col gap-y-1">
                                <Label className="text-muted-foreground">
                                  Program/Discipline
                                </Label>
                                <Controller
                                  name={`phd.${index}.course`}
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
                                    form.formState.errors.phd?.[index]?.course
                                      ?.message
                                  }
                                </p>
                              </div>
                              <div className="flex flex-col gap-y-1">
                                <Label className="text-muted-foreground">
                                  Specialization/Focus Area (Optional)
                                </Label>

                                <Controller
                                  name={`phd.${index}.specialization`}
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
                                    form.formState.errors.phd?.[index]
                                      ?.specialization?.message
                                  }
                                </p>
                              </div>
                            </div>

                            <div className="grid md:grid-cols-2 gap-3 mb-3">
                              <div className="flex flex-col gap-y-1">
                                <Label className="text-muted-foreground">
                                  School Name
                                </Label>

                                <Controller
                                  name={`phd.${index}.universityName`}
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
                                    form.formState.errors.phd?.[index]
                                      ?.universityName?.message
                                  }
                                </p>
                              </div>

                              <div className="flex flex-col gap-y-1">
                                <Label className="text-muted-foreground ">
                                  Status
                                </Label>
                                <Controller
                                  name={`phd.${index}.status`}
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
                                    form.formState.errors.phd?.[index]?.status
                                      ?.message
                                  }
                                </p>
                              </div>
                            </div>

                            <div className="grid md:grid-cols-2 mb-3 gap-3">
                              <div className="flex flex-col gap-y-1">
                                <Label className="text-muted-foreground ">
                                  Date From
                                </Label>
                                <Controller
                                  name={`phd.${index}.dateFrom`}
                                  control={control}
                                  render={({ field }) => {
                                    return (
                                      <MonthPickerPopover
                                        month={field.value}
                                        setMonth={(e: any) => {
                                          field.onChange(e);
                                        }}
                                        {...field}
                                      />
                                    );
                                  }}
                                />
                                <p className="text-sm text-destructive">
                                  {
                                    form.formState.errors.phd?.[index]?.dateFrom
                                      ?.message
                                  }
                                </p>
                              </div>

                              <div className="flex flex-col gap-y-1">
                                <Label className="text-muted-foreground ">
                                  Date Until
                                </Label>
                                <Controller
                                  name={`phd.${index}.dateUntil`}
                                  control={control}
                                  render={({ field }) => {
                                    return (
                                      <MonthPickerPopover
                                        month={field.value}
                                        setMonth={(e: any) => {
                                          field.onChange(e);
                                        }}
                                        {...field}
                                      />
                                    );
                                  }}
                                />{" "}
                                <p className="text-sm text-destructive">
                                  {
                                    form.formState.errors.phd?.[index]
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

              {showEducationLevels.showMasters && (
                <>
                  {/* Master's Degree */}
                  {masterDegreeFields.map((masterDegree, index) => {
                    return (
                      <div key={masterDegree.id} className="mb-6">
                        <Label className="text-muted-foreground font-semibold text-lg ">
                          Master's Degree
                        </Label>

                        <Card className="mt-3 relative">
                          <div
                            className="cursor-pointer p-2 rounded hover:bg-secondary bg-secondary text-secondary-foreground absolute top-2 right-2"
                            onClick={() => {
                              removeMasterDegree(index);
                            }}
                          >
                            <X size={12} />
                          </div>

                          <CardContent className="pt-6 ">
                            <div className="grid md:grid-cols-2 gap-3  mb-3">
                              <div className="flex flex-col gap-y-1">
                                <Label className="text-muted-foreground">
                                  Course
                                </Label>
                                <Controller
                                  name={`masters.${index}.course`}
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
                                    form.formState.errors.masters?.[index]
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
                                  name={`masters.${index}.specialization`}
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
                                    form.formState.errors.masters?.[index]
                                      ?.specialization?.message
                                  }
                                </p>
                              </div>
                            </div>

                            <div className="grid md:grid-cols-2 gap-3 mb-3">
                              <div className="flex flex-col gap-y-1">
                                <Label className="text-muted-foreground">
                                  School Name
                                </Label>

                                <Controller
                                  name={`masters.${index}.universityName`}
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
                                    form.formState.errors.masters?.[index]
                                      ?.universityName?.message
                                  }
                                </p>
                              </div>

                              <div className="flex flex-col gap-y-1">
                                <Label className="text-muted-foreground ">
                                  Status
                                </Label>

                                <Controller
                                  name={`masters.${index}.status`}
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
                                    form.formState.errors.masters?.[index]
                                      ?.status?.message
                                  }
                                </p>
                              </div>
                            </div>

                            <div className="grid md:grid-cols-2  gap-3">
                              <div className="flex flex-col gap-y-1">
                                <Label className="text-muted-foreground ">
                                  Date From
                                </Label>
                                <Controller
                                  name={`masters.${index}.dateFrom`}
                                  control={control}
                                  render={({ field }) => {
                                    return (
                                      <MonthPickerPopover
                                        month={field.value}
                                        setMonth={(e: any) => {
                                          field.onChange(e);
                                        }}
                                        {...field}
                                      />
                                    );
                                  }}
                                />
                                <p className="text-sm text-destructive">
                                  {
                                    form.formState.errors.masters?.[index]
                                      ?.dateFrom?.message
                                  }
                                </p>
                              </div>

                              <div className="flex flex-col gap-y-1">
                                <Label className="text-muted-foreground ">
                                  Date Until
                                </Label>
                                <Controller
                                  name={`masters.${index}.dateUntil`}
                                  control={control}
                                  render={({ field }) => {
                                    return (
                                      <MonthPickerPopover
                                        month={field.value}
                                        setMonth={(e: any) => {
                                          field.onChange(e);
                                        }}
                                        {...field}
                                      />
                                    );
                                  }}
                                />
                                <p className="text-sm text-destructive">
                                  {
                                    form.formState.errors.masters?.[index]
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

              {showEducationLevels.showBachelors && (
                <>
                  {bachelorDegreeFields.map((bachelorDegree, index) => {
                    return (
                      <div key={bachelorDegree.id} className="mb-6">
                        <Label className="text-muted-foreground font-semibold text-lg ">
                          Bachelor's Degree
                        </Label>

                        <Card className="mt-3 relative">
                          <div
                            className="cursor-pointer p-2 rounded hover:bg-secondary bg-secondary text-secondary-foreground absolute top-2 right-2"
                            onClick={() => {
                              removeBachelorDegree(index);
                            }}
                          >
                            <X size={12} />
                          </div>

                          <CardContent className="pt-6 ">
                            <div className="grid md:grid-cols-2 gap-3 mb-3">
                              <div className="flex flex-col gap-y-1">
                                <Label className="text-muted-foreground">
                                  Course
                                </Label>

                                <Controller
                                  name={`bachelor.${index}.course`}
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
                                    form.formState.errors.bachelor?.[index]
                                      ?.course?.message
                                  }
                                </p>
                              </div>
                              <div className="flex flex-col gap-y-1">
                                <Label className="text-muted-foreground">
                                  Major in
                                </Label>

                                <Controller
                                  name={`bachelor.${index}.specialization`}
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
                                    form.formState.errors.bachelor?.[index]
                                      ?.specialization?.message
                                  }
                                </p>
                              </div>
                            </div>

                            <div className="grid md:grid-cols-2 gap-3 mb-3">
                              <div className="flex flex-col gap-y-1">
                                <Label className="text-muted-foreground">
                                  School Name
                                </Label>

                                <Controller
                                  name={`bachelor.${index}.universityName`}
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
                                    form.formState.errors.bachelor?.[index]
                                      ?.universityName?.message
                                  }
                                </p>
                              </div>

                              <div className="flex flex-col gap-y-1">
                                <Label className="text-muted-foreground">
                                  Status
                                </Label>

                                <Controller
                                  name={`bachelor.${index}.status`}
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
                                    form.formState.errors.bachelor?.[index]
                                      ?.status?.message
                                  }
                                </p>
                              </div>
                            </div>

                            <div className="grid md:grid-cols-2  mb-3 gap-3">
                              <div className="flex flex-col gap-y-1">
                                <Label className="text-muted-foreground ">
                                  Date From
                                </Label>
                                <Controller
                                  name={`bachelor.${index}.dateFrom`}
                                  render={({ field }) => {
                                    return (
                                      <MonthPickerPopover
                                        month={field.value}
                                        setMonth={(e: any) => {
                                          field.onChange(e);
                                        }}
                                        {...field}
                                      />
                                    );
                                  }}
                                />

                                <p className="text-sm text-destructive">
                                  {
                                    form.formState.errors.bachelor?.[index]
                                      ?.dateFrom?.message
                                  }
                                </p>
                              </div>

                              <div className="flex flex-col gap-y-1">
                                <Label className="text-muted-foreground ">
                                  Date Until
                                </Label>
                                <Controller
                                  name={`bachelor.${index}.dateUntil`}
                                  render={({ field }) => {
                                    return (
                                      <MonthPickerPopover
                                        month={field.value}
                                        setMonth={(e: any) => {
                                          field.onChange(e);
                                        }}
                                        {...field}
                                      />
                                    );
                                  }}
                                />

                                <p className="text-sm text-destructive">
                                  {
                                    form.formState.errors.bachelor?.[index]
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

              {showEducationLevels.showVocational && (
                <div className="mb-4">
                  <Accordion
                    type="single"
                    collapsible
                    className="w-full"
                    defaultValue={
                      vocationalDegreeFields[0]?.course?.length
                        ? "item-1"
                        : undefined
                    }
                  >
                    <AccordionItem value="item-1">
                      <AccordionTrigger>
                        <Label className="text-muted-foreground font-semibold text-lg ">
                          Vocational Degree (optional)
                        </Label>
                      </AccordionTrigger>
                      <AccordionContent>
                        {vocationalDegreeFields.map(
                          (vocationalDegree, index) => {
                            return (
                              <div key={vocationalDegree.id} className="mb-6">
                                <Card className="mt-3 relative">
                                  <div
                                    className="cursor-pointer p-2 rounded hover:bg-secondary bg-secondary text-secondary-foreground absolute top-2 right-2"
                                    onClick={() => {
                                      removeVocationalDegree(index);
                                    }}
                                  >
                                    <X size={12} />
                                  </div>

                                  <CardContent className="pt-6 ">
                                    <div className="grid md:grid-cols-2 gap-3 mb-3">
                                      <div className="flex flex-col gap-y-1">
                                        <Label className="text-muted-foreground">
                                          Course
                                        </Label>

                                        <Controller
                                          name={`vocational.${index}.level`}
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
                                          name={`vocational.${index}.course`}
                                          control={control}
                                          render={({ field }) => {
                                            return (
                                              <Input
                                                type="text"
                                                placeholder="(e.g) B.S. Computer Science, B.S. Business Administration"
                                                value={field.value}
                                                onChange={(e) => {
                                                  field.onChange(e);
                                                  if (
                                                    field.value?.length == 0
                                                  ) {
                                                    form.setValue(
                                                      `vocational.${index}.level`,
                                                      undefined,
                                                    );
                                                  } else {
                                                    form.setValue(
                                                      `vocational.${index}.level`,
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
                                            form.formState.errors.vocational?.[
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
                                          name={`vocational.${index}.specialization`}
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
                                            form.formState.errors.vocational?.[
                                              index
                                            ]?.specialization?.message
                                          }
                                        </p>
                                      </div>
                                    </div>

                                    <div className="grid md:grid-cols-2  gap-3 mb-3">
                                      <div className="flex flex-col gap-y-1">
                                        <Label className="text-muted-foreground">
                                          School Name
                                        </Label>

                                        <Controller
                                          name={`vocational.${index}.universityName`}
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
                                            form.formState.errors.vocational?.[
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
                                          name={`vocational.${index}.status`}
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
                                            form.formState.errors.vocational?.[
                                              index
                                            ]?.status?.message
                                          }
                                        </p>
                                      </div>
                                    </div>

                                    <div className="grid md:grid-cols-2 gap-3 mb-3 ">
                                      <div className="flex flex-col gap-y-1">
                                        <Label className="text-muted-foreground ">
                                          Date From
                                        </Label>
                                        <Controller
                                          name={`vocational.${index}.dateFrom`}
                                          render={({ field }) => {
                                            return (
                                              <MonthPickerPopover
                                                month={field.value}
                                                setMonth={(e: any) => {
                                                  field.onChange(e);
                                                }}
                                                {...field}
                                              />
                                            );
                                          }}
                                        />
                                        <p className="text-sm text-destructive">
                                          {
                                            form.formState.errors.vocational?.[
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
                                          name={`vocational.${index}.dateUntil`}
                                          render={({ field }) => {
                                            return (
                                              <MonthPickerPopover
                                                month={field.value}
                                                setMonth={(e: any) => {
                                                  field.onChange(e);
                                                }}
                                                {...field}
                                              />
                                            );
                                          }}
                                        />
                                        <p className="text-sm text-destructive">
                                          {
                                            form.formState.errors.vocational?.[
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
                          },
                        )}
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                </div>
              )}

              {showEducationLevels.showAssociate && (
                <div className="mb-4">
                  <Accordion
                    type="single"
                    collapsible
                    className="w-full"
                    defaultValue={
                      associateDegreeFields[0]?.course?.length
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
                        {associateDegreeFields.map((associateDegree, index) => {
                          return (
                            <div key={associateDegree.id} className="mb-6">
                              <Card className="mt-3 relative">
                                <div
                                  className="cursor-pointer p-2 rounded hover:bg-secondary bg-secondary text-secondary-foreground absolute top-2 right-2"
                                  onClick={() => {
                                    removeAssociateDegree(index);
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
                                        name={`associate.${index}.level`}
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
                                        name={`associate.${index}.course`}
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
                                                  form.setValue(
                                                    `associate.${index}.level`,
                                                    undefined,
                                                  );
                                                } else {
                                                  form.setValue(
                                                    `associate.${index}.level`,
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
                                          form.formState.errors.associate?.[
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
                                        name={`associate.${index}.specialization`}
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
                                          form.formState.errors.associate?.[
                                            index
                                          ]?.specialization?.message
                                        }
                                      </p>
                                    </div>
                                  </div>

                                  <div className="grid md:grid-cols-2 gap-3 mb-3">
                                    <div className="flex flex-col gap-y-1">
                                      <Label className="text-muted-foreground">
                                        School Name
                                      </Label>

                                      <Controller
                                        name={`associate.${index}.universityName`}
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
                                          form.formState.errors.associate?.[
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
                                        name={`associate.${index}.status`}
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
                                          form.formState.errors.associate?.[
                                            index
                                          ]?.status?.message
                                        }
                                      </p>
                                    </div>
                                  </div>

                                  <div className="grid md:grid-cols-2 gap-3 mb-3">
                                    <div className="flex flex-col gap-y-1">
                                      <Label className="text-muted-foreground ">
                                        Date From
                                      </Label>
                                      <Controller
                                        name={`associate.${index}.dateFrom`}
                                        render={({ field }) => {
                                          return (
                                            <MonthPickerPopover
                                              month={field.value}
                                              setMonth={(e: any) => {
                                                field.onChange(e);
                                              }}
                                              {...field}
                                            />
                                          );
                                        }}
                                      />
                                      <p className="text-sm text-destructive">
                                        {
                                          form.formState.errors.associate?.[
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
                                        name={`associate.${index}.dateUntil`}
                                        render={({ field }) => {
                                          return (
                                            <MonthPickerPopover
                                              month={field.value}
                                              setMonth={(e: any) => {
                                                field.onChange(e);
                                              }}
                                              {...field}
                                            />
                                          );
                                        }}
                                      />
                                      <p className="text-sm text-destructive">
                                        {
                                          form.formState.errors.associate?.[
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

              {showEducationLevels.showSeniorHigh && (
                <div className="mb-6">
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
                        form.setValue("seniorHigh", undefined);
                        // form.unregister("seniorHigh");
                      }}
                    >
                      <X size={12} />
                    </div>
                    <CardContent className="pt-6 ">
                      <div className="grid md:grid-cols-2 gap-3 mb-3">
                        <div className="flex flex-col gap-y-1">
                          <Label className="text-muted-foreground">
                            School Name:{" "}
                          </Label>

                          <Controller
                            name={`seniorHigh.level`}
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
                            name={`seniorHigh.universityName`}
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
                              form.formState.errors.seniorHigh?.universityName
                                ?.message
                            }
                          </p>
                        </div>

                        <div className="flex flex-col gap-y-1">
                          <Label className="text-muted-foreground ">
                            Status
                          </Label>

                          <Controller
                            name={`seniorHigh.status`}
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
                            {form.formState.errors.seniorHigh?.status?.message}
                          </p>
                        </div>
                      </div>

                      {/* <div className="grid grid-cols-2 gap-3 mb-3"></div> */}

                      <div className="grid md:grid-cols-2 gap-3 mb-6">
                        <div className="flex flex-col gap-y-1">
                          <Label className="text-muted-foreground ">
                            Date From
                          </Label>

                          <Controller
                            name={`seniorHigh.dateFrom`}
                            control={control}
                            render={({ field }) => {
                              return (
                                <MonthPickerPopover
                                  month={field.value}
                                  setMonth={(e: any) => {
                                    field.onChange(e);
                                  }}
                                  {...field}
                                />
                              );
                            }}
                          />
                          <p className="text-sm text-destructive">
                            {
                              form.formState.errors.seniorHigh?.dateFrom
                                ?.message
                            }
                          </p>
                        </div>

                        <div className="flex flex-col gap-y-1">
                          <Label className="text-muted-foreground ">
                            Date Until
                          </Label>
                          <Controller
                            name={`seniorHigh.dateUntil`}
                            control={control}
                            render={({ field }) => {
                              return (
                                <MonthPickerPopover
                                  month={field.value}
                                  setMonth={(e: any) => {
                                    field.onChange(e);
                                  }}
                                  {...field}
                                />
                              );
                            }}
                          />
                          <p className="text-sm text-destructive">
                            {
                              form.formState.errors.seniorHigh?.dateUntil
                                ?.message
                            }
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}

              {showEducationLevels.showJuniorHigh && (
                <div className="mb-6">
                  <Label className="text-muted-foreground font-semibold text-lg ">
                    Junior High School/High School
                  </Label>

                  <Card className="mt-3 relative">
                    <div
                      className="cursor-pointer p-2 rounded hover:bg-secondary bg-secondary text-secondary-foreground absolute top-2 right-2"
                      onClick={() => {
                        setShowEducationLevels((prev) => ({
                          ...prev,
                          showJuniorHigh: false,
                        }));
                        form.setValue("juniorHigh", undefined);
                      }}
                    >
                      <X size={12} />
                    </div>
                    <CardContent className="pt-6 ">
                      <div className="grid md:grid-cols-2 gap-3 mb-3">
                        <div className="flex flex-col gap-y-1">
                          <Label className="text-muted-foreground">
                            School Name:{" "}
                          </Label>

                          <Controller
                            name={`juniorHigh.level`}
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
                            name={`juniorHigh.universityName`}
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
                              form.formState.errors?.juniorHigh?.universityName
                                ?.message
                            }
                          </p>
                        </div>

                        <div className="flex flex-col gap-y-1">
                          <Label className="text-muted-foreground">
                            Year Level:{" "}
                          </Label>

                          <Controller
                            name={`juniorHigh.yearLevel`}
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
                              form.formState.errors?.juniorHigh?.yearLevel
                                ?.message
                            }
                          </p>
                        </div>
                      </div>

                      <div className="grid md:grid-cols-2 gap-3  mb-3">
                        <div className="flex flex-col gap-y-1">
                          <Label className="text-muted-foreground ">
                            Status
                          </Label>

                          <Controller
                            name={`juniorHigh.status`}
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
                            {form.formState.errors?.juniorHigh?.status?.message}
                          </p>
                        </div>
                      </div>

                      <div className="grid md:grid-cols-2  mb-6 gap-3">
                        <div className="flex flex-col gap-y-1">
                          <Label className="text-muted-foreground ">
                            Date From
                          </Label>
                          <Controller
                            name={`juniorHigh.dateFrom`}
                            control={control}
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
                              form.formState.errors?.juniorHigh?.dateFrom
                                ?.message
                            }
                          </p>
                        </div>

                        <div className="flex flex-col gap-y-1">
                          <Label className="text-muted-foreground">
                            Date Until
                          </Label>

                          <Controller
                            name={`juniorHigh.dateUntil`}
                            control={control}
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
                              form.formState.errors?.juniorHigh?.dateUntil
                                ?.message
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

              <div className="mb-2" ref={licenseRef}>
                <Label className="text-muted-foreground font-semibold text-lg">
                  Licenses (optional)
                </Label>
              </div>
              {licenseFields.map((licenseField, index) => {
                return (
                  <div
                    key={licenseField.id}
                    className="grid md:grid-cols-2 grid-cols-1 gap-3 items-end mb-4 relative"
                  >
                    {index !== 0 ? ( // The "X" button will only appear to the added fields
                      <div
                        onClick={() => removeLicense(index)}
                        className={cn(
                          "absolute top-1  p-2 rounded hover:text-secondary-foreground hover:cursor-pointer",
                          form.watch(`licenses.${index}.selectedLicense`) !== 0
                            ? "right-[47%]"
                            : "right-0",
                        )}
                      >
                        <X size={12} />
                      </div>
                    ) : null}

                    <div className="flex flex-col">
                      <Controller
                        name={`licenses.${index}.selectedLicense`}
                        control={control}
                        render={({ field }) => {
                          return (
                            <ComboBoxLicense
                              value={field.value}
                              selectedLicenses={form
                                .watch(`licenses`)
                                .map((d) => d.selectedLicense)}
                              onSelectLicense={(id: number) => {
                                field.onChange(id);
                              }}
                            />
                          );
                        }}
                      />
                    </div>

                    {form.watch(`licenses.${index}.selectedLicense`) === 0 && (
                      <div className="flex flex-col gap-1 items-start">
                        <Controller
                          name={`licenses.${index}.otherLicense`}
                          control={control}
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

              {/* <div className="flex justify-end items-center mt-8">
            <Button onClick={() => onNextPage()}>Next</Button>
          </div> */}
              <div className="mb-2" ref={certRef}>
                <Label className="text-muted-foreground font-semibold text-lg">
                  Certificates (optional)
                </Label>
              </div>
              {certificateFields.map((certificateField, index) => {
                return (
                  <div
                    key={certificateField.id}
                    className="grid md:grid-cols-2 grid-cols-1 gap-3 items-end mb-4 relative"
                  >
                    {index !== 0 ? ( // The "X" button will only appear to the added fields
                      <div
                        onClick={() => removeCertificate(index)}
                        className={cn(
                          "absolute top-1  p-2 rounded hover:text-secondary-foreground hover:cursor-pointer",
                          form.watch(
                            `certificates.${index}.selectedCertificate`,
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
                        name={`certificates.${index}.selectedCertificate`}
                        control={control}
                        render={({ field }) => {
                          return (
                            <ComboBoxCertificate
                              value={field.value}
                              selectedCertificates={form
                                .watch(`certificates`)
                                .map((d) => d.selectedCertificate)}
                              onSelectCertificate={(id: number) => {
                                console.log(id);
                                field.onChange(id);
                              }}
                            />
                          );
                        }}
                      />
                    </div>

                    {form.watch(`certificates.${index}.selectedCertificate`) ===
                      0 && (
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
                  disabled={mutation.isPending || !form.formState.isDirty}
                >
                  {mutation.isPending ? (
                    <>
                      Saving...{" "}
                      <Spinner
                        className="text-white"
                        show={mutation.isPending}
                      />
                    </>
                  ) : (
                    "Save"
                  )}
                </Button>
              </div>

              {/* End of form */}
            </div>
          </form>
        </FormProvider>
      </ScrollArea>
    </>
  );
};

export default UpdateEducationFormDialog;
