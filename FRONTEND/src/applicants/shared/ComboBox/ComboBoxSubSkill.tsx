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
import React, { useEffect, useState } from "react";

interface Props {
  defaultValue: string | null;
  mainSkillCategoryId: number;
  selectedSubSkills: {
    mainCategoryId: number | undefined;
    id: number | undefined;
    subSkillCategoryId: number | undefined;
    name: string | undefined;
  }[];
  onSelectSubSkill: (
    val: string,
    subSkillCategoryId: number,
    mainCategoryId: number
  ) => void;
}

export interface SubSkill {
  id: number;
  name: string;
  m_MainSkillCategoryId: number;
}

const subSkills = [
  // Sub-skills for Software Development
  {
    value: "1",
    label: "JavaScript",
    category: "Software Development",
  },
  {
    value: "2",
    label: "Python",
    category: "Software Development",
  },
  {
    value: "3",
    label: "C#",
    category: "Software Development",
  },
  {
    value: "4",
    label: "Java",
    category: "Software Development",
  },
  {
    value: "5",
    label: "Go",
    category: "Software Development",
  },

  // Sub-skills for Data Science and Analytics
  {
    value: "6",
    label: "Data Visualization",
    category: "Data Science and Analytics",
  },
  {
    value: "7",
    label: "Machine Learning",
    category: "Data Science and Analytics",
  },
  {
    value: "8",
    label: "Data Wrangling",
    category: "Data Science and Analytics",
  },
  {
    value: "9",
    label: "Big Data Analysis",
    category: "Data Science and Analytics",
  },
  {
    value: "10",
    label: "SQL",
    category: "Data Science and Analytics",
  },

  // Sub-skills for Cloud Computing
  {
    value: "11",
    label: "AWS",
    category: "Cloud Computing",
  },
  {
    value: "12",
    label: "Microsoft Azure",
    category: "Cloud Computing",
  },
  {
    value: "13",
    label: "Google Cloud Platform",
    category: "Cloud Computing",
  },
  {
    value: "14",
    label: "DevOps",
    category: "Cloud Computing",
  },
  {
    value: "15",
    label: "Kubernetes",
    category: "Cloud Computing",
  },

  // Sub-skills for Cybersecurity
  {
    value: "16",
    label: "Penetration Testing",
    category: "Cybersecurity",
  },
  {
    value: "17",
    label: "Risk Management",
    category: "Cybersecurity",
  },
  {
    value: "18",
    label: "Firewall Management",
    category: "Cybersecurity",
  },
  {
    value: "19",
    label: "Endpoint Security",
    category: "Cybersecurity",
  },
  {
    value: "20",
    label: "Incident Response",
    category: "Cybersecurity",
  },

  // Sub-skills for Digital Marketing
  {
    value: "21",
    label: "SEO",
    category: "Digital Marketing",
  },
  {
    value: "22",
    label: "Content Marketing",
    category: "Digital Marketing",
  },
  {
    value: "23",
    label: "Social Media Marketing",
    category: "Digital Marketing",
  },
  {
    value: "24",
    label: "Pay-Per-Click (PPC)",
    category: "Digital Marketing",
  },
  {
    value: "25",
    label: "Email Campaign Management",
    category: "Digital Marketing",
  },

  // Sub-skills for Graphic Design and Multimedia
  {
    value: "26",
    label: "Adobe Photoshop",
    category: "Graphic Design and Multimedia",
  },
  {
    value: "27",
    label: "Illustration",
    category: "Graphic Design and Multimedia",
  },
  {
    value: "28",
    label: "Video Editing",
    category: "Graphic Design and Multimedia",
  },
  {
    value: "29",
    label: "3D Modeling",
    category: "Graphic Design and Multimedia",
  },
  {
    value: "30",
    label: "Branding",
    category: "Graphic Design and Multimedia",
  },

  // Sub-skills for Web Development
  {
    value: "31",
    label: "HTML5",
    category: "Web Development",
  },
  {
    value: "32",
    label: "CSS3",
    category: "Web Development",
  },
  {
    value: "33",
    label: "React",
    category: "Web Development",
  },
  {
    value: "34",
    label: "Vue.js",
    category: "Web Development",
  },
  {
    value: "35",
    label: "WordPress",
    category: "Web Development",
  },

  // Sub-skills for Project Management
  {
    value: "36",
    label: "Agile Methodology",
    category: "Project Management",
  },
  {
    value: "37",
    label: "Scrum Framework",
    category: "Project Management",
  },
  {
    value: "38",
    label: "Project Scheduling",
    category: "Project Management",
  },
  {
    value: "39",
    label: "Risk Assessment",
    category: "Project Management",
  },
  {
    value: "40",
    label: "Budget Management",
    category: "Project Management",
  },
];

const ComboBoxSubSkill = ({
  defaultValue,
  mainSkillCategoryId,
  onSelectSubSkill,
  selectedSubSkills,
}: Props) => {
  const [open, setOpen] = React.useState(false);
  const [value, setValue] = React.useState(defaultValue);

  // const filteredSubSkills = subSkills.filter(
  //   (skill) => skill.category !== mainSkillCategory
  // );

  const {
    data: subSkills,
    isLoading,
    error,
  } = useQuery({
    queryFn: async () => {
      const response = await applicantApi.get<SubSkill[]>(
        "/api/masters/sub-skills"
      );
      return response.data;
    },
    queryKey: ["sub-skills"],
  });

  const [filteredSubSkills, setFilteredSubSkills] = useState<SubSkill[]>([]);

  useEffect(() => {
    if (subSkills) {
      setFilteredSubSkills(
        subSkills.filter(
          (subSkill) => subSkill.m_MainSkillCategoryId === mainSkillCategoryId
        )
      );
    }
  }, [subSkills, mainSkillCategoryId]);

  // Displaying loading or error messages
  if (isLoading) {
    return (
      <Button variant="outline" role="combobox" aria-expanded={open}>
        Loading Sub Skills...
      </Button>
    );
  }

  if (error) {
    return (
      <Button variant="outline" role="combobox" aria-expanded={open}>
        Error loading Sub Skills...
      </Button>
    );
  }

  if (!subSkills || subSkills.length === 0) {
    return (
      <Button variant="outline" role="combobox" aria-expanded={open}>
        No skills available
      </Button>
    );
  }

  const isSubSelected = (
    selectedSubSkills: {
      mainCategoryId?: number;
      subSkillCategoryId?: number;
      name?: string;
    }[],
    subSkillNameToFind: string
  ) => {
    const subSkill = selectedSubSkills.find(
      (sub) => sub.name === subSkillNameToFind
    );

    if (subSkill === undefined) {
      return false;
    }

    return true;
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className=" justify-between text-muted-foreground"
        >
          {selectedSubSkills.length > 0
            ? "Tap to add more..."
            : "Add Main Skill Categories"}
          <CaretSortIcon className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className=" p-0">
        <Command>
          <CommandInput placeholder="Search skill..." className="h-9" />
          <CommandList>
            <CommandEmpty>No Skill found.</CommandEmpty>
            <CommandGroup>
              {filteredSubSkills.map((sub, index) => (
                <CommandItem
                  key={index}
                  value={sub.name}
                  onSelect={(currentValue) => {
                    if (
                      selectedSubSkills.find(
                        (selected) => selected.name == sub.name
                      ) == undefined
                    ) {
                      onSelectSubSkill(
                        sub.name,
                        sub.id,
                        sub.m_MainSkillCategoryId
                      );
                      setOpen(false);
                    }
                  }}
                >
                  {sub.name}
                  <CheckIcon
                    className={cn(
                      "ml-auto h-4 w-4",
                      isSubSelected(selectedSubSkills, sub.name)
                        ? "opacity-100"
                        : "opacity-0"
                    )}
                  />
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

export default ComboBoxSubSkill;
