import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Label } from "@/components/ui/label";
import { DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { PlusCircle, X } from "lucide-react";
import { useState } from "react";
import AddSkillDialog from "./AddSkillDialog";
import ComboBoxMainSkill, { MainSkill } from "../ComboBox/ComboBoxMainSkill";
import { Control, Controller, UseFormReturn } from "react-hook-form";
import { CreateUpdateApplicantSkillsRequest } from "@/models/applicantModels/applicantProfile";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { updateApplicantSkills } from "@/services/applicant/applicantProfileService";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "sonner";
import { AxiosError } from "axios";
import { ProfileRegistrationFormType } from "./ProfileRegistrationFormDialog";
import BasicTextEditor from "../BasicTextEditor/BasicTextEditor";
import { Input } from "@/components/ui/input";
import { applicantApi } from "@/services/axiosInstance";
// interface AddedSkill {
//   id: number | null;
//   mainCategoryId: number;
//   subSkillCategoryId: number;
// }

// const skillFormSchema = z.object({
//   addedSkills: z.array(
//     z.object({
//       mainCategoryId: z.number(),
//       other: z.string().optional(),
//       // subSkills: z
//       //   .array(
//       //     z.object({
//       //       id: z.number().optional(),
//       //       subSkillCategoryId: z.number().optional(),
//       //       mainCategoryId: z.number().optional(),
//       //       name: z.string().optional(),
//       //     }),
//       //   )
//       //   .default([]),
//     }),
//   ),
//   strongPoint: z.string(),
// });

// type SkillFormValues = z.infer<typeof skillFormSchema>;

type Props = {
  profileForm: UseFormReturn<ProfileRegistrationFormType>; // Pass the central form
  control: Control<ProfileRegistrationFormType>; // Pass the form control
  onNextPage: () => void; // This prop is used during registration for clicking "Next" btn
  onPrevPage: () => void; // This prop is used during registration for clicking "Prev" btn

  actionType: "afterRegistration" | "update"; // whether this modal is used after registration or for updating profile
  currentFormValues: CreateUpdateApplicantSkillsRequest[] | undefined;
  onSaveProfile: () => void; // This prop is used when updating profile

  onCancelProfileUpdate: () => void; // This prop is used when canceling profile update
};

const AddSkillFormDialog = ({
  profileForm,
  // control,
  onNextPage,
  onPrevPage,
  actionType,
  onSaveProfile,
  onCancelProfileUpdate,
}: Props) => {
  const [skillVal, setSkillVal] = useState<{
    skillId: number | undefined;
    other: string;
  }>({ skillId: undefined, other: "" });
  // const form = useForm<SkillFormValues>({
  //   resolver: zodResolver(skillFormSchema),
  //   defaultValues: {
  //     addedSkills: [{ mainCategoryId: undefined, subSkills: [] }],
  //   },
  // });
  const { data: mainSkills, isSuccess } = useQuery({
    queryFn: async () => {
      const response = await applicantApi.get<MainSkill[]>(
        "/api/masters/main-skills",
      );
      return response.data;
    },
    queryKey: ["main-skills"],
  });
  // const {
  //   fields: addedSkillFields,
  //   append: addSkill,
  //   remove: removeSkill,
  // } = useFieldArray({ control, name: "skills.addedSkills" });

  const [isAddSkillDialogOpen, setIsAddSkillDialogOpen] = useState(false);

  const [isRefetching, setIsRefetching] = useState(false);

  // Query existing Applicant skills
  // const {
  //   data: applicantSkills,
  //   isLoading,
  //   error,
  // } = useQuery({
  //   queryFn: getApplicantSkills,
  //   queryKey: ["applicantSkills"],
  //   enabled: actionType === "update",
  // });

  // useEffect(() => {
  //   if (
  //     actionType === "afterRegistration" &&
  //     currentFormValues?.length != undefined
  //   ) {
  //     console.log("Current Skill Form Values: ", currentFormValues);

  //     form.reset({
  //       addedSkills: groupSkillsByMain(undefined, currentFormValues),
  //     });
  //   } else {
  //     if (applicantSkills?.length && actionType === "update") {
  //       console.log("Fetched Applicant skills from API: ", applicantSkills);
  //       form.reset({
  //         addedSkills: groupSkillsByMain(applicantSkills, undefined),
  //       });
  //     }
  //   }
  // }, [applicantSkills, currentFormValues, actionType]);

  // const groupSkillsByMain = (
  //   skills: ApplicantSkillsResponseDto[] | undefined,
  //   currentFormValues: CreateUpdateApplicantSkillsRequest[] | undefined
  // ) => {
  //   // Holds Skill Main Category Id to track duplicates
  //   const foundMainCategoryIds: number[] = [];

  //   const groupedSkills: {
  //     id?: number;
  //     mainCategoryId?: number;
  //     subSkills: {
  //       subSkillCategoryId?: number;
  //       mainCategoryId?: number;
  //       name?: string;
  //     }[];
  //   }[] = [];

  //   // If get from API as response
  //   if (actionType === "update" && skills !== undefined) {
  //     skills.forEach((skill) => {
  //       if (
  //         skill.mainSkillCategoryId != undefined &&
  //         !foundMainCategoryIds.includes(skill.mainSkillCategoryId)
  //       ) {
  //         // Create an object that matches the groupedSkills shape
  //         const skillToGroup: {
  //           id?: number;
  //           mainCategoryId?: number;
  //           subSkills: {
  //             subSkillCategoryId?: number;
  //             mainCategoryId?: number;
  //             name?: string;
  //           }[];
  //         } = {
  //           id: skill.id,
  //           mainCategoryId: skill.mainSkillCategoryId,
  //           subSkills: [
  //             {
  //               subSkillCategoryId: skill.subSkillId,
  //               mainCategoryId: skill.mainSkillCategoryId,
  //               name: skill.subSkillName,
  //             },
  //           ], // insert the first record
  //         };

  //         // Push the skill to the grouped skill array
  //         groupedSkills.push(skillToGroup);

  //         // Push the main category id to the foundMainCategoryIds array
  //         foundMainCategoryIds.push(skill.mainSkillCategoryId);
  //       } else {
  //         // loop through each skill within the grouped skills
  //         groupedSkills.forEach((groupedSkill) => {
  //           if (groupedSkill.mainCategoryId == skill.mainSkillCategoryId) {
  //             groupedSkill.subSkills.push({
  //               subSkillCategoryId: skill.subSkillId,
  //               mainCategoryId: skill.mainSkillCategoryId,
  //               name: skill.subSkillName,
  //             });
  //           }
  //         });
  //       }
  //     });

  //     console.log("After Group: ", groupedSkills);
  //     return groupedSkills;
  //   }

  //   // If current values is passed as prop
  //   if (actionType === "afterRegistration" && currentFormValues !== undefined) {
  //     currentFormValues.forEach((skill) => {
  //       if (
  //         skill.mainCategoryId != undefined &&
  //         !foundMainCategoryIds.includes(skill.mainCategoryId)
  //       ) {
  //         // Create an object that matches the groupedSkills shape
  //         const skillToGroup: {
  //           id?: number;
  //           mainCategoryId?: number;
  //           subSkills: {
  //             subSkillCategoryId?: number;
  //             mainCategoryId?: number;
  //             name?: string;
  //           }[];
  //         } = {
  //           id: skill.id,
  //           mainCategoryId: skill.mainCategoryId,
  //           subSkills: [
  //             {
  //               subSkillCategoryId: skill.subSkillCategoryId,
  //               mainCategoryId: skill.mainCategoryId,
  //               name: skill.name,
  //             },
  //           ], // insert the first record
  //         };

  //         // Push the skill to the grouped skill array
  //         groupedSkills.push(skillToGroup);

  //         // Push the main category id to the foundMainCategoryIds array
  //         foundMainCategoryIds.push(skill.mainCategoryId);
  //       } else {
  //         // loop through each skill within the grouped skills
  //         groupedSkills.forEach((groupedSkill) => {
  //           if (groupedSkill.mainCategoryId == skill.mainCategoryId) {
  //             groupedSkill.subSkills.push({
  //               subSkillCategoryId: skill.subSkillCategoryId,
  //               mainCategoryId: skill.mainCategoryId,
  //               name: skill.name,
  //             });
  //             return;
  //           }
  //         });
  //       }
  //     });

  //     console.log("After Group: ", groupedSkills);
  //     return groupedSkills;
  //   }
  // };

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
  // const handleSaveSkills = (data: SkillFormValues) => {
  //   // profileForm.setValue("skills.addedSkills", updatedApplicantSkillsList);
  //   const updatedSkills = data.addedSkills.map((addedSkill) => {
  //     return { subSkills: addedSkill.subSkills };
  //   });
  //
  //   console.log("SubSkills to post: ", updatedSkills);
  //
  //   const updatedApplicantSkillsList: CreateUpdateApplicantSkillsRequest[] = [];
  //
  //   updatedSkills.forEach((updatedSkill) => {
  //     updatedSkill.subSkills.forEach((skill) => {
  //       if (
  //         skill.subSkillCategoryId != undefined &&
  //         skill.mainCategoryId != undefined
  //       )
  //         updatedApplicantSkillsList.push({
  //           id: skill.id,
  //           subSkillCategoryId: skill.subSkillCategoryId,
  //           mainCategoryId: skill.mainCategoryId,
  //           name: skill.name,
  //         });
  //     });
  //   });
  //
  //   if (actionType == "afterRegistration") {
  //     console.log("Current Form Skill list: ", updatedApplicantSkillsList);
  //     // Proceed to next page
  //     // onNextPage(updatedApplicantSkillsList);
  //     onComplete();
  //   } else {
  //     // Hit API and update applicant skills
  //     console.log("Final Skill list: ", updatedApplicantSkillsList);
  //     mutation.mutate(updatedApplicantSkillsList);
  //   }
  // };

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
      <div className="flex flex-col gap-y-3 items-center">
        <Label>Selected Skills</Label>
        <div className="flex flex-wrap gap-3 justify-center items-center w-1/2">
          {profileForm.watch(`skills.addedSkills`).map((subSkill, subIndex) => {
            const skillName =
              subSkill.mainCategoryId === 0
                ? subSkill.other
                : mainSkills?.find(
                    (skill) => skill.id === subSkill.mainCategoryId,
                  )?.name;
            return (
              <div
                key={subIndex}
                className="flex justify-between items-center px-2 py-1 text-sm rounded-full border border-input "
              >
                <p className="mr-3 text-sm">{skillName}</p>
                <X
                  className="w-4 h-4 cursor-pointer"
                  onClick={() => {
                    const currentSubSkills =
                      profileForm.getValues(`skills.addedSkills`);

                    const updatedSubSkills = currentSubSkills.filter(
                      (_, i) => i !== subIndex,
                    );

                    profileForm.setValue(
                      `skills.addedSkills`,
                      updatedSubSkills,
                      {
                        shouldDirty: updatedSubSkills.length > 0 ? true : false,
                      },
                    );
                  }}
                />
              </div>
            );
          })}
        </div>
      </div>
      <ScrollArea
        className="h-[calc(100vh-350px)] mt-2 pr-6 pb-6 relative"
        viewportRef={null}
      >
        <div className="h-full flex flex-col justify-between">
          <div>
            <div className="grid grid-cols-2 gap-x-6 items-start mb-4 relative">
              <div className="flex flex-col gap-y-2 w-[70%]">
                <div className="flex w-full relative">
                  <div className="flex flex-col gap-y-1 w-full">
                    <Label className="text-muted-foreground font-semibold text-sm">
                      Select Skill
                    </Label>

                    {isSuccess && (
                      <ComboBoxMainSkill
                        mainSkills={mainSkills}
                        selectedMainSkillId={skillVal.skillId}
                        onSelect={(val: number) => {
                          setSkillVal((prev) => ({ ...prev, skillId: val }));
                          // const currentSubSkills = profileForm.watch(
                          //   `skills.addedSkills.${index}.subSkills`,
                          // );
                          // Remove the selected sub skills not under the chosen main category
                          // const filteredSubSkills =
                          //   currentSubSkills.filter(
                          //     (curr) =>
                          //       curr.mainCategoryId !== field.value,
                          //   );
                          // //  const updatedSubSkills = currentSubSkills.filter(sub => sub.)
                          // profileForm.setValue(
                          //   `skills.addedSkills.${index}.subSkills`,
                          //   filteredSubSkills,
                          // );
                        }}
                        selectedMainSkills={profileForm
                          .getValues("skills.addedSkills")
                          .map((skill) => skill.mainCategoryId)}
                      />
                    )}
                    {/* <Controller */}
                    {/*   name={`skills.addedSkills.${profileForm.watch("skills.addedSkills").length}.mainCategoryId`} */}
                    {/*   control={control} */}
                    {/*   render={({ field }) => { */}
                    {/*     return ( */}
                    {/*     ); */}
                    {/*   }} */}
                    {/* /> */}

                    <p className="text-sm text-destructive">
                      {
                        profileForm.formState.errors.skills?.addedSkills?.[
                          profileForm.watch("skills.addedSkills").length
                        ]?.mainCategoryId?.message
                      }
                    </p>
                  </div>
                  <div className="flex justify-end absolute top-6 ml-4 left-full">
                    <Button
                      variant="outline"
                      onClick={(e) => {
                        e.preventDefault();
                        // console.log(skillVal);
                        const currentSkills =
                          profileForm.watch("skills.addedSkills");

                        if (
                          currentSkills.find(
                            (skill) =>
                              skill.mainCategoryId === skillVal.skillId,
                          ) &&
                          skillVal.skillId !== 0
                        )
                          return;

                        if (
                          (skillVal.skillId === 0 && skillVal.other === "") ||
                          skillVal.skillId === undefined
                        ) {
                          toast.warning("Please specify a skill");
                          return;
                        }

                        if (
                          skillVal.skillId === 0 &&
                          /[\W\d]/.test(skillVal.other)
                        ) {
                          toast.warning("Invalid skill");
                          return;
                        }

                        if (
                          skillVal.skillId === 0 &&
                          currentSkills.some((s) => s.other === skillVal.other)
                        ) {
                          toast.warning("Skill already selected");
                          return;
                        }

                        // console.log(currentSkills.length);
                        profileForm.setValue(
                          "skills.addedSkills",
                          [
                            ...currentSkills,
                            {
                              mainCategoryId: skillVal.skillId,
                              other:
                                skillVal.skillId != 0
                                  ? undefined
                                  : skillVal.other,
                            },
                          ],
                          { shouldDirty: true },
                        );
                        toast.success("Skill selected");
                        // reset other text field
                        setSkillVal((prev) => ({ ...prev, other: "" }));
                      }}
                    >
                      <PlusCircle className="mr-2" /> Add Skill
                    </Button>
                  </div>
                </div>

                {skillVal.skillId === 0 ? (
                  <div className="flex flex-col gap-y-1 ml-5">
                    <Label className="text-muted-foreground font-semibold text-sm">
                      If Others (Pls. Specify)
                    </Label>
                    <Input
                      // {...field}
                      value={skillVal.other}
                      onChange={(e) =>
                        setSkillVal((prev) => ({
                          ...prev,
                          other: e.target.value,
                        }))
                      }
                    />
                    {/* <Controller */}
                    {/*   name={`skills.addedSkills.${profileForm.watch("skills.addedSkills").length}.other`} */}
                    {/*   control={control} */}
                    {/*   render={({ field }) => { */}
                    {/*     return ( */}
                    {/**/}
                    {/*       //   <ComboBoxSubSkill */}
                    {/*       //     defaultValue={null} */}
                    {/*       //     mainSkillCategoryId={profileForm.watch( */}
                    {/*       //       `skills.addedSkills.${index}.mainCategoryId`, */}
                    {/*       //     )} */}
                    {/*       //     selectedSubSkills={field.value.map( */}
                    {/*       //       (selected) => { */}
                    {/*       //         return { */}
                    {/*       //           mainCategoryId: */}
                    {/*       //             selected.mainCategoryId, */}
                    {/*       //           id: selected.id, */}
                    {/*       //           subSkillCategoryId: */}
                    {/*       //             selected.subSkillCategoryId, */}
                    {/*       //           name: selected.name, */}
                    {/*       //         }; */}
                    {/*       //       }, */}
                    {/*       //     )} */}
                    {/*       //     onSelectSubSkill={( */}
                    {/*       //       val, */}
                    {/*       //       subSkillCategoryId, */}
                    {/*       //       mainCategoryId, */}
                    {/*       //     ) => { */}
                    {/*       //       const newSubSkill: { */}
                    {/*       //         subSkillCategoryId: number; */}
                    {/*       //         name: string; */}
                    {/*       //         mainCategoryId: number; */}
                    {/*       //       } = { */}
                    {/*       //         subSkillCategoryId: subSkillCategoryId, */}
                    {/*       //         name: val, */}
                    {/*       //         mainCategoryId, */}
                    {/*       //       }; */}
                    {/*       // */}
                    {/*       //       field.onChange([ */}
                    {/*       //         ...(field.value || []), */}
                    {/*       //         newSubSkill, */}
                    {/*       //       ]); */}
                    {/*       //     }} */}
                    {/*       //   /> */}
                    {/*     ); */}
                    {/*   }} */}
                    {/* /> */}

                    <p className="text-sm text-destructive">
                      {
                        profileForm.formState.errors.skills?.addedSkills
                          ?.message
                      }
                    </p>
                  </div>
                ) : null}
                <div className="flex flex-col"></div>
                {/* ) : null} */}
              </div>

              {/* <div */}
              {/*   onClick={() => { */}
              {/*     // form.setValue( */}
              {/*     //   "addedSkills", */}
              {/*     //   form */}
              {/*     //     .getValues("addedSkills") */}
              {/*     //     .filter( */}
              {/*     //       (selectedSkill) => */}
              {/*     //         selectedSkill.mainCategoryId != */}
              {/*     //         addedSkill.mainCategoryId */}
              {/*     //     ) */}
              {/*     // ); */}
              {/*     removeSkill(index); */}
              {/*   }} */}
              {/*   className="absolute  top-0 right-[4px] rounded hover:bg-secondary cursor-pointer p-1" */}
              {/* > */}
              {/*   <X className="w-4 h-4" /> */}
              {/* </div> */}
            </div>
            <Separator className="my-4" />
          </div>
          {/* {addedSkillFields.map((addedSkill, index) => { */}
          {/*   return ( */}
          {/**/}
          {/*   ); */}
          {/* })} */}
          {/* <div className="flex justify-end"> */}
          {/*   <Button */}
          {/*     variant="outline" */}
          {/*     onClick={(e) => { */}
          {/*       e.preventDefault(); */}
          {/*       addSkill({ */}
          {/*         mainCategoryId: 0, */}
          {/*         subSkills: [], */}
          {/*       }); */}
          {/*     }} */}
          {/*   > */}
          {/*     <PlusCircle className="mr-2" /> Add More */}
          {/*   </Button> */}
          {/* </div> */}
          {/* <div className="w-full flex justify-end items-center mt-8 absolute bottom-0 pr-6">
            <Button onClick={() => onNextPage()}>Next</Button>
          </div> */}
          <div>
            <DialogTitle className="text-center flex justify-center items-center gap-3 text-2xl font-bold mb-2">
              My Strong Point
            </DialogTitle>
            <div className="w-[80%] mx-auto mb-2">
              <DialogDescription className="text-center text-muted-foreground text-sm">
                "Tell us about yourself! Hightlight your skills, experiences,
                and what makes you stand out. Employers love getting to know the
                person behind the resume."
              </DialogDescription>
            </div>
            <Controller
              control={profileForm.control}
              name="skills.strongPoint"
              render={({ field }) => {
                return (
                  <BasicTextEditor
                    editorVal={field.value}
                    valSetter={field.onChange}
                  />
                );
              }}
            />
          </div>
          {actionType === "afterRegistration" ? (
            <div className="flex justify-between items-center gap-3 mt-8">
              <Button
                type="button"
                variant="outline"
                onClick={() => onPrevPage()}
              >
                Previous
              </Button>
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
        </div>
      </ScrollArea>
      <AddSkillDialog
        isOpen={isAddSkillDialogOpen}
        onOpenChange={setIsAddSkillDialogOpen}
      />
    </>
  );
};

export default AddSkillFormDialog;
