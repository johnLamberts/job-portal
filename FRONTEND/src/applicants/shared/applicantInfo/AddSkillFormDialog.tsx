import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Edit, PlusCircle } from "lucide-react";
import { useState } from "react";
import AddSkillDialog from "./AddSkillDialog";
import ComboBoxMainSkill, { MainSkill } from "../ComboBox/ComboBoxMainSkill";
import { SubSkill } from "../ComboBox/ComboBoxSubSkill";

type Props = {
  onNextPage: () => void; // This prop is used during registration for clicking "Next" btn
  onPrevPage: () => void; // This prop is used during registration for clicking "Prev" btn

  actionType: "afterRegistration" | "update"; // whether this modal is used after registration or for updating profile

  onSaveProfile: () => void; // This prop is used when updating profile

  onCancelProfileUpdate: () => void; // This prop is used when canceling profile update
};

// interface AddedSkill {
//   index: number;
//   mainSkill: MainSkill;
//   subSkill: SubSkill;
// }

interface AddedSkill {
  index: number;
  mainSkill: string;
}

const AddSkillFormDialog = ({
  onNextPage,
  onPrevPage,
  actionType,
  onSaveProfile,
  onCancelProfileUpdate,
}: Props) => {
  const [isAddSkillDialogOpen, setIsAddSkillDialogOpen] = useState(false);
  const [addedSkills, setAddedSkills] = useState<AddedSkill[]>([]);
  return (
    <>
      <div className="mt-3 pr-6">
        <DialogTitle className="text-center flex justify-center items-center gap-3 text-2xl font-bold mb-2">
          Skills
        </DialogTitle>
        <div className="w-[80%] mx-auto">
          <DialogDescription className="text-center text-muted-foreground text-sm">
            You can add or update your skills in your profile section
          </DialogDescription>
        </div>
      </div>
      <ScrollArea className="h-[calc(100vh-350px)] mt-2 pr-6 pb-6 relative">
        <form>
          <div className="grid grid-cols-2 gap-3 items-end mb-4 relative">
            <div className="flex flex-col">
              <div className="mb-2">
                {/* <Label className="text-muted-foreground font-semibold text-lg">
                  Main Category
                </Label> */}
                <Label className="text-muted-foreground font-semibold text-lg">
                  Skill Options
                </Label>
              </div>
              <ComboBoxMainSkill defaultValue={null} />
            </div>

            <div className="flex flex-col gap-1 items-start">
              <Label>If Others, specify: </Label>
              <input
                type="text"
                className="focus:outline-none block px-1 py-1 border-solid border-input w-full border-b-2"
              />
            </div>
          </div>
          {/* <Card className="hover:shadow-md  mb-4">
            <CardTitle>
              <CardContent className="px-4 py-2">
                <div className="flex justify-between items-center">
                  <CardTitle className="">React TypeScript</CardTitle>
                  <Button size="icon" variant="ghost">
                    <Edit />
                  </Button>
                </div>

                <CardDescription className="font-semibold">
                  Intermediate
                </CardDescription>
                <CardDescription className="text-muted-foreground">
                  2 years of experience
                </CardDescription>
              </CardContent>
            </CardTitle>
          </Card> */}

          {addedSkills.length != 0 ? (
            <>
              {addedSkills.map((skill, index) => {
                return (
                  <div className="grid grid-cols-2 gap-3 items-end mb-4 relative">
                    <div className="flex flex-col">
                      <div className="mb-2">
                        {/* <Label className="text-muted-foreground font-semibold text-lg">
                  Main Category
                </Label> */}
                        <Label className="text-muted-foreground font-semibold text-lg">
                          Skill Options
                        </Label>
                      </div>
                      <ComboBoxMainSkill defaultValue={null} />
                    </div>

                    <div className="flex flex-col gap-1 items-start">
                      <Label>If Others, specify: </Label>
                      <input
                        type="text"
                        className="focus:outline-none block px-1 py-1 border-solid w-full border-b-2"
                      />
                    </div>
                  </div>
                );
              })}
            </>
          ) : (
            <div></div>
          )}

          <div className="flex justify-end">
            <Button
              variant="outline"
              onClick={(e) => {
                e.preventDefault();
                const nextIndex =
                  addedSkills.length > 0
                    ? addedSkills[addedSkills.length - 1].index + 1
                    : 1;
                const newSkill: AddedSkill = {
                  index: nextIndex,
                  mainSkill: "",
                };
                setAddedSkills([...addedSkills, newSkill]);
                // setIsAddSkillDialogOpen(true);
              }}
            >
              <PlusCircle className="mr-2" /> Add Skill
            </Button>
          </div>
          {/* <div className="w-full flex justify-end items-center mt-8 absolute bottom-0 pr-6">
            <Button onClick={() => onNextPage()}>Next</Button>
          </div> */}
          {actionType === "afterRegistration" ? (
            <div className="flex justify-between items-center gap-3 mt-8">
              <Button variant="outline" onClick={() => onPrevPage()}>
                Previous
              </Button>
              <Button onClick={() => onNextPage()}>Next</Button>
            </div>
          ) : (
            <div className="flex justify-end items-center gap-2 mt-8">
              {/* This will be changed in to cancel */}
              <Button variant="outline" onClick={() => onCancelProfileUpdate()}>
                Cancel
              </Button>
              <Button onClick={() => onSaveProfile()}>Save</Button>
            </div>
          )}
        </form>
      </ScrollArea>
      <AddSkillDialog
        isOpen={isAddSkillDialogOpen}
        onOpenChange={setIsAddSkillDialogOpen}
      />
    </>
  );
};

export default AddSkillFormDialog;
