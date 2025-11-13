import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { getMonthNameFromNumber } from "@/helpers/dateFormatter";
import {
  blogPageRouteParams,
  ICategoryCount,
} from "@/models/adminModels/IBlog";
import { IArticle } from "@/models/applicantModels/IBlog";
import { useQuery } from "@tanstack/react-query";
import { FlagIcon, Home, Menu, Search, ChevronRight } from "lucide-react";
import { FC, ReactNode, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

const countries = [
  { label: "Philippines", url: "/blog/philippines" },
  { label: "Japan", url: "/blog/japan" },
  { label: "Korea", url: "/blog/korea" },
  { label: "China", url: "/blog/china" },
];

const BlogBreadcrumbs = () => {
  const { country, category, articleId, searchVal } =
    useParams<blogPageRouteParams>();

  const navigate = useNavigate();
  const location = useLocation();
  const containerRef = useRef<HTMLDivElement>(null);
  const [isOverflowing, setIsOverflowing] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const { data: article } = useQuery<IArticle>({
    queryKey: ["article", Number(articleId)],
  });

  const { data: categories } = useQuery<Array<ICategoryCount>>({
    queryKey: ["blog-categories", country],
  });

  // Check for overflow and screen size
  useEffect(() => {
    const checkOverflow = () => {
      if (containerRef.current) {
        const hasOverflow = 
          containerRef.current.scrollWidth > containerRef.current.clientWidth;
        setIsOverflowing(hasOverflow);
        setIsMobile(window.innerWidth < 640);
      }
    };

    checkOverflow();
    window.addEventListener("resize", checkOverflow);
    return () => window.removeEventListener("resize", checkOverflow);
  }, [country, category, articleId, searchVal, article]);

  // Truncate text function
  const truncateText = (text: string, maxLength: number) => {
    if (text.length <= maxLength) return text;
    return text.slice(0, maxLength) + "...";
  };

  // Get search value display
  const getSearchValue = () => {
    if (!searchVal) return "";
    
    let searchValue = searchVal;

    if (searchVal?.includes("$")) {
      if (searchVal.match(/\$[\w]*=/)) {
        const match = searchVal.match(/\$[\w]*=/)![0];
        searchValue = searchVal.match(/(?<=(\$\w+=))[\w\s\d\,]+/)![0];
        if (match.includes("month")) {
          searchValue = getMonthNameFromNumber(
            Number(searchVal.match(/(?<=(\$\w+=))[\w\s\d]+/)![0])
          );
        }
      }
    }
    return searchValue;
  };

  const searchValue = getSearchValue();

  // Calculate breadcrumb depth
  const breadcrumbDepth = 
    1 + // Home
    (country ? 1 : 0) + 
    (category || searchVal ? 1 : 0) + 
    (article ? 1 : 0);

  // Responsive max lengths based on screen size and depth
  const getMaxLength = () => {
    if (isMobile) {
      if (breadcrumbDepth >= 4) return 15;
      if (breadcrumbDepth === 3) return 20;
      return 25;
    }
    if (breadcrumbDepth >= 4) return 30;
    if (breadcrumbDepth === 3) return 40;
    return 50;
  };

  const maxLength = getMaxLength();

  return (
    <div className="relative" ref={containerRef}>
      <TooltipProvider delayDuration={300}>
        <Breadcrumb>
          <BreadcrumbList className="flex-nowrap overflow-x-auto scrollbar-hide scroll-smooth">
            {/* Home - Always visible */}
            <BreadcrumbItem className="flex-shrink-0">
              <BreadcrumbLink asChild>
                <Button
                  variant={"ghost"}
                  onClick={() => navigate("/blog")}
                  className="flex gap-1 items-center p-1 text-sm sm:text-base hover:scale-105 transition-transform duration-200"
                >
                  <Home size={18} className="sm:w-5 sm:h-5" />
                  <span className="hidden sm:inline">Blog</span>
                </Button>
              </BreadcrumbLink>
            </BreadcrumbItem>

            {country ? (
              <>
                <BreadcrumbSeparator className="flex-shrink-0">
                  <ChevronRight size={16} className="text-muted-foreground" />
                </BreadcrumbSeparator>
                <BreadcrumbItem className="flex-shrink-0">
                  <BreadcrumbPage className="flex gap-1 items-center">
                    <BreadcrumbLinkDropdown
                      data={countries}
                      trigger={
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button 
                              variant={"ghost"} 
                              className="p-1 text-sm sm:text-base hover:scale-105 transition-transform duration-200 max-w-[120px] sm:max-w-none"
                            >
                              <FlagIcon size={18} className="flex-shrink-0 sm:w-5 sm:h-5" />
                              <span className="truncate">
                                {truncateText(
                                  `${country[0].toUpperCase()}${country.slice(1)}`,
                                  isMobile ? 10 : 15
                                )}
                              </span>
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            {`${country[0].toUpperCase()}${country.slice(1)}`}
                          </TooltipContent>
                        </Tooltip>
                      }
                    />
                  </BreadcrumbPage>
                </BreadcrumbItem>
              </>
            ) : (
              location.pathname.includes("blog/search") && (
                <>
                  <BreadcrumbSeparator className="flex-shrink-0">
                    <ChevronRight size={16} className="text-muted-foreground" />
                  </BreadcrumbSeparator>
                  <BreadcrumbItem className="flex-shrink-0">
                    <BreadcrumbPage className="flex gap-1 items-center text-sm sm:text-base">
                      <Search size={18} className="flex-shrink-0 sm:w-5 sm:h-5" />
                      <span className="hidden sm:inline">Search</span>
                    </BreadcrumbPage>
                  </BreadcrumbItem>
                </>
              )
            )}

            {(category || searchVal) && (
              <>
                <BreadcrumbSeparator className="flex-shrink-0">
                  <ChevronRight size={16} className="text-muted-foreground" />
                </BreadcrumbSeparator>
                <BreadcrumbItem className="flex-shrink-0 min-w-0">
                  <BreadcrumbPage className="flex gap-1 items-center min-w-0">
                    {category && categories && (
                      <BreadcrumbLinkDropdown
                        data={categories.map((c) => ({
                          label: c.categoryName,
                          url: `/blog/${country}/${c.categoryName}`,
                        }))}
                        trigger={
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button 
                                variant={"ghost"} 
                                className="p-1 text-sm sm:text-base hover:scale-105 transition-transform duration-200 max-w-[150px] sm:max-w-[200px]"
                              >
                                <Menu size={18} className="flex-shrink-0 sm:w-5 sm:h-5" />
                                <span className="truncate">
                                  {truncateText(category, maxLength)}
                                </span>
                              </Button>
                            </TooltipTrigger>
                            {category.length > maxLength && (
                              <TooltipContent>
                                <p className="max-w-xs">{category}</p>
                              </TooltipContent>
                            )}
                          </Tooltip>
                        }
                      />
                    )}
                    {searchVal && (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className="text-sm sm:text-base px-2 py-1 bg-muted/50 rounded truncate max-w-[150px] sm:max-w-[200px] inline-block">
                            {truncateText(searchValue, maxLength)}
                          </span>
                        </TooltipTrigger>
                        {searchValue.length > maxLength && (
                          <TooltipContent>
                            <p className="max-w-xs">{searchValue}</p>
                          </TooltipContent>
                        )}
                      </Tooltip>
                    )}
                  </BreadcrumbPage>
                </BreadcrumbItem>
              </>
            )}

            {article && (
              <>
                <BreadcrumbSeparator className="flex-shrink-0">
                  <ChevronRight size={16} className="text-muted-foreground" />
                </BreadcrumbSeparator>
                <BreadcrumbItem className="flex-shrink-0 min-w-0">
                  <BreadcrumbPage className="text-sm sm:text-base min-w-0">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span className="inline-block truncate max-w-[150px] sm:max-w-[250px] md:max-w-[400px]">
                          {truncateText(article?.title || "", maxLength)}
                        </span>
                      </TooltipTrigger>
                      {(article?.title?.length || 0) > maxLength && (
                        <TooltipContent>
                          <p className="max-w-xs">{article?.title}</p>
                        </TooltipContent>
                      )}
                    </Tooltip>
                  </BreadcrumbPage>
                </BreadcrumbItem>
              </>
            )}
          </BreadcrumbList>
        </Breadcrumb>

        {/* Scroll indicator for overflow */}
        {isOverflowing && isMobile && (
          <div className="absolute -bottom-2 left-0 right-0 flex justify-center gap-1 sm:hidden">
            <div className="h-0.5 w-8 bg-gradient-to-r from-transparent via-primary/50 to-transparent rounded-full animate-pulse" />
          </div>
        )}
      </TooltipProvider>
    </div>
  );
};

const BreadcrumbLinkDropdown: FC<{
  trigger: ReactNode;
  data: Array<{ label: string; url: string }>;
}> = ({ trigger, data }) => {
  const navigate = useNavigate();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="max-w-[250px]">
        {data.map((d, index) => (
          <DropdownMenuItem
            key={index}
            onClick={() => navigate(d.url)}
            className="hover:cursor-pointer transition-colors duration-200"
          >
            <span className="truncate">{d.label}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default BlogBreadcrumbs;
