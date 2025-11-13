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
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { CommandSeparator } from "cmdk";

import { CheckIcon, PlusCircleIcon } from "lucide-react";
import React, { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

interface Props extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  selectedSkills: { skillName: string }[];
  onSelectSkill: (skillName: string) => void;
}

const subSkills = [
  // Sub-skills for Software Development
  {
    id: "1",
    label: "JavaScript",
    category: "Software Development",
  },
  {
    id: "2",
    label: "Python",
    category: "Software Development",
  },
  {
    id: "3",
    label: "C#",
    category: "Software Development",
  },
  {
    id: "4",
    label: "Java",
    category: "Software Development",
  },
  {
    id: "5",
    label: "Go",
    category: "Software Development",
  },

  // Sub-skills for Data Science and Analytics
  {
    id: "6",
    label: "Data Visualization",
    category: "Data Science and Analytics",
  },
  {
    id: "7",
    label: "Machine Learning",
    category: "Data Science and Analytics",
  },
  {
    id: "8",
    label: "Data Wrangling",
    category: "Data Science and Analytics",
  },
  {
    id: "9",
    label: "Big Data Analysis",
    category: "Data Science and Analytics",
  },
  {
    id: "10",
    label: "SQL",
    category: "Data Science and Analytics",
  },

  // Sub-skills for Cloud Computing
  {
    id: "11",
    label: "AWS",
    category: "Cloud Computing",
  },
  {
    id: "12",
    label: "Microsoft Azure",
    category: "Cloud Computing",
  },
  {
    id: "13",
    label: "Google Cloud Platform",
    category: "Cloud Computing",
  },
  {
    id: "14",
    label: "DevOps",
    category: "Cloud Computing",
  },
  {
    id: "15",
    label: "Kubernetes",
    category: "Cloud Computing",
  },

  // Sub-skills for Cybersecurity
  {
    id: "16",
    label: "Penetration Testing",
    category: "Cybersecurity",
  },
  {
    id: "17",
    label: "Risk Management",
    category: "Cybersecurity",
  },
  {
    id: "18",
    label: "Firewall Management",
    category: "Cybersecurity",
  },
  {
    id: "19",
    label: "Endpoint Security",
    category: "Cybersecurity",
  },
  {
    id: "20",
    label: "Incident Response",
    category: "Cybersecurity",
  },

  // Sub-skills for Digital Marketing
  {
    id: "21",
    label: "SEO",
    category: "Digital Marketing",
  },
  {
    id: "22",
    label: "Content Marketing",
    category: "Digital Marketing",
  },
  {
    id: "23",
    label: "Social Media Marketing",
    category: "Digital Marketing",
  },
  {
    id: "24",
    label: "Pay-Per-Click (PPC)",
    category: "Digital Marketing",
  },
  {
    id: "25",
    label: "Email Campaign Management",
    category: "Digital Marketing",
  },

  // Sub-skills for Graphic Design and Multimedia
  {
    id: "26",
    label: "Adobe Photoshop",
    category: "Graphic Design and Multimedia",
  },
  {
    id: "27",
    label: "Illustration",
    category: "Graphic Design and Multimedia",
  },
  {
    id: "28",
    label: "Video Editing",
    category: "Graphic Design and Multimedia",
  },
  {
    id: "29",
    label: "3D Modeling",
    category: "Graphic Design and Multimedia",
  },
  {
    id: "30",
    label: "Branding",
    category: "Graphic Design and Multimedia",
  },

  // Sub-skills for Web Development
  {
    id: "31",
    label: "HTML5",
    category: "Web Development",
  },
  {
    id: "32",
    label: "CSS3",
    category: "Web Development",
  },
  {
    id: "33",
    label: "React",
    category: "Web Development",
  },
  {
    id: "34",
    label: "Vue.js",
    category: "Web Development",
  },
  {
    id: "35",
    label: "WordPress",
    category: "Web Development",
  },

  // Sub-skills for Project Management
  {
    id: "36",
    label: "Agile Methodology",
    category: "Project Management",
  },
  {
    id: "37",
    label: "Scrum Framework",
    category: "Project Management",
  },
  {
    id: "38",
    label: "Project Scheduling",
    category: "Project Management",
  },
  {
    id: "39",
    label: "Risk Assessment",
    category: "Project Management",
  },
  {
    id: "40",
    label: "Budget Management",
    category: "Project Management",
  },
];

const ComboBoxSkills = ({ selectedSkills, onSelectSkill, ...props }: Props) => {
  const [open, setOpen] = React.useState(false);
  const [isAddSkillDialogOpen, setIsAddSkillDialogOpen] = useState(false);

  const handleAddSkillDialogOpen = () => {
    setIsAddSkillDialogOpen(true);
  };

  const handleAddSkill = (skillName: string) => {
    onSelectSkill(skillName);
  };

  return (
    <>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            {...props}
            variant="outline"
            role="combobox"
            type="button"
            aria-expanded={open}
            className=" justify-between text-muted-foreground"
          >
            {selectedSkills?.length
              ? "Tap to add more..."
              : "Add Preferred Skills"}
            <PlusCircleIcon className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className=" p-0">
          <div>
            <Command>
              <CommandInput placeholder="Search skill..." className="h-9" />
              <CommandList>
                <CommandEmpty>Not Skill Found</CommandEmpty>
                <CommandGroup>
                  {subSkills.map((sub, index) => (
                    <CommandItem
                      key={sub.label}
                      value={sub.label}
                      onSelect={(currentValue) => {
                        onSelectSkill(sub.label);
                      }}
                    >
                      {sub.label}
                      <CheckIcon
                        className={cn(
                          "ml-auto h-4 w-4",
                          selectedSkills?.some(
                            (selectedSkil) =>
                              selectedSkil.skillName == sub.label
                          )
                            ? "opacity-100"
                            : "opacity-0"
                        )}
                      />
                    </CommandItem>
                  ))}
                  <CommandSeparator />
                </CommandGroup>
              </CommandList>
            </Command>

            <Command>
              <CommandList>
                <CommandGroup>
                  <CommandItem
                    onSelect={handleAddSkillDialogOpen}
                    className="cursor-pointer"
                  >
                    Add Skill
                  </CommandItem>
                </CommandGroup>
              </CommandList>
            </Command>
          </div>
        </PopoverContent>
      </Popover>

      <AddSkillDialog
        isOpen={isAddSkillDialogOpen}
        onOpenChange={setIsAddSkillDialogOpen}
        onAddSkill={handleAddSkill}
      />
    </>
  );
};

export default ComboBoxSkills;

type AddSkillDialogProps = {
  isOpen: boolean;
  onOpenChange: (val: boolean) => void;
  onAddSkill: (skillName: string) => void;
};

const SkillNameSchema = z.object({
  skillName: z
    .string({ message: "Please enter the skill name" })
    .min(1, "Please enter the skill name"),
});

type SkillNameFormType = z.infer<typeof SkillNameSchema>;

const AddSkillDialog = ({
  isOpen,
  onOpenChange,
  onAddSkill,
}: AddSkillDialogProps) => {
  const form = useForm<SkillNameFormType>({
    resolver: zodResolver(SkillNameSchema),
  });

  const handleAddSkill = (formData: SkillNameFormType) => {
    const result = SkillNameSchema.safeParse(formData);
    if (result.success) {
      onAddSkill(result.data.skillName);
      form.reset();
      onOpenChange(false);
    } else {
      console.error(result.error.flatten().fieldErrors);
      const errors = result.error.flatten().fieldErrors;
      if (errors.skillName) {
        form.setError("skillName", { message: errors?.skillName[0] && "" });
      }
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add Preferred Skill</DialogTitle>
        </DialogHeader>

        <form
          onSubmit={form.handleSubmit(handleAddSkill)}
          className="space-y-5"
        >
          <div className="flex flex-col gap-y-4">
            <div className="flex flex-col gap-y-1">
              <Label htmlFor="name">Skill name</Label>
              <Controller
                name="skillName"
                control={form.control}
                render={({ field }) => (
                  <Input value={field.value} onChange={field.onChange} />
                )}
              />
              <p className="text-sm text-destructive">
                {form.formState.errors.skillName?.message}
              </p>
            </div>

            <DialogFooter>
              <Button
                type="button"
                onClick={() => handleAddSkill(form.getValues())}
              >
                Add
              </Button>
            </DialogFooter>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
