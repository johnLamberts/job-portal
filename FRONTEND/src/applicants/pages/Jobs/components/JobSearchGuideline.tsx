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
import { SearchIcon } from "lucide-react";
import { useState } from "react";

const JobSearchGuideline = () => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger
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
              <div className="border-2 border-primary w-6 h-6 rounded-full flex justify-center items-center text-primary">
                i
              </div>
            </TooltipTrigger>
            <TooltipContent>Search Tips</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[350px] flex flex-col gap-2">
        <div className="text-primary">
          {/* Header */}
          <span className="flex gap-2 items-start">
            {/* Title */}
            <SearchIcon className="w-8" />
            <span className="flex flex-col">
              <p className="font-bold text-lg">Search Tips for Finding Jobs</p>
            </span>
          </span>
          <span>
            <p className="text-xs font-semibold">
              Using foreign language characters or translations in your search
              may limit job results.
            </p>
          </span>
        </div>
        <div className="text-xs">
          {/* Description */}
          <span>
            <p className="font-semibold">
              To help you get better results when searching for job
              opportunities, we recommend the following:
            </p>
            <ul className="ml-8 list-outside list-disc text-justify">
              <li>
                <b>Use general English keywords </b>
                related to the job function, such as "sales", "customer
                service", "software engineer", "marketing", other ketwords.
              </li>
              <li>
                <b>Try variations of the role name </b>
                if your first search doesn't produce expected results. For
                example: "data analyst", "data scientist", or "business
                analyst".
              </li>
              <li>
                <b>Include relevant industry terms </b>
                (e.g., "BPO", "FMCG", "start-up") to refine your search.
              </li>
              <li>
                <b>Use Advanced filters </b>
                to narrow results by language, location, employment type, or
                others.
              </li>
              <li>
                <b>Check creative job titles. </b>
                There are some employers that use innovative job titles like
                "Career Growth". Searching with related functional keywords can
                still bring them up.
              </li>
            </ul>
          </span>
        </div>
      </PopoverContent>
    </Popover>
  );
};
export default JobSearchGuideline;
