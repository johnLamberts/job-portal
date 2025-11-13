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
import React from "react";

interface Props {
  value: number | undefined | null;
  onSelectCertificate: (id: number) => void;
  selectedCertificates: Array<number | null | undefined>;
}
type Certificate = {
  id: number;
  name: string;
};

// const certificates = [
//   {
//     value: 1,
//     label: "AWS Certified Solutions Architect – Associate",
//   },
//   {
//     value: 2,
//     label: "Certified Ethical Hacker (CEH)",
//   },
//   {
//     value: 3,
//     label: "Google Data Analytics Professional Certificate",
//   },
//   {
//     value: 4,
//     label: "Cisco Certified Network Associate (CCNA)",
//   },
//   {
//     value: 5,
//     label: "Microsoft Certified: Azure Fundamentals",
//   },
//   {
//     value: 6,
//     label: "CompTIA Security+",
//   },
//   {
//     value: 7,
//     label: "Certified Information Systems Auditor (CISA)",
//   },
//   {
//     value: 8,
//     label: "HubSpot Content Marketing Certification",
//   },
//   {
//     value: 9,
//     label: "Adobe Certified Professional (ACP)",
//   },
//   {
//     value: 10,
//     label: "Certified Kubernetes Administrator (CKA)",
//   },
//   {
//     value: 11,
//     label: "Six Sigma Green Belt Certification",
//   },
//   {
//     value: 12,
//     label: "Salesforce Certified Administrator",
//   },
//   {
//     value: 13,
//     label: "TOGAF Certified",
//   },
//   {
//     value: 14,
//     label: "Google Cloud Professional Data Engineer",
//   },
//   {
//     value: 15,
//     label: "ITIL Foundation Certification",
//   },
//   {
//     value: 16,
//     label: "Certified Financial Planner (CFP)",
//   },
//   {
//     value: 17,
//     label: "Certified Digital Marketing Professional (CDMP)",
//   },
//   {
//     value: 18,
//     label: "Scrum Alliance Certified ScrumMaster (CSM)",
//   },
//   {
//     value: 19,
//     label: "Professional in Human Resources (PHR)",
//   },
//   {
//     value: 20,
//     label: "Certified Analytics Professional (CAP)",
//   },
// ];

const ComboBoxCertificate = ({
  value,
  onSelectCertificate,
  selectedCertificates,
}: Props) => {
  const [open, setOpen] = React.useState(false);
  const { data: certificates, isSuccess } = useQuery({
    queryFn: async () => {
      const response = await applicantApi.get<Certificate[]>(
        "/api/masters/certificates",
      );
      return response.data;
    },
    queryKey: ["certificates"],
    staleTime: Infinity,
  });
  if (!isSuccess) return <></>;
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className=" justify-between text-muted-foreground"
        >
          <div className="w-full text-ellipsis overflow-hidden text-left">
            {value
              ? certificates.find((certificate) => certificate.id === value)
                  ?.name
              : value === 0
                ? "Others"
                : "Select certificate..."}
          </div>
          <CaretSortIcon className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className=" p-0">
        <Command shouldFilter={true}>
          <CommandInput placeholder="Search certificate..." className="h-9" />
          <CommandList>
            <CommandEmpty>No certificate found.</CommandEmpty>
            <CommandGroup>
              {certificates
                .filter((d) => !selectedCertificates.some((c) => c === d.id))
                .map((certificate) => {
                  if (certificate.id !== 0)
                    return (
                      <CommandItem
                        key={certificate.name}
                        value={certificate.name}
                        onSelect={(currentValue) => {
                          onSelectCertificate(certificate.id);
                          setOpen(false);
                        }}
                      >
                        {certificate.name}
                        <CheckIcon
                          className={cn(
                            "ml-auto h-4 w-4",
                            value === certificate.id
                              ? "opacity-100"
                              : "opacity-0",
                          )}
                        />
                      </CommandItem>
                    );
                })}
            </CommandGroup>
          </CommandList>
        </Command>
        <Command>
          <CommandList>
            <CommandGroup>
              <CommandItem
                onSelect={() => {
                  onSelectCertificate(0);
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
export default ComboBoxCertificate;
