import BasicTextEditor from "@/applicants/shared/BasicTextEditor/BasicTextEditor";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { getLocationFromCode } from "@/helpers/countryCodeFormatter";
import { filterHtmlStringForDisplay } from "@/helpers/stringSanitizer";
import { cn } from "@/lib/utils";
import { blogPageRouteParams } from "@/models/adminModels/IBlog";
import { IArticle } from "@/models/applicantModels/IBlog";
import { 
  Calendar, 
  Clock, 
  Star, 
  ChevronRight, 
  User,
  Eye,
  TrendingUp 
} from "lucide-react";
import { ComponentProps, Fragment, useState, useMemo, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import TagsPopover from "./TagsPopover";

type ArticleListProps = {
  articleList: Array<IArticle>;
} & ComponentProps<"div">;

export const ArticleList = ({
  articleList,
  className,
  ...rest
}: ArticleListProps) => {
  const { country } = useParams<blogPageRouteParams>();
  const navigate = useNavigate();
  const [isMobile, setIsMobile] = useState(false);
  const [isTablet, setIsTablet] = useState(false);

  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 640);
      setIsTablet(window.innerWidth >= 640 && window.innerWidth < 1024);
    };
    checkScreenSize();
    window.addEventListener("resize", checkScreenSize);
    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

  return (
    <TooltipProvider delayDuration={300}>
      <div className={cn("space-y-4 sm:space-y-6", className)} {...rest}>
        {articleList.map((artc, index) => {
          const tags = artc.tags.split(",").filter(Boolean);
          const displayedTags = tags.slice(0, isMobile ? 2 : 3);
          const hasMoreTags = tags.length > (isMobile ? 2 : 3);

          const formattedDate = new Date(artc.createdDate).toLocaleDateString(
            "en-US",
            {
              month: isMobile ? "short" : "long",
              day: "numeric",
              year: "numeric",
            }
          );

          const truncateTitle = (title: string, maxLength: number) => {
            if (title.length <= maxLength) return title;
            return title.slice(0, maxLength) + "...";
          };

          return (
            <Fragment key={artc.id || index}>
              <Card
                className="group relative 
                hover:cursor-pointer hover:shadow-xl 
                transition-all duration-300 
               hover:border-primary hover:shadow-primary text-foreground hover:shadow-sm hover:cursor-pointer transition-shadow duration-200"
                
            //     className={`relative ${isSelected
            // ? "bg-active-card text-foreground shadow-md shadow-primary"
            // : "bg-card "
            // } `}
                onClick={() =>
                  navigate(
                    `/blog/${getLocationFromCode(artc.location)}/${
                      artc.category
                    }/${artc.id}`
                  )
                }
              >
                {/* Top Badges - Absolutely positioned */}
                <div className="absolute top-3 sm:top-4 left-3 sm:left-4 z-10 flex gap-2 flex-wrap max-w-[calc(100%-2rem)]">
                  <Badge className="border-primary/50 bg-background/95 backdrop-blur-sm text-primary flex gap-1.5 hover:bg-background shadow-md transition-all group-hover:scale-105 text-xs sm:text-sm">
                    <Calendar className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                    <span className="font-medium">{formattedDate}</span>
                  </Badge>
                  {artc.isFeatured && (
                    <Badge className="bg-amber-500/95 backdrop-blur-sm hover:bg-amber-500 text-white shadow-md transition-all group-hover:scale-105 animate-pulse text-xs sm:text-sm">
                      <Star className="w-3 h-3 sm:w-3.5 sm:h-3.5 mr-1 fill-white" />
                      Featured
                    </Badge>
                  )}
                </div>

                <CardContent className="p-0">
                  {/* Mobile & Tablet Layout - Vertical Stack */}
                  <div className="lg:hidden">
                    {/* Image First on Mobile */}
                    <div className="relative w-full">
                      <img
                        src={artc.thumbnail}
                        className="object-cover h-[200px] sm:h-[250px] w-full"
                        alt={artc.title}
                        loading="lazy"
                      />
                      {/* Gradient overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                      
                      {/* Category badge on image */}
                      <div className="absolute bottom-3 right-3 bg-primary/90 backdrop-blur-sm text-primary-foreground px-3 py-1.5 rounded-full text-xs font-semibold shadow-lg">
                        {artc.category}
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-4 sm:p-6 space-y-3">
                      {/* Title */}
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <h3 className="text-lg sm:text-xl font-bold text-foreground group-hover:text-primary transition-colors line-clamp-2 pt-6 sm:pt-8">
                            {isMobile && artc.title.length > 50
                              ? truncateTitle(artc.title, 50)
                              : artc.title}
                          </h3>
                        </TooltipTrigger>
                        {isMobile && artc.title.length > 50 && (
                          <TooltipContent className="max-w-xs">
                            <p>{artc.title}</p>
                          </TooltipContent>
                        )}
                      </Tooltip>

                      {/* Content Preview */}
                      <div className="relative">
                        <BasicTextEditor
                          readonly
                          className="h-fit text-sm sm:text-base text-muted-foreground line-clamp-3 [&_*]:line-clamp-3"
                          editorVal={filterHtmlStringForDisplay(artc.header)}
                        />
                        <div className="absolute bottom-0 left-0 right-0 h-6 bg-gradient-to-t from-background to-transparent pointer-events-none" />
                      </div>

                      <Separator className="my-3" />

                      {/* Tags */}
                      <div className="flex gap-2 flex-wrap">
                        {displayedTags.map((tag, tagIndex) => (
                          <Tooltip key={tagIndex}>
                            <TooltipTrigger asChild>
                              <div
                                className="rounded-md bg-muted hover:bg-primary hover:text-primary-foreground text-primary transition-all duration-300 hover:cursor-pointer px-3 py-1 text-xs sm:text-sm font-medium shadow-sm hover:shadow-md max-w-[120px] truncate"
                                onClick={(e) => e.stopPropagation()}
                              >
                                {tag.trim()}
                              </div>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>{tag.trim()}</p>
                            </TooltipContent>
                          </Tooltip>
                        ))}
                        {hasMoreTags && (
                          <div onClick={(e) => e.stopPropagation()}>
                            <TagsPopover artcTags={artc.tags} />
                          </div>
                        )}
                      </div>

                      {/* Author & Meta */}
                      <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-muted-foreground pt-2">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div className="flex items-center gap-2 hover:text-primary transition-colors">
                              <img
                                src={artc.authorPicture}
                                className="w-6 h-6 sm:w-8 sm:h-8 rounded-full object-cover border-2 border-muted"
                                alt={artc.authorName}
                                loading="lazy"
                              />
                              <span className="font-semibold max-w-[120px] truncate">
                                {artc.authorName}
                              </span>
                            </div>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>By {artc.authorName}</p>
                          </TooltipContent>
                        </Tooltip>

                        {artc.minutesRead && (
                          <>
                            <span className="text-muted-foreground/50">•</span>
                            <div className="flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5" />
                              <span>{artc.minutesRead} min</span>
                            </div>
                          </>
                        )}

                       
                      </div>

                      {/* Read More CTA */}
                      <div className="pt-2 opacity-0 group-hover:opacity-100 transition-all duration-300">
                        <div className="flex items-center gap-2 text-primary font-semibold text-sm">
                          <span>Read article</span>
                          <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Desktop Layout - Horizontal */}
                  <div className="hidden lg:grid lg:grid-cols-2 gap-6 xl:gap-8 p-6 xl:p-8 items-center">
                    {/* Left Content */}
                    <div className="flex flex-col gap-3 h-full justify-between pt-8">
                      {/* Title */}
                      <div className="space-y-3">
                        <h3 className="text-2xl xl:text-3xl font-bold text-foreground group-hover:text-primary transition-colors line-clamp-2">
                          {artc.title}
                        </h3>

                        {/* Content Preview */}
                        <div className="relative">
                          <BasicTextEditor
                            readonly
                            className="h-fit text-base leading-relaxed text-muted-foreground line-clamp-4 [&_*]:line-clamp-4"
                            editorVal={filterHtmlStringForDisplay(artc.header)}
                          />
                          <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-background to-transparent pointer-events-none" />
                        </div>
                      </div>

                      {/* Tags */}
                      <div>
                        <Separator className="mb-3" />
                        <div className="flex gap-2 flex-wrap mb-4">
                          {displayedTags.map((tag, tagIndex) => (
                            <Tooltip key={tagIndex}>
                              <TooltipTrigger asChild>
                                <div
                                  className="rounded-md bg-muted hover:bg-primary hover:text-primary-foreground text-primary transition-all duration-300 hover:cursor-pointer px-4 py-1.5 text-sm font-medium shadow-sm hover:shadow-md hover:scale-105 max-w-[150px] truncate"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  {tag.trim()}
                                </div>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>{tag.trim()}</p>
                              </TooltipContent>
                            </Tooltip>
                          ))}
                          {hasMoreTags && (
                            <div onClick={(e) => e.stopPropagation()}>
                              <TagsPopover artcTags={artc.tags} />
                            </div>
                          )}
                        </div>

                        {/* Author & Meta */}
                        <div className="flex items-center justify-between">
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <div className="flex items-center gap-3 hover:text-primary transition-colors group/author">
                                <img
                                  src={artc.authorPicture}
                                  className="w-10 h-10 rounded-full object-cover border-2 border-muted group-hover/author:scale-110 transition-transform"
                                  alt={artc.authorName}
                                  loading="lazy"
                                />
                                <div className="flex flex-col">
                                  <span className="font-semibold text-sm">
                                    {artc.authorName}
                                  </span>
                                  <span className="text-xs text-muted-foreground">
                                    Author
                                  </span>
                                </div>
                              </div>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>By {artc.authorName}</p>
                            </TooltipContent>
                          </Tooltip>

                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            {artc.minutesRead && (
                              <div className="flex items-center gap-1.5 hover:text-primary transition-colors">
                                <Clock className="w-4 h-4" />
                                <span>{artc.minutesRead} min read</span>
                              </div>
                            )}
                        
                          </div>
                        </div>
                      </div>

                      {/* Read More CTA */}
                      <div className="opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0">
                        <div className="flex items-center gap-2 text-primary font-semibold">
                          <span>Read full article</span>
                          <ChevronRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                        </div>
                      </div>
                    </div>

                    {/* Right Image */}
                    <div className="relative h-full min-h-[330px] xl:min-h-[380px]">
                      <img
                        src={artc.thumbnail}
                        className="object-cover h-full w-full rounded-2xl shadow-lg group-hover:shadow-2xl transition-all duration-300 group-hover:scale-[1.02]"
                        alt={artc.title}
                        loading="lazy"
                      />
                      {/* Gradient overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      
                      {/* Category badge on image */}
                      <div className="absolute bottom-4 right-4 bg-primary/90 backdrop-blur-sm text-primary-foreground px-4 py-2 rounded-full text-sm font-semibold shadow-lg transition-transform group-hover:scale-110">
                        {artc.category}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Fragment>
          );
        })}
      </div>
    </TooltipProvider>
  );
};
