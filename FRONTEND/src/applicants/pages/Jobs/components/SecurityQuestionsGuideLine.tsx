import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Lock } from "lucide-react";
import { useState } from "react";

const SecurityQuestionsGuideline = () => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger
        className="ml-2"
        onMouseEnter={(e) => {
          e.preventDefault();
          setIsOpen(true);
        }}
        onMouseLeave={(e) => {
          e.preventDefault();
          setIsOpen(false);
        }}
      >
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="border-2 border-primary w-4 h-4 rounded-full flex justify-center items-center text-primary text-xs">
                i
              </div>
            </TooltipTrigger>
            <TooltipContent>Security Questions</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[350px] flex flex-col gap-2">
        <div className="text-primary">
          {/* Header */}
          <span className="flex gap-2 items-start">
            {/* Title */}
            <Lock className="w-8" />
            <span className="flex flex-col">
              <p className="font-bold text-lg">Security Questions Guideline</p>
            </span>
          </span>
          <span>
            <p className="text-xs font-semibold">
              Here are the guidelines for security questions incase of forgotten
              passwords.
            </p>
          </span>
        </div>
        <div className="text-xs">
          {/* Description */}
          <span>
            <p className="font-semibold">
              To help you secure your account further, security questions serves
              as other ways to retrieve your account. Below are the things to
              consider when adding security questions:
            </p>
            <ul className="ml-8 list-outside list-disc text-justify">
              <li>
                <b>Answers that are not easily found online </b>
                (e.g., not publicly available on social media).
              </li>
              <li>
                <b>Answers that are not easily guessed </b>
                (avoid common answers like "blue" for favorite color).
              </li>
              <li>
                <b>Questions with a broad range of possible answers </b>
                (limits brute-force guessing).
              </li>
              <li>
                <b>Consistent answers over time </b>
                (so users can reliably recall them).
              </li>
            </ul>
          </span>
        </div>
      </PopoverContent>
    </Popover>
  );
};
export default SecurityQuestionsGuideline;
