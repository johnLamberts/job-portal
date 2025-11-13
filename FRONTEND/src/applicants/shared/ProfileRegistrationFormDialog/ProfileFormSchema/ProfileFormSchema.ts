import { parse } from "path";
import { z } from "zod";

// Form Schema for Personal Information
export const personalInfoFormSchema = z.object({
  firstName: z.string().min(1, "Please enter your first name."),
  lastName: z.string().min(1, "Please enter your last name"),
  middleName: z.string().optional().nullable(),
  nickName: z.string().optional().nullable(),
  foreignName: z.string().optional().nullable(),
  country: z.string().min(1, "Please select your country."),
  city: z.string().min(1, "Please select your city."),
  nationality: z.string().min(1, "Please select your nationality"),
  emailAddress: z.string().email("Please enter a valid email").nullable(),
  phoneNumbers: z
    .array(
      z.object({
        id: z.number().nullable().optional(),
        countryCode: z
          .string({ required_error: "Enter Country Code" })
          .regex(/^\+\d{1,3}$/, "Invalid country code format (e.g., +1, +44)"),
        phoneNumber: z
          .string()
          .regex(
            /^\d*$/,
            "Invalid phone number format (must only contain digits)",
          )
          .regex(/^\d{7,15}$/, "Invalid phone number format (7-15 digits)"),
      }),
    )
    .min(1, "At least one phone number is required")
    .refine(
      (data) =>
        new Set(data.map((p) => `${p.countryCode}${p.phoneNumber}`)).size ===
        data.map((p) => `${p.countryCode}${p.phoneNumber}`).length,
      {
        message: "Phone numbers must be unique!",
        path: ["phoneNumbers"], // Errors will be assigned in this field
      },
    ),
  gender: z.string(),
  birthdate: z.string(),
  maritalStatus: z.string(),
  currentAddress: z.string().min(1, "Please enter your current address"),
  foreignCurrentAddress: z.string().optional(),
  firstSecurityQuestionId: z.number(),
  firstSecurityQuestionAnswer: z.string(),
  secondSecurityQuestionId: z.number(),
  secondSecurityQuestionAnswer: z.string(),
});

// Form Schema for Work Preference
export const workPreferenceFormSchema = z.object({
  dreamCountries: z
    .array(
      z.object({
        id: z.number().optional(),
        name: z.string(),
      }),
    )
    .min(1, "Select atleast one dream country"),
  preferredJobs: z
    .array(
      z.object({
        id: z.number().optional(),
        jobName: z.string(),
      }),
    )
    .min(1, "Select atleast one preferred job"),
  preferredIndustries: z
    .array(
      z.object({
        id: z.number().optional(),
        industryName: z.string(),
      }),
    )
    .min(1, "Select atleast one preferred industry"),
  preferredEmpType: z
    .array(
      z.object({
        id: z.number().optional(),
        employmentTypeId: z.number(),
        employmentTypeName: z.string(),
      }),
    )
    .min(1, "Select atleast one"),
  currentSalaryCurrency: z.string({ message: "Please select" }).optional(),
  currentSalaryRangeFrom: z
    .preprocess(
      (val) => {
        const parsed = parseInt(val as string);
        return isNaN(parsed) ? undefined : parsed;
      },
      z
        .number({
          message: "Please input your current salary range",
        })
        .optional(),
    )
    .refine(
      (data) => {
        // If value < 0 should not continue
        if (!data) return true;
        if (data < 0) {
          return false;
        }
        return true;
      },
      {
        message: "Salary value is not valid",
      },
    ),
  currentSalaryRangeTo: z
    .preprocess(
      (val) => {
        const parsed = parseInt(val as string);
        return isNaN(parsed) ? undefined : parsed;
      },
      z
        .number({
          message: "Please input a valid salary",
        })
        .optional(),
    )
    .refine(
      (data) => {
        // If value < 0 should not continue
        if (!data) return true;
        if (data < 0) {
          return false;
        }
        return true;
      },
      {
        message: "Salary cannot be a negative number",
      },
    ),
  currentSalaryType: z.string().min(1, "Select current salary type").optional(),
  expectedSalaryCurrency: z.string({ message: "Please select" }),
  expectedSalaryRangeFrom: z
    .preprocess(
      (val) => {
        const parsed = parseInt(val as string);
        return isNaN(parsed) ? undefined : parsed;
      },
      z.number({
        message: "Please input a valid salary",
      }),
    )
    .refine(
      (data) => {
        // If value < 0 should not continue
        if (!data) return true;
        if (data < 0) {
          return false;
        }
        return true;
      },
      {
        message: "Salary cannot be a negative number",
      },
    ),
  expectedSalaryRangeTo: z
    .preprocess(
      (val) => {
        const parsed = parseInt(val as string);
        return isNaN(parsed) ? undefined : parsed;
      },
      z.number({
        message: "Please input a valid salary",
      }),
    )
    .refine(
      (data) => {
        // If value < 0 should not continue
        if (!data) return true;
        if (data < 0) {
          return false;
        }
        return true;
      },
      {
        message: "Salary cannot be a negative number",
      },
    ),
  expectedSalaryType: z.string().min(1, "Select expected salary type"),
  availabilityToStart: z
    .string()
    .min(1, "Please select your answer here")
    .optional(),
});

export const languageFormSchema = z.object({
  firstLanguage: z.object({
    id: z.number().optional().nullable(),
    languageName: z.string().min(1, "Please select at least one language"),
    order: z.number().default(1),
    speakingRating: z.preprocess(
      (val) => {
        const parsed = parseFloat(val as string); // Convert to number
        return isNaN(parsed) ? undefined : parsed; // Handle invalid numbers
      },
      z
        .number({ message: "Please specify the rating." })
        .min(0)
        .max(10, "Rating must be between 0 and 10.")
        .optional(),
    ),
    listeningRating: z.preprocess(
      (val) => {
        const parsed = parseFloat(val as string); // Convert to number
        return isNaN(parsed) ? undefined : parsed; // Handle invalid numbers
      },
      z
        .number({ message: "Please specify the rating." })
        .min(0)
        .max(10, "Rating must be between 0 and 10.")
        .optional(),
    ),
    writingRating: z.preprocess(
      (val) => {
        const parsed = parseFloat(val as string); // Convert to number
        return isNaN(parsed) ? undefined : parsed; // Handle invalid numbers
      },
      z
        .number({ message: "Please specify the rating." })
        .min(0)
        .max(10, "Rating must be between 0 and 10.")
        .optional(),
    ),
    mainLangCertificateId: z.number().optional().nullable(),
    subLangCertificateId: z.number().optional().nullable(),
  }),
  addedLanguages: z.array(
    z.object({
      id: z.number().optional().nullable(),
      languageName: z.string().min(1, "Please select at least one language"),
      order: z.number().default(1),
      speakingRating: z.preprocess(
        (val) => {
          const parsed = parseFloat(val as string); // Convert to number
          return isNaN(parsed) ? undefined : parsed; // Handle invalid numbers
        },
        z
          .number({ message: "Please specify the rating." })
          .min(0)
          .max(10, "Rating must be between 0 and 10.")
          .optional(),
      ),
      listeningRating: z.preprocess(
        (val) => {
          const parsed = parseFloat(val as string); // Convert to number
          return isNaN(parsed) ? undefined : parsed; // Handle invalid numbers
        },
        z
          .number({ message: "Please specify the rating." })
          .min(0)
          .max(10, "Rating must be between 0 and 10.")
          .optional(),
      ),
      writingRating: z.preprocess(
        (val) => {
          const parsed = parseFloat(val as string); // Convert to number
          return isNaN(parsed) ? undefined : parsed; // Handle invalid numbers
        },
        z
          .number({ message: "Please specify the rating." })
          .min(0)
          .max(10, "Rating must be between 0 and 10.")
          .optional(),
      ),
      mainLangCertificateId: z.number().optional().nullable(),
      subLangCertificateId: z.number().optional().nullable(),
    }),
  ),
  englishLanguage: z.object({
    languageName: z.string().default("English"),
    speakingRating: z.preprocess(
      (val) => {
        const parsed = parseFloat(val as string); // Convert to number
        return isNaN(parsed) ? undefined : parsed; // Handle invalid numbers
      },
      z
        .number({ message: "Please specify the rating." })
        .min(0)
        .max(10, "Rating must be between 0 and 10.")
        .optional(),
    ),
    listeningRating: z.preprocess(
      (val) => {
        const parsed = parseFloat(val as string); // Convert to number
        return isNaN(parsed) ? undefined : parsed; // Handle invalid numbers
      },
      z
        .number({ message: "Please specify the rating." })
        .min(0)
        .max(10, "Rating must be between 0 and 10.")
        .optional(),
    ),
    writingRating: z.preprocess(
      (val) => {
        const parsed = parseFloat(val as string); // Convert to number
        return isNaN(parsed) ? undefined : parsed; // Handle invalid numbers
      },
      z
        .number({ message: "Please specify the rating." })
        .min(0)
        .max(10, "Rating must be between 0 and 10.")
        .optional(),
    ),
    mainLangCertificateId: z.number().optional().nullable(),
    subLangCertificateId: z.number().optional().nullable(),
  }),
});

export const EducationAndLicenseSchema = z.object({
  highestEducId: z
    .preprocess(
      (val) => {
        const parsed = parseFloat(val as string);
        return isNaN(parsed) ? undefined : parsed;
      },
      z.number({ message: "Please select" }),
    )
    .optional(),
  phd: z.array(
    z
      .object({
        applicantEducId: z.number().optional(),
        level: z.string().default("PhD").optional(),
        course: z
          .string()
          .min(1, "Please enter the course of your study")
          .optional(),
        specialization: z
          .string()
          .min(1, "Please enter your specialization")
          .optional(),
        universityName: z
          .string()
          .min(1, "Please enter the name of your university")
          .optional(),
        status: z.string().min(1, "Please enter the status").optional(),
        dateFrom: z.string().optional(),
        dateUntil: z.string().optional(),
      })
      .optional(),
  ),
  masters: z.array(
    z
      .object({
        applicantEducId: z.number().optional(),
        level: z.string().default("Masteral").optional(),
        course: z
          .string()
          .min(1, "Please enter your course of study")
          .optional(),
        specialization: z.string().optional().optional(),
        universityName: z
          .string()
          .min(1, "Please enter the name of your university")
          .optional(),
        status: z.string().min(1, "Please enter the status").optional(),
        dateFrom: z.string().optional(),
        dateUntil: z.string().optional(),
      })
      .optional(),
  ),
  bachelor: z.array(
    z
      .object({
        applicantEducId: z.number().optional(),
        level: z.string().default("Bachelor").optional(),
        course: z.string().min(1, "Please enter your course").optional(),
        specialization: z
          .string()
          .min(1, "Please specify your major of study")
          .optional(),
        universityName: z
          .string()
          .min(1, "Please enter the name of your university")
          .optional(),
        status: z.string().min(1, "Please enter the status").optional(),
        dateFrom: z.string().optional(),
        dateUntil: z.string().optional(),
      })
      .optional(),
  ),
  seniorHigh: z
    .object({
      applicantEducId: z.number().optional(),
      level: z.string().default("Senior High").optional(),
      universityName: z
        .string()
        .min(1, "Please enter the name of your university")
        .optional(),
      status: z.string().min(1, "Please enter the status").optional(),
      dateFrom: z.string().optional(),
      dateUntil: z.string().optional(),
    })
    .optional(),
  juniorHigh: z
    .object({
      applicantEducId: z.number().optional(),
      level: z.string().default("Junior High").optional(),
      universityName: z
        .string()
        .min(1, "Please enter the name of your university")
        .optional(),
      yearLevel: z.string().optional(),
      status: z.string().min(1, "Please enter the status").optional(),
      dateFrom: z.string().optional(),
      dateUntil: z.string().optional(),
    })
    .optional(),
  vocational: z.array(
    z
      .object({
        applicantEducId: z.number().optional(),
        level: z.string().default("Vocational").optional(),
        course: z.string({ message: "Please enter your course" }).optional(),
        specialization: z
          .string({ message: "Please specify your major of study" })
          .optional(),
        universityName: z
          .string({
            message: "Please enter the name of your university/organization",
          })
          .optional(),
        status: z.string({ message: "Please enter the status" }).optional(),
        dateFrom: z.string().optional(),
        dateUntil: z.string().optional(),
      })
      .optional(),
  ),
  associate: z
    .array(
      z
        .object({
          applicantEducId: z.number().optional(),
          level: z.string().default("Associate").optional(),
          course: z.string({ message: "Please enter your course" }).optional(),
          specialization: z
            .string({ message: "Please specify your major of study" })
            .optional(),
          universityName: z
            .string({
              message: "Please enter the name of your university/organization",
            })
            .optional(),
          status: z.string({ message: "Please enter the status" }).optional(),
          dateFrom: z.string().optional(),
          dateUntil: z.string().optional(),
        })
        .optional(),
    )
    .optional(),
  licenses: z.array(
    z.object({
      applicantLicenseId: z.number().optional().nullable(),
      selectedLicense: z.number().optional().nullable(),
      otherLicense: z.string().optional().nullable(),
    }),
  ),
  certificates: z.array(
    z.object({
      applicantCertificateId: z.number().optional().nullable(),
      selectedCertificate: z.number().optional().nullable(),
      otherCertificate: z.string().optional().nullable(),
    }),
  ),
});

export const WorkExperienceFormSchema = z
  .array(
    z
      .object({
        id: z.number().optional(),
        position: z.string().min(1, "Please enter position"),
        companyName: z.string().min(1, "Please enter company name"),
        industry: z.string().min(1, "Please enter the industry"),
        location: z.string().min(1, "Please enter the location"),
        description: z.string().optional(),
        start: z
          .string()
          .refine((val) => !val || !isNaN(Date.parse(val)), {
            message: "Invalid start date",
          })
          .optional(),
        // start: z.preprocess(
        //   (arg) =>
        //     typeof arg === "string" ? format(new Date(arg), "yyyy-MM-dd") : arg,
        //   z.string()
        // ),
        end: z
          .string()
          .refine((val) => !val || !isNaN(Date.parse(val)), {
            message: "Invalid end date",
          })
          .optional(),
        isStillInRole: z.boolean().default(false),
      })
      .refine(
        (schema) => {
          // If user is NOT still in the role, end date must be required
          if (!schema.isStillInRole) {
            return schema.end !== undefined && schema.end !== "";
          }
          return true;
        },
        {
          message: "End date is required when 'Still in Role' is unchecked",
          path: ["end"],
        },
      ),
  )
  .optional();
// .superRefine((data) => {
//   // if there are no records, skip validation (do nothing)
//   if (data.length === 0) {
//     return;
//   }
// });

export const skillFormSchema = z
  .object({
    strongPoint: z.string({ required_error: "Pls add your strong point!" }),
    addedSkills: z.array(
      z.object({
        mainCategoryId: z.number(),
        other: z.string().optional(),
        // subSkills: z
        //   .array(
        //     z.object({
        //       id: z.number().optional(),
        //       subSkillCategoryId: z.number().optional(),
        //       mainCategoryId: z.number().optional(),
        //       name: z.string().optional(),
        //     }),
        //   )
        //   .default([]),
      }),
    ),
  })
  .superRefine((data, ctx) => {
    if (data.addedSkills.length) {
      data.addedSkills.forEach((addedSkill, index) => {
        if (
          addedSkill.mainCategoryId == undefined ||
          addedSkill.mainCategoryId == null
        ) {
          ctx.addIssue({
            code: "custom",
            // path: ["addedSkills", index, "mainCategoryId"],
            message: "Please select a skill",
          });
        }
        // if (addedSkill.mainCategoryId == 0) {
        //   ctx.addIssue({
        //     code: "custom",
        //     message: "Pls specify skill",
        //   });
        // }

        // if (addedSkill.subSkills.length == 0) {
        //   ctx.addIssue({
        //     code: "custom",
        //     path: ["addedSkills", index, "subSkills"],
        //     message: "Please select atleast one sub skill.",
        //   });
        // }
      });
    }
    // if (data.strongPoint.trim() === "") {
    //   ctx.addIssue({
    //     code: "custom",
    //     path: ["strongPoint"],
    //     message: "Please",
    //   });
    // }
  });
