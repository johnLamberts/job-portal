import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogHeader,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { UpdateApplicantExperience } from "@/models/applicantModels/applicantProfile";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import BasicTextEditor from "../BasicTextEditor/BasicTextEditor";
import MonthPickerPopover from "@/components/ui/month-picker-popover";

type Props = {
  isOpen: boolean;
  isEditing: boolean;
  onOpenChange: (open: boolean) => void;
  onClose: (open: boolean) => void;
  onUpdateWorkExperience: (
    workExp: UpdateApplicantExperience,
    index: number,
  ) => void;
  selectedWorkExperience: UpdateApplicantExperience | null;
  indexToEdit: number;
};

const WorkExperienceFormSchema = z
  .object({
    position: z
      .string({ message: "Please provide the position" })
      .min(1, "Please provide position"),
    companyName: z
      .string({ message: "Please provide the company name" })
      .min(1, "Please provide company name"),
    industry: z
      .string({ message: "Please provide the industry" })
      .min(1, "Please provide the industry"),
    location: z
      .string({ message: "Please provide the location" })
      .min(1, "Please provide the location"),
    description: z
      .string({ message: "Please provide the description" })
      .min(1, "Please provide the description"),
    start: z
      .string({ message: "Please provide a start date" })
      .refine((val) => !val || !isNaN(Date.parse(val)), {
        message: "Invalid start date",
      }),
    // .date(),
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
  )

  .superRefine((val, ctx) => {
    if (val.end && new Date(val.start) > new Date(val.end)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["end"],
        message: "End date cannot be less than start date",
      });
    }
  });

type workExpFormValues = z.infer<typeof WorkExperienceFormSchema>;

const AddEditRoleDialog = ({
  isOpen,
  isEditing,
  onOpenChange,
  onClose,
  selectedWorkExperience,
  onUpdateWorkExperience,
  indexToEdit,
}: Props) => {
  const workExpForm = useForm<workExpFormValues>({
    resolver: zodResolver(WorkExperienceFormSchema),
    defaultValues: {
      position: "",
      companyName: "",
      industry: "",
      location: "",
      description: "",
      start: undefined,
      end: undefined,
      isStillInRole: false,
    },
  });

  useEffect(() => {
    console.log("Selected: ", selectedWorkExperience);
    if (selectedWorkExperience != null && isEditing) {
      workExpForm.reset(selectedWorkExperience);
    } else {
      workExpForm.reset({
        position: undefined,
        companyName: undefined,
        industry: undefined,
        location: undefined,
        description: undefined,
        start: undefined,
        end: undefined,
        isStillInRole: false,
      });
    }
  }, [selectedWorkExperience, isEditing, isOpen]);

  const handleSubmit = async () => {
    const isValid = await workExpForm.trigger();
    if (isValid) {
      const updatedExperience: UpdateApplicantExperience = {
        id: isEditing ? selectedWorkExperience?.id : undefined,
        companyName: workExpForm.getValues("companyName"),
        position: workExpForm.getValues("position"),
        industry: workExpForm.getValues("industry"),
        location: workExpForm.getValues("location"),
        description: workExpForm.getValues("description"),
        start: workExpForm.getValues("start"),
        end: workExpForm.getValues("end"),
        isStillInRole: workExpForm.getValues("isStillInRole"),
      };

      console.log("updated experience: ", updatedExperience);
      onUpdateWorkExperience(updatedExperience, indexToEdit);
      workExpForm.clearErrors();
      workExpForm.reset({
        position: undefined,
        companyName: undefined,
        industry: undefined,
        location: undefined,
        description: undefined,
        start: undefined,
        end: undefined,
        isStillInRole: false,
      });
      onClose(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-xl"
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle>
            {isEditing ? `Edit` : `Add`} Work Experience
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-3">
          <div className="flex flex-col gap-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div className="flex flex-col gap-y-1">
                <Label>
                  Position <span className="text-destructive text-sm">*</span>
                </Label>
                <Input type="text" {...workExpForm.register("position")} />
                <p className="text-destructive text-sm">
                  {workExpForm.formState.errors.position?.message}
                </p>
              </div>

              <div className="flex flex-col gap-y-1">
                <Label>
                  Company Name{" "}
                  <span className="text-destructive text-sm">*</span>
                </Label>
                <Input type="text" {...workExpForm.register("companyName")} />
                <p className="text-destructive text-sm">
                  {workExpForm.formState.errors.companyName?.message}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="flex flex-col gap-y-1">
                <Label>
                  Industry <span className="text-destructive text-sm">*</span>
                </Label>
                <Input type="text" {...workExpForm.register("industry")} />
                <p className="text-destructive text-sm">
                  {workExpForm.formState.errors.industry?.message}
                </p>
              </div>

              <div className="flex flex-col gap-y-1">
                <Label>
                  Location <span className="text-destructive text-sm">*</span>
                </Label>
                <Input type="text" {...workExpForm.register("location")} />
                <p className="text-destructive text-sm">
                  {workExpForm.formState.errors.location?.message}
                </p>
              </div>
            </div>

            <div>
              <DialogDescription className="font-medium ">
                Year of Employment
              </DialogDescription>

              <div className="grid grid-cols-2 gap-2">
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col">
                    <Label>
                      Started
                      <span className="text-destructive text-sm"> *</span>
                    </Label>
                    {/* <Input type="date" {...workExpForm.register("start")} /> */}
                    <Controller
                      name="start"
                      control={workExpForm.control}
                      render={({ field }) => (
                        <MonthPickerPopover
                          month={field.value}
                          setMonth={(e) => {
                            field.onChange(e);
                          }}
                          {...workExpForm.register("start")}
                        />
                        // <Input
                        //   type="date"
                        //   value={field.value}
                        //   onChange={(e) => {
                        //     field.onChange(e);
                        //     // un check the is still in role
                        //     workExpForm.watch("isStillInRole") &&
                        //       workExpForm.setValue("isStillInRole", false);
                        //   }}
                        //   // {...workExpForm.register("end")}
                        // />
                      )}
                    />
                    <p className="text-destructive text-sm">
                      {workExpForm.formState.errors.start?.message}
                    </p>
                  </div>
                </div>

                {/* {!workExpForm.watch("isStillInRole") && ( */}
                <div className="flex flex-col gap-y-4">
                  <div className="flex flex-col gap-2">
                    <div className="flex flex-col">
                      <Label>
                        Ended{" "}
                        <span className="text-destructive text-sm">*</span>
                      </Label>
                      <Controller
                        name="end"
                        control={workExpForm.control}
                        render={({ field }) => (
                          <MonthPickerPopover
                            month={field.value}
                            setMonth={(e) => {
                              // console.log(field.value);
                              field.onChange(e);
                              // un check the is still in role
                              workExpForm.watch("isStillInRole") &&
                                workExpForm.setValue("isStillInRole", false);
                            }}
                          />
                          // <Input
                          //   type="date"
                          //   value={field.value}
                          //   onChange={(e) => {
                          //     field.onChange(e);
                          //     // un check the is still in role
                          //     workExpForm.watch("isStillInRole") &&
                          //       workExpForm.setValue("isStillInRole", false);
                          //   }}
                          //   // {...workExpForm.register("end")}
                          // />
                        )}
                      />
                    </div>
                    {workExpForm.formState.errors.end?.message && (
                      <p className="text-destructive text-sm">
                        {workExpForm.formState.errors.end?.message}
                      </p>
                    )}

                    <div className="flex gap-x-3">
                      <Label>Is Still In Role</Label>
                      <Checkbox
                        checked={workExpForm.watch("isStillInRole")}
                        onCheckedChange={(checked) => {
                          workExpForm.setValue(
                            "isStillInRole",
                            !workExpForm.getValues("isStillInRole"),
                          );
                          workExpForm.watch("isStillInRole") &&
                            workExpForm.setValue("end", undefined);
                        }}
                      />
                    </div>
                  </div>
                </div>
                {/* )} */}
              </div>
            </div>

            <div className="flex flex-col gap-y-1">
              <div>
                <Label>
                  Description (recommended){" "}
                  <span className="text-destructive text-sm">*</span>
                </Label>
                <DialogDescription>
                  Summarize your responsibilities, skills, and achievements
                </DialogDescription>
              </div>

              <BasicTextEditor
                editorVal={workExpForm.watch("description")!}
                valSetter={(val: string) => {
                  workExpForm.setValue("description", val);
                }}
              />
              {/*<Textarea
                rows={12}
                {...workExpForm.register("description")}
              ></Textarea>*/}
              <p className="text-destructive text-sm">
                {workExpForm.formState.errors.description?.message}
              </p>
            </div>
          </div>

          <div className="flex justify-end">
            <Button type="button" onClick={handleSubmit}>
              {isEditing ? `Update` : `Save`}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AddEditRoleDialog;
