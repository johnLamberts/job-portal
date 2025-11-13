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
import { getSecurityQuestions } from "@/services/applicant/SecurityQuestionService";
import { CaretSortIcon } from "@radix-ui/react-icons";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

type ComboboxSecurityQuestionProps = {
  value?: number;
  valueChange?: (val: number) => void;
  selectedValues: Array<number>;
  disabled?: boolean;
};

const ComboboxSecurityQuestion = ({
  value,
  valueChange,
  selectedValues,
  disabled,
}: ComboboxSecurityQuestionProps) => {
  const [open, setOpen] = useState<boolean>(false);

  const { data: securityQuestions, isSuccess } = useQuery({
    queryKey: ["security-questions"],
    queryFn: getSecurityQuestions,
    staleTime: Infinity,
  });

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          disabled={disabled}
          role="combobox"
          aria-expanded={open}
          className="text-muted-foreground border-input justify-between w-full"
        >
          {value && isSuccess
            ? securityQuestions.find((e) => e.id === value)?.question
            : "Select Security Question"}
          <CaretSortIcon className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className=" p-0">
        <Command className="w-full" shouldFilter={true}>
          <CommandInput
            placeholder="Search Security Question..."
            className="h-9"
          />
          <CommandList>
            <CommandEmpty>No Security Questions found.</CommandEmpty>
            <CommandGroup>
              {isSuccess &&
                securityQuestions
                  .filter((sq) => !selectedValues.includes(sq.id))
                  .map((sq) => (
                    <CommandItem
                      key={sq.id}
                      value={sq.question}
                      onSelect={(currentValue) => {
                        if (valueChange) valueChange(sq.id);

                        setOpen(false);
                      }}
                    >
                      {sq.question}
                    </CommandItem>
                  ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

export default ComboboxSecurityQuestion;
