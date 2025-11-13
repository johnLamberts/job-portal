import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { applicantApi } from "@/services/axiosInstance";
import { CaretSortIcon, CheckIcon } from "@radix-ui/react-icons";
import { useQuery } from "@tanstack/react-query";
import React, { useEffect } from "react";
import AddSkillDialog from "../ApplicantInfoDialog/AddSkillDialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";

export interface MainSkill {
  id: number;
  name: string;
}

// const skillCategories = [
//   {
//     value: "1",
//     label: "Software Development",
//   },
//   {
//     value: "2",
//     label: "Data Science and Analytics",
//   },
//   {
//     value: "3",
//     label: "Cloud Computing",
//   },
//   {
//     value: "4",
//     label: "Cybersecurity",
//   },
//   {
//     value: "5",
//     label: "Digital Marketing",
//   },
//   {
//     value: "6",
//     label: "Project Management",
//   },
//   {
//     value: "7",
//     label: "Networking and IT Infrastructure",
//   },
//   {
//     value: "8",
//     label: "Graphic Design and Multimedia",
//   },
//   {
//     value: "9",
//     label: "Business Analysis",
//   },
//   {
//     value: "10",
//     label: "Financial Management",
//   },
//   {
//     value: "11",
//     label: "Artificial Intelligence and Machine Learning",
//   },
//   {
//     value: "12",
//     label: "Human Resources and Recruitment",
//   },
//   {
//     value: "13",
//     label: "Web Development",
//   },
//   {
//     value: "14",
//     label: "Database Management",
//   },
//   {
//     value: "15",
//     label: "Operations Management",
//   },
//   {
//     value: "16",
//     label: "Content Creation and Writing",
//   },
//   {
//     value: "17",
//     label: "Mobile App Development",
//   },
//   {
//     value: "18",
//     label: "Customer Relationship Management",
//   },
//   {
//     value: "19",
//     label: "Supply Chain and Logistics",
//   },
//   {
//     value: "20",
//     label: "Engineering and CAD",
//   },
// ];

interface Props {
  selectedMainSkillId: number | undefined;
  onSelect: (id: number) => void;
  selectedMainSkills?: number[]; // list of selected main skills
  mainSkills: MainSkill[];
}

const ComboBoxMainSkill = ({
  selectedMainSkillId,
  onSelect,
  selectedMainSkills,
  mainSkills,
}: Props) => {
  const [open, setOpen] = React.useState(false);
  // const [value, setValue] = React.useState(defaultValue);

  // Displaying loading or error messages
  // if (isLoading) {
  //   return (
  //     <Button variant="outline" role="combobox" aria-expanded={open}>
  //       Loading Main Skills...
  //     </Button>
  //   );
  // }
  //
  // if (error) {
  //   return (
  //     <Button variant="outline" role="combobox" aria-expanded={open}>
  //       Error loading skills
  //     </Button>
  //   );
  // }

  // Handle case where no skills are available
  if (!mainSkills || mainSkills.length === 0) {
    return (
      <Button variant="outline" role="combobox" aria-expanded={open}>
        No skills available
      </Button>
    );
  }

  const selectedSkill = mainSkills.find(
    (skillCategory) => skillCategory.id == selectedMainSkillId,
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className=" justify-between text-muted-foreground"
        >
          {selectedSkill ? selectedSkill.name : "Select Skill"}

          <CaretSortIcon className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className=" p-0">
        <Command>
          <CommandInput placeholder="Select Skill..." className="h-9" />
          <CommandList>
            <CommandEmpty>No Skill found.</CommandEmpty>
            <CommandGroup>
              <ScrollArea viewportRef={null}>
                {mainSkills &&
                  mainSkills
                    .filter((s) => s.id !== 0)
                    .map((skillCategory) => (
                      <CommandItem
                        className="hover:cursor-pointer"
                        key={skillCategory.id}
                        value={skillCategory.name}
                        onSelect={(currentValue) => {
                          if (
                            !selectedMainSkills
                              ?.filter((skillId) => skillId !== 0)
                              .includes(skillCategory.id)
                          ) {
                            onSelect(skillCategory.id);
                            setOpen(false);
                          } else {
                            toast.warning("Skill already selected!");
                          }
                        }}
                      >
                        {skillCategory.name}
                        <CheckIcon
                          className={cn(
                            "ml-auto h-4 w-4",
                            selectedMainSkills
                              ?.filter((skillId) => skillId !== 0)
                              .includes(skillCategory.id)
                              ? "opacity-100"
                              : "opacity-0",
                          )}
                        />
                      </CommandItem>
                    ))}
              </ScrollArea>
            </CommandGroup>
          </CommandList>
        </Command>
        <Command>
          <CommandList>
            <CommandGroup>
              <CommandItem
                onSelect={() => {
                  onSelect(0);
                  setOpen(false);
                }}
                className="cursor-pointer"
              >
                Others
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

export default ComboBoxMainSkill;
