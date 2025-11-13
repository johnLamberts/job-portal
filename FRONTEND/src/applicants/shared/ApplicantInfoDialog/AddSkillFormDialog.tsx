import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Label } from "@/components/ui/label";
import { DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { PlusCircle, X } from "lucide-react";
import { useEffect, useState } from "react";
import AddSkillDialog from "./AddSkillDialog";
import ComboBoxMainSkill from "../ComboBox/ComboBoxMainSkill";
import ComboBoxSubSkill from "../ComboBox/ComboBoxSubSkill";
import { z } from "zod";
import {
  Controller,
  FormProvider,
  useFieldArray,
  useForm,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ApplicantSkillsResponseDto,
  CreateUpdateApplicantSkillsRequest,
} from "@/models/applicantModels/applicantProfile";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getApplicantSkills,
  updateApplicantSkills,
} from "@/services/applicant/applicantProfileService";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "sonner";
import { AxiosError } from "axios";

interface AddedSkill {
  id: number | null;
  mainCategoryId: number;
  subSkillCategoryId: number;
}

const skillFormSchema = z.object({
  addedSkills: z.array(
    z.object({
      mainCategoryId: z.number(),
      subSkills: z
        .array(
          z.object({
            id: z.number().optional(),
            subSkillCategoryId: z.number().optional(),
            mainCategoryId: z.number().optional(),
            name: z.string().optional(),
          }),
        )
        .default([]),
    }),
  ),
});

type SkillFormValues = z.infer<typeof skillFormSchema>;

type Props = {
  onNextPage: (data: CreateUpdateApplicantSkillsRequest[]) => void; // This prop is used during registration for clicking "Next" btn
  onPrevPage: () => void; // This prop is used during registration for clicking "Prev" btn

  actionType: "afterRegistration" | "update"; // whether this modal is used after registration or for updating profile
  currentFormValues: CreateUpdateApplicantSkillsRequest[] | undefined;
  onSaveProfile: () => void; // This prop is used when updating profile

  onCancelProfileUpdate: () => void; // This prop is used when canceling profile update
};

const AddSkillFormDialog = ({
  onNextPage,
  onPrevPage,
  actionType,
  currentFormValues,
  onSaveProfile,
  onCancelProfileUpdate,
}: Props) => {
  const form = useForm<SkillFormValues>({
    resolver: zodResolver(skillFormSchema),
    defaultValues: {
      addedSkills: [{ mainCategoryId: undefined, subSkills: [] }],
    },
  });

  const { control } = form;

  const {
    fields: addedSkillFields,
    append: addSkill,
    remove: removeSkill,
  } = useFieldArray({ control, name: "addedSkills" });

  const [isAddSkillDialogOpen, setIsAddSkillDialogOpen] = useState(false);

  const [isRefetching, setIsRefetching] = useState(false);

  // Query existing Applicant skills
  const {
    data: applicantSkills,
    isLoading,
    error,
  } = useQuery({
    queryFn: getApplicantSkills,
    queryKey: ["applicantSkills"],
    enabled: actionType === "update",
  });

  useEffect(() => {
    if (
      actionType === "afterRegistration" &&
      currentFormValues?.length != undefined
    ) {
      console.log("Current Skill Form Values: ", currentFormValues);

      form.reset({
        addedSkills: groupSkillsByMain(undefined, currentFormValues),
      });
    } else {
      if (applicantSkills?.length && actionType === "update") {
        console.log("Fetched Applicant skills from API: ", applicantSkills);
        form.reset({
          addedSkills: groupSkillsByMain(applicantSkills, undefined),
        });
      }
    }
  }, [applicantSkills, currentFormValues, actionType]);

  const groupSkillsByMain = (
    skills: ApplicantSkillsResponseDto[] | undefined,
    currentFormValues: CreateUpdateApplicantSkillsRequest[] | undefined,
  ) => {
    // Holds Skill Main Category Id to track duplicates
    const foundMainCategoryIds: number[] = [];

    const groupedSkills: {
      id?: number;
      mainCategoryId?: number;
      subSkills: {
        subSkillCategoryId?: number;
        mainCategoryId?: number;
        name?: string;
      }[];
    }[] = [];

    // If get from API as response
    if (actionType === "update" && skills !== undefined) {
      skills.forEach((skill) => {
        if (
          skill.mainSkillCategoryId != undefined &&
          !foundMainCategoryIds.includes(skill.mainSkillCategoryId)
        ) {
          // Create an object that matches the groupedSkills shape
          const skillToGroup: {
            id?: number;
            mainCategoryId?: number;
            subSkills: {
              subSkillCategoryId?: number;
              mainCategoryId?: number;
              name?: string;
            }[];
          } = {
            id: skill.id,
            mainCategoryId: skill.mainSkillCategoryId,
            subSkills: [
              {
                subSkillCategoryId: skill.subSkillId,
                mainCategoryId: skill.mainSkillCategoryId,
                name: skill.subSkillName,
              },
            ], // insert the first record
          };

          // Push the skill to the grouped skill array
          groupedSkills.push(skillToGroup);

          // Push the main category id to the foundMainCategoryIds array
          foundMainCategoryIds.push(skill.mainSkillCategoryId);
        } else {
          // loop through each skill within the grouped skills
          groupedSkills.forEach((groupedSkill) => {
            if (groupedSkill.mainCategoryId == skill.mainSkillCategoryId) {
              groupedSkill.subSkills.push({
                subSkillCategoryId: skill.subSkillId,
                mainCategoryId: skill.mainSkillCategoryId,
                name: skill.subSkillName,
              });
            }
          });
        }
      });

      console.log("After Group: ", groupedSkills);
      return groupedSkills;
    }

    // If current values is passed as prop
    if (actionType === "afterRegistration" && currentFormValues !== undefined) {
      currentFormValues.forEach((skill) => {
        if (
          skill.mainCategoryId != undefined &&
          !foundMainCategoryIds.includes(skill.mainCategoryId)
        ) {
          // Create an object that matches the groupedSkills shape
          const skillToGroup: {
            id?: number;
            mainCategoryId?: number;
            subSkills: {
              subSkillCategoryId?: number;
              mainCategoryId?: number;
              name?: string;
            }[];
          } = {
            id: skill.id,
            mainCategoryId: skill.mainCategoryId,
            subSkills: [
              {
                subSkillCategoryId: skill.subSkillCategoryId,
                mainCategoryId: skill.mainCategoryId,
                name: skill.name,
              },
            ], // insert the first record
          };

          // Push the skill to the grouped skill array
          groupedSkills.push(skillToGroup);

          // Push the main category id to the foundMainCategoryIds array
          foundMainCategoryIds.push(skill.mainCategoryId);
        } else {
          // loop through each skill within the grouped skills
          groupedSkills.forEach((groupedSkill) => {
            if (groupedSkill.mainCategoryId == skill.mainCategoryId) {
              groupedSkill.subSkills.push({
                subSkillCategoryId: skill.subSkillCategoryId,
                mainCategoryId: skill.mainCategoryId,
                name: skill.name,
              });
              return;
            }
          });
        }
      });

      console.log("After Group: ", groupedSkills);
      return groupedSkills;
    }
  };

  const queryClient = useQueryClient();
  // Set up mutation
  const mutation = useMutation({
    mutationFn: updateApplicantSkills,
    onSuccess: async (response) => {
      setIsRefetching(true);
      await queryClient.invalidateQueries({
        queryKey: ["applicantProfile"],
      });
      await queryClient.refetchQueries({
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

  // handling saving of skills
  const handleSaveSkills = (data: SkillFormValues) => {
    const updatedSkills = data.addedSkills.map((addedSkill) => {
      return { subSkills: addedSkill.subSkills };
    });

    console.log("SubSkills to post: ", updatedSkills);

    const updatedApplicantSkillsList: CreateUpdateApplicantSkillsRequest[] = [];

    updatedSkills.forEach((updatedSkill) => {
      updatedSkill.subSkills.forEach((skill) => {
        if (
          skill.subSkillCategoryId != undefined &&
          skill.mainCategoryId != undefined
        )
          updatedApplicantSkillsList.push({
            id: skill.id,
            subSkillCategoryId: skill.subSkillCategoryId,
            mainCategoryId: skill.mainCategoryId,
            name: skill.name,
          });
      });
    });

    if (actionType == "afterRegistration") {
      console.log("Current Form Skill list: ", updatedApplicantSkillsList);
      // Proceed to next page
      onNextPage(updatedApplicantSkillsList);
    } else {
      // Hit API and update applicant skills
      console.log("Final Skill list: ", updatedApplicantSkillsList);
      mutation.mutate(updatedApplicantSkillsList);
    }
  };

  // const [addedSkills, setAddedSkills] = useState<AddedSkill[]>([]);

  return (
    <>
      <div className="mb-7">
        <DialogTitle className="text-center flex justify-center items-center gap-3 text-2xl font-bold mb-2">
          Skills
        </DialogTitle>
        <div className="w-[80%] mx-auto">
          <DialogDescription className="text-center text-muted-foreground text-sm">
            You can add or update your skills in your profile section
          </DialogDescription>
        </div>
      </div>
      <ScrollArea
        className="h-[calc(100vh-350px)] mt-2 pr-6 pb-6 relative"
        viewportRef={null}
      >
        <FormProvider {...form}>
          <form onSubmit={form.handleSubmit(handleSaveSkills)}>
            {addedSkillFields.length > 0 ? (
              <>
                {addedSkillFields.map((addedSkill, index) => {
                  return (
                    <div key={addedSkill.id}>
                      <div
                        key={index}
                        className="grid grid-cols-2 gap-x-6 items-start mb-4 relative"
                      >
                        <div className="flex flex-col gap-y-2 w-[70%]">
                          <div className="flex flex-col gap-y-1">
                            <Label className="text-muted-foreground font-semibold text-sm">
                              Select Main Skill
                            </Label>

                            <Controller
                              name={`addedSkills.${index}.mainCategoryId`}
                              control={control}
                              render={({ field }) => {
                                return (
                                  <ComboBoxMainSkill
                                    selectedMainSkillId={field.value}
                                    onSelect={(val: number) => {
                                      field.onChange(val);
                                      const currentSubSkills = form.watch(
                                        `addedSkills.${index}.subSkills`,
                                      );
                                      // Remove the selected sub skills not under the chosen main category
                                      const filteredSubSkills =
                                        currentSubSkills.filter(
                                          (curr) =>
                                            curr.mainCategoryId !== field.value,
                                        );
                                      //  const updatedSubSkills = currentSubSkills.filter(sub => sub.)
                                      form.setValue(
                                        `addedSkills.${index}.subSkills`,
                                        filteredSubSkills,
                                      );
                                    }}
                                    selectedMainSkills={form
                                      .getValues("addedSkills")
                                      .map((skill) => skill.mainCategoryId)}
                                  />
                                );
                              }}
                            />
                          </div>

                          {form.watch(`addedSkills.${index}.mainCategoryId`) ? (
                            <div className="flex flex-col gap-y-1 ml-5">
                              <Label className="text-muted-foreground font-semibold text-sm">
                                Select Sub Skills
                              </Label>
                              <Controller
                                name={`addedSkills.${index}.subSkills`}
                                control={control}
                                render={({ field }) => {
                                  return (
                                    <ComboBoxSubSkill
                                      defaultValue={null}
                                      mainSkillCategoryId={form.watch(
                                        `addedSkills.${index}.mainCategoryId`,
                                      )}
                                      selectedSubSkills={field.value.map(
                                        (selected) => {
                                          return {
                                            mainCategoryId:
                                              selected.mainCategoryId,
                                            id: selected.id,
                                            subSkillCategoryId:
                                              selected.subSkillCategoryId,
                                            name: selected.name,
                                          };
                                        },
                                      )}
                                      onSelectSubSkill={(
                                        val,
                                        subSkillCategoryId,
                                        mainCategoryId,
                                      ) => {
                                        const newSubSkill: {
                                          subSkillCategoryId: number;
                                          name: string;
                                          mainCategoryId: number;
                                        } = {
                                          subSkillCategoryId:
                                            subSkillCategoryId,
                                          name: val,
                                          mainCategoryId,
                                        };

                                        field.onChange([
                                          ...(field.value || []),
                                          newSubSkill,
                                        ]);
                                        // const currentSubSkills =
                                        //   form.getValues(
                                        //     `addedSkills.${index}.subSkills`
                                        //   ) || [];
                                        // form.setValue(
                                        //   `addedSkills.${index}.subSkills`,
                                        //   [...currentSubSkills, newSubSkill]
                                        // );

                                        // addedSkill.subSkills = [
                                        //   ...addedSkill.subSkills,
                                        //   newSubSkill,
                                        // ];
                                      }}
                                    />
                                  );
                                }}
                              />
                            </div>
                          ) : null}
                          <div className="flex flex-col"></div>
                          {/* ) : null} */}
                        </div>

                        <div className="flex flex-col gap-y-3 items-start">
                          <Label>Selected Skills</Label>
                          {form.watch(`addedSkills.${index}.subSkills`).length >
                            0 &&
                          form.watch(`addedSkills.${index}.mainCategoryId`) ? (
                            <div className="flex flex-wrap gap-3 items-center">
                              {form
                                .watch(`addedSkills.${index}.subSkills`)
                                .map((subSkill, subIndex) => {
                                  return (
                                    subSkill.name && (
                                      <div
                                        key={subIndex}
                                        className="flex justify-between items-center px-2 py-1 text-sm rounded-full border border-input "
                                      >
                                        <p className="mr-3 text-sm">
                                          {subSkill.name}
                                        </p>
                                        <X
                                          className="w-4 h-4 cursor-pointer"
                                          onClick={() => {
                                            const currentSubSkills =
                                              form.getValues(
                                                `addedSkills.${index}.subSkills`,
                                              );

                                            const updatedSubSkills =
                                              currentSubSkills.filter(
                                                (_, i) => i !== subIndex,
                                              );

                                            form.setValue(
                                              `addedSkills.${index}.subSkills`,
                                              updatedSubSkills,
                                            );
                                          }}
                                        />
                                      </div>
                                    )
                                  );
                                })}
                            </div>
                          ) : (
                            <p>No skills selected.</p>
                          )}
                        </div>

                        <div
                          onClick={() => {
                            // form.setValue(
                            //   "addedSkills",
                            //   form
                            //     .getValues("addedSkills")
                            //     .filter(
                            //       (selectedSkill) =>
                            //         selectedSkill.mainCategoryId !=
                            //         addedSkill.mainCategoryId
                            //     )
                            // );
                            removeSkill(index);
                          }}
                          className="absolute  top-0 right-[4px] rounded hover:bg-secondary cursor-pointer p-1"
                        >
                          <X className="w-4 h-4" />
                        </div>
                      </div>
                      <Separator className="my-4" />
                    </div>
                  );
                })}
                <div className="flex justify-end">
                  <Button
                    variant="outline"
                    onClick={(e) => {
                      e.preventDefault();
                      addSkill({
                        mainCategoryId: 0,
                        subSkills: [],
                      });
                    }}
                  >
                    <PlusCircle className="mr-2" /> Add Skill
                  </Button>
                </div>
              </>
            ) : (
              <div></div>
            )}

            {/* <div className="w-full flex justify-end items-center mt-8 absolute bottom-0 pr-6">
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
                  onClick={() => onCancelProfileUpdate()}
                >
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
          </form>
        </FormProvider>
      </ScrollArea>
      <AddSkillDialog
        isOpen={isAddSkillDialogOpen}
        onOpenChange={setIsAddSkillDialogOpen}
      />
    </>
  );
};

export default AddSkillFormDialog;
