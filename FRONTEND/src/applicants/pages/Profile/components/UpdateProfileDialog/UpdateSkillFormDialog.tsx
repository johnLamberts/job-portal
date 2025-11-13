import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Label } from "@/components/ui/label";
import { DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { PlusCircle, X } from "lucide-react";
import { useEffect, useState } from "react";
import AddSkillDialog from "./AddSkillDialog";
import ComboBoxMainSkill, {
  MainSkill,
} from "@/applicants/shared/ComboBox/ComboBoxMainSkill";
import { z } from "zod";
import { FormProvider, useForm } from "react-hook-form";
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
import { applicantApi } from "@/services/axiosInstance";
import { Input } from "@/components/ui/input";
import { current } from "@reduxjs/toolkit";

const updateSkillSchema = z.object({
  addedSkills: z.array(
    z.object({
      id: z.number().optional(),
      mainCategoryId: z.number(),
      other: z.string().optional(),
    }),
  ),
});
type SkillFormValues = z.infer<typeof updateSkillSchema>;

type Props = {
  onSaveProfile: () => void; // This prop is used when updating profile

  onCancelProfileUpdate: () => void; // This prop is used when canceling profile update
};

const UpdateSkillFormDialog = ({
  onSaveProfile,
  onCancelProfileUpdate,
}: Props) => {
  const form = useForm<SkillFormValues>({
    resolver: zodResolver(updateSkillSchema),
    defaultValues: {
      addedSkills: [],
    },
  });

  const [isAddSkillDialogOpen, setIsAddSkillDialogOpen] = useState(false);

  const [skillVal, setSkillVal] = useState<{
    skillId: number | undefined;
    other: string;
  }>({ skillId: undefined, other: "" });
  const { data: mainSkills, isSuccess: mainSkillIsSuccess } = useQuery({
    queryFn: async () => {
      const response = await applicantApi.get<MainSkill[]>(
        "/api/masters/main-skills",
      );
      return response.data;
    },
    queryKey: ["main-skills"],
  });
  const [isRefetching, setIsRefetching] = useState(false);

  // Query existing Applicant skills
  const { data: applicantSkills } = useQuery({
    queryFn: getApplicantSkills,
    queryKey: ["applicantSkills"],
  });

  useEffect(() => {
    if (applicantSkills?.length) {
      console.log("Fetched Applicant skills from API: ", applicantSkills);
      form.reset({
        addedSkills: groupSkillsByMain(applicantSkills, undefined),
      });
    }
  }, [applicantSkills]);

  const groupSkillsByMain = (
    skills: ApplicantSkillsResponseDto[] | undefined,
    // currentFormValues: CreateUpdateApplicantSkillsRequest[] | undefined,
  ) => {
    // Holds Skill Main Category Id to track duplicates
    const foundMainCategoryIds: number[] = [];

    const groupedSkills: {
      id?: number;
      mainCategoryId?: number;
      other?: string;
    }[] = [];

    // If get from API as response
    if (skills !== undefined) {
      skills.forEach((skill) => {
        const skillToGroup: {
          id?: number;
          mainCategoryId?: number;
          other?: string;
        } = {
          id: skill.id,
          mainCategoryId: skill.mainSkillCategoryId,
          other: skill.other ?? undefined,
          // insert the first record
        };

        // Push the skill to the grouped skill array
        groupedSkills.push(skillToGroup);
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
    const updatedSkills = data.addedSkills;

    console.log("SubSkills to post: ", updatedSkills);
    // return;

    toast.promise(mutation.mutateAsync({ AddedSkills: updatedSkills }), {
      loading: "Updating Skills...",
    });
    // const updatedApplicantSkillsList: CreateUpdateApplicantSkillsRequest[] = [];

    // updatedSkills.forEach((updatedSkill) => {
    //   updatedSkillforEach((skill) => {
    //     if (
    //       skill.subSkillCategoryId != undefined &&
    //       skill.mainCategoryId != undefined
    //     )
    //       updatedApplicantSkillsList.push({
    //         id: skill.id,
    //         mainCategoryId: skill.mainCategoryId,
    //         name: skill.name,
    //       });
    //   });
    // });

    // Hit API and update applicant skills
    // console.log("Final Skill list: ", updatedApplicantSkillsList);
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
      <div className="flex flex-col gap-y-3 items-center">
        <Label>Selected Skills</Label>
        {form.watch(`addedSkills`).length > 0 && form.watch(`addedSkills`) ? (
          <div className="flex flex-wrap gap-3 justify-center items-center w-1/2">
            {form.watch(`addedSkills`).map((subSkill, subIndex) => {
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
                      const currentSubSkills = form.getValues(`addedSkills`);

                      const updatedSubSkills = currentSubSkills.filter(
                        (_, i) => i !== subIndex,
                      );

                      form.setValue(`addedSkills`, updatedSubSkills, {
                        shouldDirty: true,
                      });
                    }}
                  />
                </div>
              );
            })}
          </div>
        ) : (
          <p>No skills selected.</p>
        )}
      </div>
      <ScrollArea
        className="max-h-[500px] mt-2 pr-6 relative"
        viewportRef={null}
      >
        <FormProvider {...form}>
          <form
            onSubmit={form.handleSubmit(
              (data) => {
                handleSaveSkills(data);
              },
              (errors) => {
                console.log("Error on form submit: ", errors);
              },
            )}
          >
            {/* <form */}
            {/*   onSubmit={(e) => { */}
            {/*     e.preventDefault(); */}
            {/*     console.log(form.watch("addedSkills")); */}
            {/*     console.log(form.formState.isValid); */}
            {/*     console.log(form.formState.errors); */}
            {/*     console.log("test"); */}
            {/*   }} */}
            {/* > */}
            <div>
              <div className="grid md:grid-cols-2 gap-x-6 items-start relative">
                <div className="flex flex-col gap-y-2 w-[70%]">
                  <div className="flex w-full relative">
                    <div className="flex flex-col gap-y-1 w-full">
                      <Label className="text-muted-foreground font-semibold text-sm">
                        Select Skill
                      </Label>
                      {mainSkillIsSuccess && (
                        <ComboBoxMainSkill
                          mainSkills={mainSkills}
                          selectedMainSkillId={skillVal.skillId}
                          onSelect={(val: number) => {
                            setSkillVal((prev) => ({ ...prev, skillId: val }));
                            //   field.onChange(val);
                            //   const currentSubSkills = form.watch(
                            //     `addedSkills.${index}.subSkills`,
                            //   );
                            //   // Remove the selected sub skills not under the chosen main category
                            //   const filteredSubSkills = currentSubSkills.filter(
                            //     (curr) => curr.mainCategoryId !== field.value,
                            //   );
                            //   //  const updatedSubSkills = currentSubSkills.filter(sub => sub.)
                            //   form.setValue(
                            //     `addedSkills.${index}.subSkills`,
                            //     filteredSubSkills,
                            //   );
                            // }
                          }}
                          selectedMainSkills={form
                            .getValues("addedSkills")
                            .map((skill) => skill.mainCategoryId)}
                        />
                      )}

                      {/* <Controller */}
                      {/*   name={`addedSkills.${index}.mainCategoryId`} */}
                      {/*   control={control} */}
                      {/*   render={({ field }) => { */}
                      {/*     return ( */}
                      {/**/}
                      {/*     ); */}
                      {/*   }} */}
                      {/* /> */}

                      <p className="text-sm text-destructive">
                        {
                          form.formState.errors.addedSkills?.[
                            form.watch("addedSkills").length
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
                          const currentSkills = form.watch("addedSkills");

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
                            currentSkills.some(
                              (s) => s.other === skillVal.other,
                            )
                          ) {
                            toast.warning("Skill already selected");
                            return;
                          }

                          // console.log(currentSkills.length);
                          form.setValue(
                            "addedSkills",
                            [
                              ...currentSkills,
                              {
                                id: undefined,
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

                  {skillVal.skillId === 0 && (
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
                      {/*   name={`addedSkills.${index}.subSkills`} */}
                      {/*   control={control} */}
                      {/*   render={({ field }) => { */}
                      {/*     return ( */}
                      {/*       <ComboBoxSubSkill */}
                      {/*         defaultValue={null} */}
                      {/*         mainSkillCategoryId={form.watch( */}
                      {/*           `addedSkills.${index}.mainCategoryId`, */}
                      {/*         )} */}
                      {/*         selectedSubSkills={field.value.map((selected) => { */}
                      {/*           return { */}
                      {/*             mainCategoryId: selected.mainCategoryId, */}
                      {/*             id: selected.id, */}
                      {/*             subSkillCategoryId: */}
                      {/*               selected.subSkillCategoryId, */}
                      {/*             name: selected.name, */}
                      {/*           }; */}
                      {/*         })} */}
                      {/*         onSelectSubSkill={( */}
                      {/*           val, */}
                      {/*           subSkillCategoryId, */}
                      {/*           mainCategoryId, */}
                      {/*         ) => { */}
                      {/*           const newSubSkill: { */}
                      {/*             subSkillCategoryId: number; */}
                      {/*             name: string; */}
                      {/*             mainCategoryId: number; */}
                      {/*           } = { */}
                      {/*             subSkillCategoryId: subSkillCategoryId, */}
                      {/*             name: val, */}
                      {/*             mainCategoryId, */}
                      {/*           }; */}
                      {/**/}
                      {/*           field.onChange([ */}
                      {/*             ...(field.value || []), */}
                      {/*             newSubSkill, */}
                      {/*           ]); */}
                      {/*           // const currentSubSkills = */}
                      {/*           //   form.getValues( */}
                      {/*           //     `addedSkills.${index}.subSkills` */}
                      {/*           //   ) || []; */}
                      {/*           // form.setValue( */}
                      {/*           //   `addedSkills.${index}.subSkills`, */}
                      {/*           //   [...currentSubSkills, newSubSkill] */}
                      {/*           // ); */}
                      {/**/}
                      {/*           // addedSkill.subSkills = [ */}
                      {/*           //   ...addedSkill.subSkills, */}
                      {/*           //   newSubSkill, */}
                      {/*           // ]; */}
                      {/*         }} */}
                      {/*       /> */}
                      {/*     ); */}
                      {/*   }} */}
                      {/* /> */}

                      <p className="text-sm text-destructive">
                        {form.formState.errors.addedSkills?.message}
                      </p>
                    </div>
                  )}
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
              {/* <Separator className="my-4" /> */}
            </div>
            {/* {addedSkillFields.length > 0 ? ( */}
            {/*   <> */}
            {/*     {addedSkillFields.map((addedSkill, index) => { */}
            {/*       return ( */}
            {/**/}
            {/*       ); */}
            {/*     })} */}
            {/*     <div className="flex justify-end"> */}
            {/*       <Button */}
            {/*         variant="outline" */}
            {/*         onClick={(e) => { */}
            {/*           e.preventDefault(); */}
            {/*           addSkill({ */}
            {/*             mainCategoryId: 0, */}
            {/*             subSkills: [], */}
            {/*           }); */}
            {/*         }} */}
            {/*       > */}
            {/*         <PlusCircle className="mr-2" /> Add More */}
            {/*       </Button> */}
            {/*     </div> */}
            {/*   </> */}
            {/* ) : ( */}
            {/*   <div className="flex justify-center"> */}
            {/*     <Button */}
            {/*       variant="outline" */}
            {/*       onClick={(e) => { */}
            {/*         e.preventDefault(); */}
            {/*         addSkill({ */}
            {/*           mainCategoryId: 0, */}
            {/*           subSkills: [], */}
            {/*         }); */}
            {/*       }} */}
            {/*     > */}
            {/*       <PlusCircle className="mr-2" /> Add Skill */}
            {/*     </Button> */}
            {/*   </div> */}
            {/* )} */}

            {/* <div className="w-full flex justify-end items-center mt-8 absolute bottom-0 pr-6">
            <Button onClick={() => onNextPage()}>Next</Button>
          </div> */}
          </form>
        </FormProvider>
      </ScrollArea>
      <div className="flex justify-end items-center gap-2 mr-8">
        {/* This will be changed in to cancel */}
        <Button variant="outline" onClick={() => onCancelProfileUpdate()}>
          Cancel
        </Button>
        <Button
          disabled={mutation.isPending || !form.formState.isDirty}
          onClick={form.handleSubmit(
            (data) => {
              handleSaveSkills(data);
            },
            (errors) => {
              console.log("Error on form submit: ", errors);
            },
          )}
        >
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
      <AddSkillDialog
        isOpen={isAddSkillDialogOpen}
        onOpenChange={setIsAddSkillDialogOpen}
      />
    </>
  );
};

export default UpdateSkillFormDialog;
