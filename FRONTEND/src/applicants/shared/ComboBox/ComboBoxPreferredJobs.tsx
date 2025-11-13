import { useState } from "react";

import { CaretSortIcon, CheckIcon } from "@radix-ui/react-icons";

import { cn } from "@/lib/utils";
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

export const jobs = [
  { label: "Software Engineer", value: "software_engineer" },
  { label: "Data Scientist", value: "data_scientist" },
  { label: "Product Manager", value: "product_manager" },
  { label: "UX Designer", value: "ux_designer" },
  { label: "Marketing Specialist", value: "marketing_specialist" },
  { label: "Sales Executive", value: "sales_executive" },
  { label: "HR Manager", value: "hr_manager" },
  { label: "Backend Developer", value: "backend_developer" },
  { label: "Frontend Developer", value: "frontend_developer" },
  { label: "DevOps Engineer", value: "devops_engineer" },
  { label: "Quality Assurance Engineer", value: "qa_engineer" },
  { label: "Cloud Engineer", value: "cloud_engineer" },
  { label: "IT Support Specialist", value: "it_support" },
  { label: "Business Analyst", value: "business_analyst" },
  { label: "Cybersecurity Analyst", value: "cybersecurity_analyst" },
];

type Props = {
  onSelectPrefJob: (value: string) => void;
  selectedPrefJobs: { jobName: string }[];
};

const ComboBoxPreferredJobs = ({
  onSelectPrefJob,
  selectedPrefJobs,
}: Props) => {
  const [open, setOpen] = useState(false);

  const isJobSelected = (jobName: string) => {
    const foundSelectedPrefJob = selectedPrefJobs.find(
      (job) => job.jobName === jobName
    );

    if (foundSelectedPrefJob == undefined) {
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
          className="text-muted-foreground border-input justify-between"
        >
          {selectedPrefJobs.length > 0
            ? "Click to add more job preferences"
            : "Select to add job preferences..."}
          <CaretSortIcon className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className=" p-0">
        <Command className="w-full" shouldFilter={true}>
          <CommandInput placeholder="Search job..." className="h-9" />
          <CommandList>
            <CommandEmpty>No job found.</CommandEmpty>
            <CommandGroup>
              {jobs.map((job) => (
                <CommandItem
                  key={job.label}
                  value={job.label}
                  onSelect={(currentValue) => {
                    if (!isJobSelected(job.label)) {
                      onSelectPrefJob(job.label);
                      setOpen(false);
                    }
                  }}
                >
                  {job.label}
                  <CheckIcon
                    className={cn(
                      "ml-auto h-4 w-4",
                      isJobSelected(job.label) ? "opacity-100" : "opacity-0"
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

export default ComboBoxPreferredJobs;
