import { Calendar, Clock, Eye, User } from "lucide-react";
import { memo, useMemo, useState, useEffect } from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface ArticleMetaProps {
  authorName?: string;
  minutesRead?: string;
  createdDate?: string;
  updatedDate?: string;
  viewCount?: string;
}

const ArticleMetadata = memo(
  ({
    authorName,
    minutesRead,
    createdDate,
    updatedDate,
    viewCount,
  }: ArticleMetaProps) => {
    const [isMobile, setIsMobile] = useState(false);
    const [isCompact, setIsCompact] = useState(false);

    useEffect(() => {
      const checkSize = () => {
        setIsMobile(window.innerWidth < 640);
        setIsCompact(window.innerWidth < 480);
      };

      checkSize();
      window.addEventListener("resize", checkSize);
      return () => window.removeEventListener("resize", checkSize);
    }, []);

    const formattedCreatedDate = useMemo(
      () =>
        new Date(createdDate as string).toLocaleDateString("en-us", {
          month: isCompact ? "short" : "long",
          day: "numeric",
          year: "numeric",
        }),
      [createdDate, isCompact]
    );

    const formattedUpdatedDate = useMemo(
      () =>
        updatedDate
          ? new Date(updatedDate).toLocaleDateString("en-US", {
              month: isCompact ? "short" : "long",
              day: "numeric",
              year: "numeric",
            })
          : null,
      [updatedDate, isCompact]
    );

    const truncateName = (name: string, maxLength: number) => {
      if (name.length <= maxLength) return name;
      return name.slice(0, maxLength) + "...";
    };

    return (
      <TooltipProvider delayDuration={300}>
        <div className="flex w-full flex-col sm:flex-row sm:justify-between sm:items-start gap-3 sm:gap-4 py-4 border-y border-border">
          {/* Left section - Author, Read time, Views */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-muted-foreground text-sm sm:text-base">
            {/* Author */}
            <div className="flex items-center gap-2 group">
              <User className="h-4 w-4 flex-shrink-0 transition-transform duration-200 group-hover:scale-110" />
              <Tooltip>
                <TooltipTrigger asChild>
                  <span className="text-sm sm:text-base font-medium">
                    By{" "}
                    <span className="text-primary font-semibold transition-colors duration-200">
                      {isCompact
                        ? truncateName(authorName || "", 15)
                        : authorName}
                    </span>
                  </span>
                </TooltipTrigger>
                {isCompact && (authorName?.length || 0) > 15 && (
                  <TooltipContent>
                    <p>By {authorName}</p>
                  </TooltipContent>
                )}
              </Tooltip>
            </div>

            {/* Separator */}
            <div className="hidden xs:block w-1 h-1 rounded-full bg-muted-foreground/30" />

            {/* Read time */}
            <div className="flex items-center gap-2 group">
              <Clock className="h-4 w-4 flex-shrink-0 transition-transform duration-200 group-hover:scale-110" />
              <span className="font-medium text-sm sm:text-base whitespace-nowrap">
                {minutesRead} min {isMobile ? "" : "read"}
              </span>
            </div>

            {/* Separator */}
            {viewCount !== undefined && (
              <div className="hidden xs:block w-1 h-1 rounded-full bg-muted-foreground/30" />
            )}

            {/* View count */}
            {viewCount !== undefined && (
              <div className="flex items-center gap-2 group">
                <Eye className="h-4 w-4 flex-shrink-0 transition-transform duration-200 group-hover:scale-110" />
                <span className="font-medium text-sm sm:text-base whitespace-nowrap">
                  {Number(viewCount).toLocaleString()} {isMobile ? "" : "views"}
                </span>
              </div>
            )}
          </div>

          {/* Right section - Dates */}
          <div className="flex flex-col gap-1 text-xs sm:text-sm text-muted-foreground">
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center gap-2 group hover:text-foreground transition-colors duration-200">
                  <Calendar className="h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0 transition-transform duration-200 group-hover:scale-110" />
                  <time dateTime={createdDate} className="whitespace-nowrap">
                    {isCompact ? "Pub: " : "Published: "}
                    {formattedCreatedDate}
                  </time>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>
                  Published on{" "}
                  {new Date(createdDate as string).toLocaleDateString("en-US", {
                    weekday: "long",
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
              </TooltipContent>
            </Tooltip>

            {formattedUpdatedDate && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex items-center gap-2 group hover:text-foreground transition-colors duration-200">
                    <Calendar className="h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0 transition-transform duration-200 group-hover:scale-110" />
                    <time dateTime={updatedDate} className="whitespace-nowrap">
                      {isCompact ? "Upd: " : "Updated: "}
                      {formattedUpdatedDate}
                    </time>
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p>
                    Last updated on{" "}
                    {new Date(updatedDate as string).toLocaleDateString(
                      "en-US",
                      {
                        weekday: "long",
                        month: "long",
                        day: "numeric",
                        year: "numeric",
                      }
                    )}
                  </p>
                </TooltipContent>
              </Tooltip>
            )}
          </div>
        </div>
      </TooltipProvider>
    );
  }
);

ArticleMetadata.displayName = "ArticleMetadata";

export { ArticleMetadata };
