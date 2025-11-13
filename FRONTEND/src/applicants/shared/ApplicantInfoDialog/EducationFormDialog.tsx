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
import { EducationAndLicenseSchema } from "../ProfileRegistrationFormDialog/ProfileFormSchema/ProfileFormSchema";

// z.preprocess((val) => {
//       const parsed = parseFloat(val as string); // Convert to number
//       return isNaN(parsed) ? undefined : parsed; // Handle invalid numbers
//     }, z.number({ message: "Please specify the rating." }).min(0).max(10, "Rating must be between 0 and 10.")),

// const EducationAndLicenseSchema = z.object({
//   highestEducId: z.preprocess((val) => {
//     const parsed = parseFloat(val as string);
//     return isNaN(parsed) ? undefined : parsed;
//   }, z.number({ message: "Please select" })),
//   phd: z.array(
//     z.object({
//       applicantEducId: z.number().optional(),
//       level: z.string().default("PhD").optional(),
//       course: z
//         .string()
//         .min(1, "Please enter the course of your study")
//         .optional(),
//       specialization: z
//         .string()
//         .min(1, "Please enter your specialization")
//         .optional(),
//       universityName: z
//         .string()
//         .min(1, "Please enter the name of your university")
//         .optional(),
//       status: z.string().min(1, "Please enter the status").optional(),
//       dateFrom: z.string().optional(),
//       dateUntil: z.string().optional(),
//     })
//   ),
//   masters: z.array(
//     z.object({
//       applicantEducId: z.number().optional(),
//       level: z.string().default("Masteral").optional(),
//       course: z.string().min(1, "Please enter your course of study").optional(),
//       specialization: z.string().optional().optional(),
//       universityName: z
//         .string()
//         .min(1, "Please enter the name of your university")
//         .optional(),
//       status: z.string().min(1, "Please enter the status").optional(),
//       dateFrom: z.string().optional(),
//       dateUntil: z.string().optional(),
//     })
//   ),
//   bachelor: z.array(
//     z.object({
//       applicantEducId: z.number().optional(),
//       level: z.string().default("Bachelor").optional(),
//       course: z.string().min(1, "Please enter your course").optional(),
//       specialization: z
//         .string()
//         .min(1, "Please specify your major of study")
//         .optional(),
//       universityName: z
//         .string()
//         .min(1, "Please enter the name of your university")
//         .optional(),
//       status: z.string().min(1, "Please enter the status").optional(),
//       dateFrom: z.string().optional(),
//       dateUntil: z.string().optional(),
//     })
//   ),
//   seniorHigh: z.object({
//     applicantEducId: z.number().optional(),
//     level: z.string().default("Senior High").optional(),
//     universityName: z
//       .string()
//       .min(1, "Please enter the name of your university")
//       .optional(),
//     status: z.string().min(1, "Please enter the status").optional(),
//     dateFrom: z.string().optional(),
//     dateUntil: z.string().optional(),
//   }),
//   juniorHigh: z.object({
//     applicantEducId: z.number().optional(),
//     level: z.string().default("Junior High").optional(),
//     universityName: z
//       .string()
//       .min(1, "Please enter the name of your university")
//       .optional(),
//     yearLevel: z.string().optional(),
//     status: z.string().min(1, "Please enter the status").optional(),
//     dateFrom: z.string().optional(),
//     dateUntil: z.string().optional(),
//   }),
//   vocational: z.array(
//     z
//       .object({
//         applicantEducId: z.number().optional(),
//         level: z.string().default("Vocational").optional(),
//         course: z.string({ message: "Please enter your course" }).optional(),
//         specialization: z
//           .string({ message: "Please specify your major of study" })
//           .optional(),
//         universityName: z
//           .string({
//             message: "Please enter the name of your university/organization",
//           })
//           .optional(),
//         status: z.string({ message: "Please enter the status" }).optional(),
//         dateFrom: z.string().optional(),
//         dateUntil: z.string().optional(),
//       })
//       .refine(
//         (data) => {
//           // Check if any field (excluding applicantEducId) has a value
//           const hasAnyValue =
//             data.course ||
//             data.specialization ||
//             data.universityName ||
//             data.status ||
//             data.dateFrom ||
//             data.dateUntil;

//           // If any field has a value, ensure all required fields are filled
//           return (
//             !hasAnyValue ||
//             (data.course &&
//               data.specialization &&
//               data.universityName &&
//               data.status &&
//               data.dateFrom &&
//               data.dateUntil)
//           );
//         },
//         {
//           message: "Please fill in all required vocational education fields.",
//           path: [
//             "course",
//             "specialization",
//             "universityName",
//             "status",
//             "dateFrom",
//             "dateUntil",
//           ], // You can use any field to attach the error message
//         }
//       )
//   ),
//   associate: z.array(
//     z
//       .object({
//         applicantEducId: z.number().optional(),
//         level: z.string().default("Associate").optional(),
//         course: z.string({ message: "Please enter your course" }).optional(),
//         specialization: z
//           .string({ message: "Please specify your major of study" })
//           .optional(),
//         universityName: z
//           .string({
//             message: "Please enter the name of your university/organization",
//           })

//           .optional(),
//         status: z.string({ message: "Please enter the status" }).optional(),
//         dateFrom: z.string().optional(),
//         dateUntil: z.string().optional(),
//       })
//       .refine(
//         (data) => {
//           // Check if any field (excluding applicantEducId) has a value
//           const hasAnyValue =
//             data.course ||
//             data.specialization ||
//             data.universityName ||
//             data.status ||
//             data.dateFrom ||
//             data.dateUntil;

//           // If any field has a value, ensure all required fields are filled
//           return (
//             !hasAnyValue ||
//             (data.course &&
//               data.specialization &&
//               data.universityName &&
//               data.status &&
//               data.dateFrom &&
//               data.dateUntil)
//           );
//         },
//         {
//           message: "Please fill in all required associate education fields.",
//           path: [
//             "course",
//             "specialization",
//             "universityName",
//             "status",
//             "dateFrom",
//             "dateUntil",
//           ], // You can use any field to attach the error message
//         }
//       )
//   ),
//   licenses: z.array(
//     z.object({
//       applicantLicenseId: z.number().optional().nullable(),
//       selectedLicense: z.number().optional().nullable(),
//       otherLicense: z.string().optional().nullable(),
//     })
//   ),
//   certificates: z.array(
//     z.object({
//       applicantCertificateId: z.number().optional().nullable(),
//       selectedCertificate: z.number().optional().nullable(),
//       otherCertificate: z.string().optional().nullable(),
//     })
//   ),
// });

type EducationFormValues = z.infer<typeof EducationAndLicenseSchema>;

type Props = {
  onNextPage: (data: UpdateApplicantEducationWithLicenseRequest) => void; // This prop is used during registration for clicking "Next" btn
  onPrevPage: () => void; // This prop is used during registration for clicking "Prev" btn
  actionType: "afterRegistration" | "update"; // whether this modal is used after registration or for updating profile
  currentFormValues: UpdateApplicantEducationWithLicenseRequest | undefined;
  onSaveProfile: () => void; // This prop is used when updating profile

  onCancelProfileUpdate: () => void; // This prop is used when canceling profile update
};

const EducationFormDialog = ({
  onNextPage,
  onPrevPage,
  actionType,
  currentFormValues,
  onCancelProfileUpdate,
  onSaveProfile,
}: Props) => {
  const form = useForm<EducationFormValues>({
    resolver: zodResolver(EducationAndLicenseSchema),
    defaultValues: {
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
    },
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
  const {
    data: educAttainmentOptions,
    isLoading: isEducOptionLoading,
    error: isEducOptionError,
  } = useQuery({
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
    enabled: actionType === "update",
    refetchOnWindowFocus: false,
  });

  const [isRefetching, setIsRefetching] = useState(false);

  useEffect(() => {
    if (actionType === "afterRegistration" && currentFormValues !== undefined) {
      // Set form values based from the current form values passed as prop

      form.reset(transformIntoFormSchema(undefined, currentFormValues));
    } else {
      if (applicantEducationsWithLicenseAndCerts && actionType === "update") {
        // We will populate the form fields here
        console.log(
          "Current Profile Education with License and Certs: ",
          applicantEducationsWithLicenseAndCerts,
        );

        form.reset(
          transformIntoFormSchema(
            applicantEducationsWithLicenseAndCerts,
            undefined,
          ),
        );
      }
    }
  }, [applicantEducationsWithLicenseAndCerts, currentFormValues]);

  // Transforms the fetched existing data into the shape of the form schema
  const transformIntoFormSchema = (
    existingEducationWithLicenseAndCerts:
      | ApplicantEducationWithLicenseAndCertificate
      | undefined,
    currentFormValues: UpdateApplicantEducationWithLicenseRequest | undefined,
  ) => {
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

    if (actionType === "afterRegistration" && currentFormValues !== undefined) {
      console.log(
        "It went here! and the current form values: ",
        currentFormValues,
      );
      currentFormValues.updatedApplicantEducations.forEach((existingEduc) => {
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
          // For Senior High School
          seniorHigh.applicantEducId = existingEduc.id;
          seniorHigh.level = existingEduc.level;
          seniorHigh.universityName = existingEduc.university;
          seniorHigh.status = existingEduc.status;
          seniorHigh.dateFrom = existingEduc.dateFrom?.split("T")[0];
          seniorHigh.dateUntil = existingEduc.dateUntil?.split("T")[0];
        }

        if (existingEduc.level?.toLowerCase() == "junior high") {
          // Junior High School
          juniorHigh.applicantEducId = existingEduc.id;
          juniorHigh.level = existingEduc.level;
          juniorHigh.universityName = existingEduc.university;
          juniorHigh.status = existingEduc.status;
          juniorHigh.yearLevel = undefined; // to be changed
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

      currentFormValues.updatedLicenses.forEach((existingLicense) => {
        existingAppplicantLicenses.push({
          applicantLicenseId:
            existingLicense.id === null ? undefined : existingLicense.id,
          selectedLicense:
            existingLicense.licenseId === null ||
            existingLicense.licenseId === undefined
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

      currentFormValues.updatedCertificates.forEach((existingCert) => {
        existingApplicantCerts.push({
          applicantCertificateId:
            existingCert.id === null ? undefined : existingCert.id,
          selectedCertificate:
            existingCert.certificateId === null
              ? undefined
              : existingCert.certificateId,
          otherCertificate: existingCert.otherCertificate,
        });
      });

      const toFormSchema: EducationFormValues = {
        highestEducId:
          currentFormValues.updatedApplicantEducations.length > 1
            ? currentFormValues.updatedApplicantEducations[0].highestEducId
            : 0,
        phd: phD,
        masters: masteral,
        bachelor: bachelor,
        seniorHigh: seniorHigh,
        juniorHigh: juniorHigh,
        vocational: vocational,
        associate: associates,
        licenses: existingAppplicantLicenses,
        certificates: existingApplicantCerts,
      };

      console.log("Transformed into form schema: ", toFormSchema);
      return toFormSchema;
    }

    if (
      actionType === "update" &&
      existingEducationWithLicenseAndCerts !== undefined
    ) {
      existingEducationWithLicenseAndCerts.applicantEducations.forEach(
        (existingEduc) => {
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
            juniorHigh.yearLevel = undefined; // to be changed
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
          existingEducationWithLicenseAndCerts.applicantEducations.length > 1
            ? existingEducationWithLicenseAndCerts.applicantEducations[0]
                .highestEducId
            : undefined,

        phd: phD.length > 0 ? phD : form.getValues("phd"),
        masters: masteral.length > 0 ? masteral : form.getValues("masters"),
        bachelor: bachelor.length > 0 ? bachelor : form.getValues("bachelor"),
        seniorHigh: seniorHigh,
        juniorHigh: juniorHigh,
        vocational:
          vocational.length > 0 ? vocational : form.getValues("vocational"),
        associate:
          associates.length > 0 ? associates : form.getValues("associate"),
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

  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: updateApplicantEducationWithLicenseAndCert,
    onSuccess: async (response) => {
      setIsRefetching(true);
      // Invalidate query in the cache
      await queryClient.invalidateQueries({
        queryKey: ["applicantProfile"] as const,
      });
      // Refetch
      await queryClient.refetchQueries({
        queryKey: ["applicantProfile"] as const,
      });

      setIsRefetching(false);
      toast.success(response.message);
      onSaveProfile();
    },
    onError: (error: AxiosError<{ message: string }>) => {
      toast.error(error.response?.data.message);
    },
  });

  const handleSubmitEducationForm = (data: EducationFormValues) => {
    console.log("form data: ", data);
    // Holds applicant education to be posted
    const educationToUpdate: CreateUpdateApplicantEducationRequest[] = [];

    // Check if Phd degree is provided
    if (
      data.phd.length > 0 &&
      data.phd[0].course != undefined &&
      data.phd[0].course.length
    ) {
      data.phd.forEach((phD) => {
        // Transform the form data for Phd into the desired shape
        const updatedPhD: CreateUpdateApplicantEducationRequest = {
          id: phD.applicantEducId,
          highestEducId: data.highestEducId,
          level: phD.level, // phD
          course: phD.course,
          major: phD.specialization,
          university: phD.universityName,
          status: phD.status,
          dateFrom: phD.dateFrom,
          dateUntil: phD.dateUntil,
        };

        educationToUpdate.push(updatedPhD);
      });
    }

    // Check if Master degree is provided
    if (
      data.masters.length > 0 &&
      data.masters[0].course != undefined &&
      data.masters[0].course.length
    ) {
      data.masters.forEach((masteral) => {
        const updatedMasteral: CreateUpdateApplicantEducationRequest = {
          id: masteral.applicantEducId,
          highestEducId: data.highestEducId,
          level: masteral.level, // Master
          course: masteral.course,
          major: masteral.specialization,
          university: masteral.universityName,
          status: masteral.status,
          dateFrom: masteral.dateFrom,
          dateUntil: masteral.dateUntil,
        };

        educationToUpdate.push(updatedMasteral);
      });
    }

    // Check if Bachelor degree is provided
    if (
      data.bachelor.length > 0 &&
      data.bachelor[0].course != undefined &&
      data.bachelor[0].course.length
    ) {
      data.bachelor.forEach((bachelor) => {
        const updatedBachelor: CreateUpdateApplicantEducationRequest = {
          id: bachelor.applicantEducId,
          highestEducId: data.highestEducId,
          level: bachelor.level, // Bachelor
          course: bachelor.course,
          major: bachelor.specialization,
          university: bachelor.universityName,
          status: bachelor.status,
          dateFrom: bachelor.dateFrom,
          dateUntil: bachelor.dateUntil,
        };

        educationToUpdate.push(updatedBachelor);
      });
    }

    // Check if Vocational degree is provided
    if (
      data.vocational.length > 0 &&
      data.vocational[0].course != undefined &&
      data.vocational[0].course.length
    ) {
      data.vocational.forEach((vocational) => {
        const updatedVocational: CreateUpdateApplicantEducationRequest = {
          id: vocational.applicantEducId,
          highestEducId: data.highestEducId,
          level: vocational.level, // vocational
          course: vocational.course,
          major: vocational.specialization,
          university: vocational.universityName,
          status: vocational.status,
          dateFrom: vocational.dateFrom,
          dateUntil: vocational.dateUntil,
        };

        educationToUpdate.push(updatedVocational);
      });
    }

    // Check if Associate degree is provided
    if (
      data.associate.length > 0 &&
      data.associate[0].course != undefined &&
      data.associate[0].course.length
    ) {
      data.associate.forEach((associate) => {
        const updatedAssociate: CreateUpdateApplicantEducationRequest = {
          id: associate.applicantEducId,
          highestEducId: data.highestEducId,
          level: associate.level, // associate
          course: associate.course,
          major: associate.specialization,
          university: associate.universityName,
          status: associate.status,
          dateFrom: associate.dateFrom,
          dateUntil: associate.dateUntil,
        };

        educationToUpdate.push(updatedAssociate);
      });
    }

    // Check if Senior highschool field is provided
    if (data.seniorHigh.universityName != undefined) {
      const updatedSeniorHighEduc: CreateUpdateApplicantEducationRequest = {
        id: data.seniorHigh.applicantEducId,
        highestEducId: data.highestEducId,
        level: data.seniorHigh.level, // Senior High
        university: data.seniorHigh.universityName,
        status: data.seniorHigh.status,
        dateFrom: data.seniorHigh.dateFrom,
        dateUntil: data.seniorHigh.dateUntil,
      };

      educationToUpdate.push(updatedSeniorHighEduc);
    }

    // Check if junior highschool field is provided
    if (data.juniorHigh.universityName != undefined) {
      const updatedJuniorHighEduc: CreateUpdateApplicantEducationRequest = {
        id: data.juniorHigh.applicantEducId,
        highestEducId: data.highestEducId,
        level: data.juniorHigh.level, // Junior High
        university: data.juniorHigh.universityName,
        status: data.juniorHigh.status,
        dateFrom: data.juniorHigh.dateFrom,
        dateUntil: data.juniorHigh.dateUntil,
      };

      educationToUpdate.push(updatedJuniorHighEduc);
    }

    // Holds applicant licenses to be updated
    const licensesToUpdate: CreateUpdateApplicantLicenseRequest[] = [];

    // Check if licenses is also provided
    if (
      data.licenses.length > 0 &&
      (data.licenses[0].selectedLicense != undefined ||
        data.licenses[0].otherLicense != undefined)
    ) {
      data.licenses.forEach((license) => {
        // if the "Other" license field is provided, this will be saved
        if (license.otherLicense != undefined) {
          licensesToUpdate.push({
            id: license.applicantLicenseId,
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
        data.certificates[0].otherCertificate != undefined)
    ) {
      data.certificates.forEach((certificate) => {
        // if the "Other" certificate field is provided, this will be saved
        if (certificate.otherCertificate != undefined) {
          certificatesToUpdate.push({
            id: certificate.applicantCertificateId,
            otherCertificate: certificate.otherCertificate,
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
        updatedLicenses: licensesToUpdate,
        updatedCertificates: certificatesToUpdate,
      };

    if (actionType === "afterRegistration") {
      // Proceed to next page
      console.log(
        "Educ Form State values: ",
        updatedApplicantEducationWithLicenseRequest,
      );
      onNextPage(updatedApplicantEducationWithLicenseRequest);
    } else {
      // Call the mutation function to make API request
      console.log(
        "Ready to post: ",
        updatedApplicantEducationWithLicenseRequest,
      );

      mutation.mutate(updatedApplicantEducationWithLicenseRequest);
    }
  };

  if (isExistingDataLoading && actionType == "update") {
    return <p>"Loading..."</p>;
  }

  console.log(educAttainmentOptions);

  return (
    <>
      <div className="">
        <DialogTitle className="text-center flex justify-center items-center gap-3 text-2xl font-bold">
          Education and Licenses
        </DialogTitle>
      </div>
      <ScrollArea className="h-[calc(100vh-270px)] mt-4 pr-6 pb-6">
        <FormProvider {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmitEducationForm)}
            className="px-2"
          >
            <div className="mb-8">
              <div className="mb-4">
                {/* <CardDescription className="text-lg font-semibold">
                Highest Educational Attainment
              </CardDescription> */}

                <div className="flex flex-col gap-2 w-[50%]">
                  <Label className="text-muted-foreground ">
                    Highest Educational Attainment
                  </Label>

                  <Controller
                    name={`highestEducId`}
                    control={control}
                    render={({ field }) => {
                      return (
                        <Select
                          value={field.value?.toString()}
                          onValueChange={(value) =>
                            field.onChange(parseInt(value))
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
                      );
                    }}
                  />
                </div>
              </div>

              <Separator className="my-4" />

              {form.watch(`highestEducId`) === 7 ? (
                <>
                  {phdDegreeFields.length !== 0 ? (
                    <>
                      {phdDegreeFields.map((phdDegree, index) => {
                        return (
                          <div className="mb-6" key={phdDegree.id}>
                            <Label className="text-muted-foreground font-semibold text-lg ">
                              PhD
                            </Label>

                            <Card className="mt-3 relative">
                              {index !== 1 ? (
                                <div
                                  className="cursor-pointer p-2 rounded hover:bg-secondary bg-secondary text-secondary-foreground absolute top-2 right-2"
                                  onClick={() => {
                                    removePhdDegree(index);
                                  }}
                                >
                                  <X size={12} />
                                </div>
                              ) : null}

                              <CardContent className="pt-6">
                                <div className="grid grid-cols-2 gap-3 mb-3">
                                  <div>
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
                                  </div>
                                  <div>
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
                                  </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3 mb-3">
                                  <div>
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
                                  </div>

                                  <div>
                                    <Label className="text-muted-foreground mb-2">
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
                                  </div>
                                </div>

                                <div className="grid grid-cols-2 mb-3 gap-3">
                                  <div>
                                    <Label className="text-muted-foreground mb-2">
                                      Date From
                                    </Label>
                                    <Controller
                                      name={`phd.${index}.dateFrom`}
                                      control={control}
                                      render={({ field }) => {
                                        return (
                                          <Input
                                            type="date"
                                            placeholder="Date From"
                                            {...field} // Bind if necessary
                                          />
                                        );
                                      }}
                                    />
                                  </div>

                                  <div>
                                    <Label className="text-muted-foreground mb-2">
                                      Date Until
                                    </Label>

                                    <Controller
                                      name={`phd.${index}.dateUntil`}
                                      control={control}
                                      render={({ field }) => {
                                        return (
                                          <Input
                                            type="date"
                                            placeholder="Date Until"
                                            {...field} // Bind if necessary
                                          />
                                        );
                                      }}
                                    />
                                  </div>
                                </div>
                              </CardContent>
                            </Card>
                          </div>
                        );
                      })}

                      {/* Add More button for phD degree */}
                      <div className="flex justify-end mb-6">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={(e) => {
                            e.preventDefault();
                            addPhdDegree({
                              level: "PhD",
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
                  ) : null}
                </>
              ) : (
                <div></div>
              )}

              {form.watch(`highestEducId`) >= 6 ? (
                <>
                  {/* Master's Degree */}
                  {masterDegreeFields.map((masterDegree, index) => {
                    return (
                      <div key={masterDegree.id} className="mb-6">
                        <Label className="text-muted-foreground font-semibold text-lg ">
                          Master's Degree
                        </Label>

                        <Card className="mt-3 relative">
                          {index !== 0 ? (
                            <div
                              className="cursor-pointer p-2 rounded hover:bg-secondary bg-secondary text-secondary-foreground absolute top-2 right-2"
                              onClick={() => {
                                removeMasterDegree(index);
                              }}
                            >
                              <X size={12} />
                            </div>
                          ) : null}

                          <CardContent className="pt-6 ">
                            <div className="grid grid-cols-2 gap-3 mb-3">
                              <div>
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
                              </div>
                              <div>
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
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3 mb-3">
                              <div>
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
                              </div>

                              <div>
                                <Label className="text-muted-foreground mb-2">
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
                              </div>
                            </div>

                            <div className="grid grid-cols-2 mb-3 gap-3">
                              <div>
                                <Label className="text-muted-foreground mb-2">
                                  Date From
                                </Label>
                                <Controller
                                  name={`masters.${index}.dateFrom`}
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
                              </div>

                              <div>
                                <Label className="text-muted-foreground mb-2">
                                  Date Until
                                </Label>
                                <Controller
                                  name={`masters.${index}.dateUntil`}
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
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </div>
                    );
                  })}

                  {/* Add More button for master's degree */}
                  <div className="flex justify-end mb-6">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={(e) => {
                        e.preventDefault();
                        addMasterDegree({
                          level: "Masteral",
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
              ) : null}

              {form.watch(`highestEducId`) >= 5 ? (
                <>
                  {bachelorDegreeFields.map((bachelorDegree, index) => {
                    return (
                      <div key={bachelorDegree.id} className="mb-6">
                        <Label className="text-muted-foreground font-semibold text-lg ">
                          Bachelor's Degree
                        </Label>

                        <Card className="mt-3 relative">
                          {index !== 0 ? (
                            <div
                              className="cursor-pointer p-2 rounded hover:bg-secondary bg-secondary text-secondary-foreground absolute top-2 right-2"
                              onClick={() => {
                                removeBachelorDegree(index);
                              }}
                            >
                              <X size={12} />
                            </div>
                          ) : null}

                          <CardContent className="pt-6 ">
                            <div className="grid grid-cols-2 gap-3 mb-3">
                              <div>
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
                              </div>
                              <div>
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
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3 mb-3">
                              <div>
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
                              </div>

                              <div>
                                <Label className="text-muted-foreground mb-2">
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
                              </div>
                            </div>

                            <div className="grid grid-cols-2 mb-3 gap-3">
                              <div>
                                <Label className="text-muted-foreground mb-2">
                                  Date From
                                </Label>
                                <Controller
                                  name={`bachelor.${index}.dateFrom`}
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
                              </div>

                              <div>
                                <Label className="text-muted-foreground mb-2">
                                  Date Until
                                </Label>
                                <Controller
                                  name={`bachelor.${index}.dateUntil`}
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
                        addBachelorDegree({
                          level: "Bachelor",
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
              ) : null}

              {form.watch(`highestEducId`) >= 4 ? (
                <>
                  {vocationalDegreeFields.map((vocationalDegree, index) => {
                    return (
                      <div key={vocationalDegree.id} className="mb-6">
                        <Label className="text-muted-foreground font-semibold text-lg ">
                          Vocational Degree (optional)
                        </Label>

                        <Card className="mt-3 relative">
                          {index !== 0 ? (
                            <div
                              className="cursor-pointer p-2 rounded hover:bg-secondary bg-secondary text-secondary-foreground absolute top-2 right-2"
                              onClick={() => {
                                removeVocationalDegree(index);
                              }}
                            >
                              <X size={12} />
                            </div>
                          ) : null}

                          <CardContent className="pt-6 ">
                            <div className="grid grid-cols-2 gap-3 mb-3">
                              <div>
                                <Label className="text-muted-foreground">
                                  Course
                                </Label>

                                <Controller
                                  name={`vocational.${index}.course`}
                                  control={control}
                                  render={({ field }) => {
                                    return (
                                      <Input
                                        type="text"
                                        placeholder="(e.g) B.S. Computer Science, B.S. Business Administration"
                                        onChange={(e) => {
                                          field.onChange(e);
                                          if (field.value?.length == 0) {
                                            form.setValue(
                                              `vocational.${index}.level`,
                                              undefined,
                                            );
                                          }
                                        }}
                                      />
                                    );
                                  }}
                                />
                              </div>
                              <div>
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
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3 mb-3">
                              <div>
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
                              </div>

                              <div>
                                <Label className="text-muted-foreground mb-2">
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
                              </div>
                            </div>

                            <div className="grid grid-cols-2 mb-3 gap-3">
                              <div>
                                <Label className="text-muted-foreground mb-2">
                                  Date From
                                </Label>
                                <Controller
                                  name={`vocational.${index}.dateFrom`}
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
                              </div>

                              <div>
                                <Label className="text-muted-foreground mb-2">
                                  Date Until
                                </Label>
                                <Controller
                                  name={`vocational.${index}.dateUntil`}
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
                        addVocationalDegree({
                          level: "Vocational",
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
              ) : null}

              {form.watch(`highestEducId`) >= 3 ? (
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
                              <div>
                                <Label className="text-muted-foreground">
                                  Course
                                </Label>

                                <Controller
                                  name={`associate.${index}.course`}
                                  control={control}
                                  render={({ field }) => {
                                    return (
                                      <Input
                                        type="text"
                                        placeholder="(e.g) B.S. Computer Science, B.S. Business Administration"
                                        onChange={(e) => {
                                          field.onChange(e);
                                          if (field.value?.length == 0) {
                                            form.setValue(
                                              `associate.${index}.level`,
                                              undefined,
                                            );
                                          }
                                        }}
                                      />
                                    );
                                  }}
                                />
                              </div>
                              <div>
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
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3 mb-3">
                              <div>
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
                              </div>

                              <div>
                                <Label className="text-muted-foreground mb-2">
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
                              </div>
                            </div>

                            <div className="grid grid-cols-2 mb-3 gap-3">
                              <div>
                                <Label className="text-muted-foreground mb-2">
                                  Date From
                                </Label>
                                <Controller
                                  name={`associate.${index}.dateFrom`}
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
                              </div>

                              <div>
                                <Label className="text-muted-foreground mb-2">
                                  Date Until
                                </Label>
                                <Controller
                                  name={`associate.${index}.dateUntil`}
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
              ) : null}

              {form.watch(`highestEducId`) >= 2 ? (
                <div className="mb-6">
                  <Label className="text-muted-foreground font-semibold text-lg ">
                    Senior High School
                  </Label>

                  <Card className="mt-3">
                    <CardContent className="pt-6 ">
                      <div className="grid grid-cols-2 gap-3 mb-3">
                        <div>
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
                        </div>

                        <div>
                          <Label className="text-muted-foreground mb-2">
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
                        </div>
                      </div>

                      {/* <div className="grid grid-cols-2 gap-3 mb-3"></div> */}

                      <div className="grid grid-cols-2 mb-6 gap-3">
                        <div>
                          <Label className="text-muted-foreground mb-2">
                            Date From
                          </Label>

                          <Controller
                            name={`seniorHigh.dateFrom`}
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
                        </div>

                        <div>
                          <Label className="text-muted-foreground mb-2">
                            Date Until
                          </Label>
                          <Controller
                            name={`seniorHigh.dateUntil`}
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
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ) : null}

              <div className="mb-6">
                <Label className="text-muted-foreground font-semibold text-lg ">
                  Junior High School
                </Label>

                <Card className="mt-3">
                  <CardContent className="pt-6 ">
                    <div className="grid grid-cols-2 gap-3 mb-3">
                      <div>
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
                      </div>

                      <div>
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
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mb-3">
                      <div>
                        <Label className="text-muted-foreground mb-2">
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
                      </div>
                    </div>

                    <div className="grid grid-cols-2 mb-6 gap-3">
                      <div>
                        <Label className="text-muted-foreground mb-2">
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
                      </div>

                      <div>
                        <Label className="text-muted-foreground mb-2">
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
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Separator className="my-4" />

              {licenseFields.map((licenseField, index) => {
                return (
                  <div
                    key={licenseField.id}
                    className="grid grid-cols-2 gap-3 items-end mb-4 relative"
                  >
                    {index !== 0 ? ( // The "X" button will only appear to the added fields
                      <div
                        onClick={() => removeLicense(index)}
                        className="absolute top-0 right-0 p-2 rounded hover:bg-secondary hover:text-secondary-foreground"
                      >
                        <X className="w-4 h-4" />
                      </div>
                    ) : null}

                    <div className="flex flex-col">
                      <div className="mb-2">
                        <Label className="text-muted-foreground font-semibold text-lg">
                          Licenses
                        </Label>
                      </div>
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
                              onSelectLicense={(id: number, name: string) => {
                                field.onChange(id);
                              }}
                            />
                          );
                        }}
                      />
                    </div>

                    <div className="flex flex-col gap-1 items-start">
                      <Label>If Others, specify: </Label>

                      <Controller
                        name={`licenses.${index}.otherLicense`}
                        control={control}
                        render={({ field }) => {
                          return <Input type="text" {...field} />;
                        }}
                      />
                    </div>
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

              {certificateFields.map((certificateField, index) => {
                return (
                  <div
                    key={certificateField.id}
                    className="grid grid-cols-2 gap-3 items-end mb-4 relative"
                  >
                    {index !== 0 ? ( // The "X" button will only appear to the added fields
                      <div
                        onClick={() => removeCertificate(index)}
                        className="absolute top-0 right-0 p-2 rounded hover:bg-secondary hover:text-secondary-foreground"
                      >
                        <X className="w-4 h-4" />
                      </div>
                    ) : null}
                    <div className="flex flex-col">
                      <div className="mb-2">
                        <Label className="text-muted-foreground font-semibold text-lg">
                          Certificates
                        </Label>
                      </div>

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
                              onSelectCertificate={(
                                id: number,
                                name: string,
                              ) => {
                                field.onChange(id);
                              }}
                            />
                          );
                        }}
                      />
                    </div>

                    <div className="flex flex-col gap-1 items-start">
                      <Label>If Others, specify: </Label>

                      <Controller
                        name={`certificates.${index}.otherCertificate`}
                        render={({ field }) => {
                          return <Input type="text" {...field} />;
                        }}
                      />
                    </div>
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
              {actionType === "afterRegistration" ? (
                <div className="flex justify-between items-center gap-3 mt-8">
                  <Button variant="outline" onClick={() => onPrevPage()}>
                    Previous
                  </Button>
                  <Button type="submit">Next</Button>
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
                  <Button type="submit" disabled={!form.formState.isDirty}>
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
              {/* End of form */}
            </div>
          </form>
        </FormProvider>
      </ScrollArea>
    </>
  );
};

export default EducationFormDialog;
