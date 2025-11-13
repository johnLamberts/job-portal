import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { getLocationFromCode } from "@/helpers/countryCodeFormatter";
import {
  blogPageRouteParams,
  SearchArticleType,
} from "@/models/adminModels/IBlog";
import { IArticle } from "@/models/applicantModels/IBlog";
import { getAllBlogs } from "@/services/common/blogService";
import { useQuery } from "@tanstack/react-query";
import { Calendar, ChevronRight, Clock, Eye, Search, User } from "lucide-react";
import { ComponentProps, FC, useEffect, useState, memo, useMemo, lazy, Suspense } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArticleList } from "./Components/ArticleList";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import PaginatedLinks from "@/components/PaginatedLinks/PaginatedLinks";
import { filterHtmlStringForDisplay } from "@/helpers/stringSanitizer";
import TagsPopover from "./Components/TagsPopover";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

// Lazy load the editor since it's heavy
const BasicTextEditor = lazy(() => import("@/applicants/shared/BasicTextEditor/BasicTextEditor"));

const AllBlog = () => {

  const { country } = useParams<blogPageRouteParams>();
  const [page, setPage] = useState<number>(1);
  const [search, setSearch] = useState<string>("");
  const [searchType, setSearchType] = useState<SearchArticleType>("all");


  const { data: articles, isSuccess, isLoading } = useQuery({
    queryKey: ["articles", page, search, searchType],
    queryFn: () => getAllBlogs({ page, pageSize: 5, searchType, search }),
    staleTime: 1000 * 60 * 5, // 5 minutes instead of Infinity for fresher data
    placeholderData: (prev) => prev, // Keep previous data while fetching
  });



  useEffect(() => {
    if (!!country) {
      setSearchType("country");
      setSearch(country);
      setPage(1); // Reset to first page when country changes
    } else {
      setSearchType("all");
      setSearch("");
      setPage(1);
    }
  }, [country]);

  const handlePageChange = (selectedPageNum: number) => {
    setPage(selectedPageNum);
    // Scroll to top when page changes
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNextPage = () => {
    setPage(page + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePreviousPage = () => {
    setPage(page - 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Memoize article list to avoid recalculation
  const displayedArticles = useMemo(() => {
    if (!articles?.items) return [];
    return page < 2
      ? articles.items.filter((_, index) => index !== 0)
      : articles.items;
  }, [articles?.items, page]);

  return (
   <div className="">
      <div>
        {/* Loading State */}
        {isLoading && (
          <div className="space-y-4 p-2 sm:p-4">
            <Skeleton className="h-[250px] sm:h-[350px] md:h-[400px] w-full rounded-lg" />
            <Skeleton className="h-[150px] sm:h-[180px] md:h-[200px] w-full rounded-lg" />
            <Skeleton className="h-[150px] sm:h-[180px] md:h-[200px] w-full rounded-lg" />
          </div>
        )}

        {/* Main content */}
        {isSuccess && articles.items.length > 0 ? (
          <>
            <p className="text-2xl sm:text-3xl md:text-4xl text-primary font-bold m-2 sm:m-4">
              Latest Articles
            </p>
            <div className="flex flex-col gap-2">
              {page === 1 && (
                <LatestArticle
                  className="bg-slate-50 rounded-lg ml-2 sm:ml-4 mr-2 shadow-lg hover:scale-[1.005] transition-all duration-300 hover:cursor-pointer"
                  article={articles.items[0]}
                />
              )}
              <ArticleList
                className="p-2 sm:p-4"
                articleList={displayedArticles}
              />
              {articles.totalPages > 1 && (
                <div className="flex justify-center my-4 px-2">
                  <PaginatedLinks
                    currentPageNumber={articles.pageNumber}
                    totalNumberOfPages={articles.totalPages}
                    onPageChange={handlePageChange}
                    onGoToNextPage={handleNextPage}
                    onGoToPrevious={handlePreviousPage}
                    onGoToFirstPage={() => handlePageChange(1)}
                    onGoToLastPage={() => handlePageChange(articles.totalPages)}
                  />
                </div>
              )}
            </div>
          </>
        ) : !isLoading ? (
          <EmptyArticleList />
        ) : null}
      </div>
    </div>
  );
};

const EmptyArticleList: FC<ComponentProps<"div">> = memo(({ ...rest }) => {
  return (
    <Empty {...rest}>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Search />
        </EmptyMedia>
        <EmptyTitle>No Articles Found</EmptyTitle>
        <EmptyDescription>No articles found in country</EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
});

EmptyArticleList.displayName = "EmptyArticleList";


type LatestArticleProps = { article: IArticle } & ComponentProps<"div">;

const LatestArticle = memo(({ article, ...rest }: LatestArticleProps) => {
  const navigate = useNavigate();
  const [imageLoaded, setImageLoaded] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 640);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Memoize tags processing
  const tags = useMemo(() => article.tags.split(",").filter(Boolean), [article.tags]);
  const displayedTags = useMemo(() => tags.slice(0, isMobile ? 2 : 3), [tags, isMobile]);
  const hasMoreTags = useMemo(() => tags.length > (isMobile ? 2 : 3), [tags, isMobile]);

  // Memoize filtered content
  const filteredHeader = useMemo(
    () => filterHtmlStringForDisplay(article.header),
    [article.header]
  );

  // Memoize formatted date
  const formattedDate = useMemo(
    () =>
      new Date(article.createdDate).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      }),
    [article.createdDate]
  );

  const formattedDateShort = useMemo(
    () =>
      new Date(article.createdDate).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
    [article.createdDate]
  );

  // Truncate title for mobile
  const truncateTitle = (title: string, maxLength: number = 60) => {
    if (title.length <= maxLength) return title;
    return title.slice(0, maxLength) + "...";
  };

  const handleClick = () => {
    navigate(
      `/blog/${getLocationFromCode(article.location)}/${article.category}/${article.id}`
    );
  };

  return (
    <TooltipProvider delayDuration={300}>
      <Card 
        {...rest} 
        onClick={handleClick}
        className="group cursor-pointer transition-all duration-300 hover:shadow-2xl hover:scale-[1.01] border-2 hover:border-primary/30 overflow-hidden"
      >
        <CardContent className="p-0">
          {/* Image Section with Gradient Overlay */}
          <div className="relative overflow-hidden">
            {/* Loading skeleton */}
            {!imageLoaded && (
              <Skeleton className="absolute inset-0 w-full h-[250px] sm:h-[320px] md:h-[400px]" />
            )}
            
            {/* Main Image */}
            <img
              src={article.thumbnail}
              alt={article.title}
              className={`w-full h-[250px] sm:h-[320px] md:h-[400px] object-cover transition-all duration-500 group-hover:scale-105 ${
                imageLoaded ? "opacity-100" : "opacity-0"
              }`}
              loading="lazy"
              onLoad={() => setImageLoaded(true)}
            />
            
            {/* Gradient overlay for better tag visibility */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            
            {/* Category badge - top right */}
            <div className="absolute top-3 right-3 sm:top-4 sm:right-4 bg-primary/90 backdrop-blur-sm text-primary-foreground px-3 py-1.5 rounded-full text-xs sm:text-sm font-semibold shadow-lg transition-transform group-hover:scale-110">
              {article.category}
            </div>

            {/* Tags - bottom left */}
            <div className="flex gap-2 sm:gap-3 absolute -bottom-3 sm:-bottom-3 left-3 sm:left-6 md:left-10 flex-wrap max-w-[calc(100%-2rem)] sm:max-w-[calc(100%-3rem)]">
              {displayedTags.map((tag, index) => (
                <Tooltip key={index}>
                  <TooltipTrigger asChild>
                    <div
                      className="rounded-full text-primary bg-zinc-100/95 backdrop-blur-sm hover:bg-primary hover:text-primary-foreground transition-all duration-300 px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-medium shadow-lg hover:shadow-xl hover:scale-105 line-clamp-1 max-w-[120px] sm:max-w-[150px] cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        // Handle tag click navigation if needed
                      }}
                    >
                      <span className="truncate block">{tag.trim()}</span>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>{tag.trim()}</p>
                  </TooltipContent>
                </Tooltip>
              ))}
              {hasMoreTags && (
                <div onClick={(e) => e.stopPropagation()}>
                  <TagsPopover artcTags={article.tags} />
                </div>
              )}
            </div>
          </div>

          {/* Content Section */}
          <div className="p-4 sm:p-6 md:p-8 space-y-3 sm:space-y-4">
            {/* Title */}
            <Tooltip>
              <TooltipTrigger asChild>
                <h2 className="text-lg sm:text-2xl md:text-3xl text-primary font-bold leading-tight group-hover:text-primary/80 transition-colors duration-300 line-clamp-2">
                  {isMobile && article.title.length > 60 
                    ? truncateTitle(article.title) 
                    : article.title}
                </h2>
              </TooltipTrigger>
              {isMobile && article.title.length > 60 && (
                <TooltipContent className="max-w-xs">
                  <p>{article.title}</p>
                </TooltipContent>
              )}
            </Tooltip>

            {/* Content Preview */}
            <Suspense
              fallback={
                <div className="my-3 sm:my-4">
                  <Skeleton className="h-16 sm:h-20 w-full" />
                </div>
              }
            >
              <div className="relative">
                <BasicTextEditor
                  editorVal={filteredHeader}
                  className="h-fit text-sm sm:text-base text-muted-foreground line-clamp-3 [&_*]:line-clamp-3"
                  readonly
                />
                {/* Read more gradient */}
                <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-background to-transparent pointer-events-none" />
              </div>
            </Suspense>

            <Separator className="my-3 sm:my-4" />

            {/* Metadata Footer */}
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 sm:gap-4">
              {/* Author & Reading Time */}
              <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs sm:text-sm text-muted-foreground">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="flex items-center gap-1.5 group/author hover:text-primary transition-colors cursor-default">
                      <User className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" />
                      <span className="font-medium max-w-[120px] sm:max-w-none truncate">
                        {isMobile && article.authorName.length > 15
                          ? article.authorName.slice(0, 15) + "..."
                          : article.authorName}
                      </span>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>By {article.authorName}</p>
                  </TooltipContent>
                </Tooltip>

                <span className="hidden sm:inline text-muted-foreground/50">•</span>

                <div className="flex items-center gap-1.5 hover:text-primary transition-colors">
                  <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" />
                  <span className="font-medium whitespace-nowrap">
                    {article.minutesRead} min read
                  </span>
                </div>

                {/* {article. !== undefined && (
                  <>
                    <span className="hidden sm:inline text-muted-foreground/50">•</span>
                    <div className="flex items-center gap-1.5 hover:text-primary transition-colors">
                      <Eye className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" />
                      <span className="font-medium whitespace-nowrap">
                        {isMobile && article.viewCount >= 1000
                          ? `${(article.viewCount / 1000).toFixed(1)}k`
                          : article.viewCount.toLocaleString()}
                      </span>
                    </div>
                  </>
                )} */}
              </div>

              {/* Date */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground hover:text-primary transition-colors cursor-default">
                    <Calendar className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" />
                    <time dateTime={article.createdDate} className="font-medium whitespace-nowrap">
                      {isMobile ? formattedDateShort : formattedDate}
                    </time>
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Published on {formattedDate}</p>
                </TooltipContent>
              </Tooltip>
            </div>

            {/* Read More CTA - appears on hover */}
            <div className="pt-2 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0">
              <div className="flex items-center gap-2 text-primary font-semibold text-sm sm:text-base">
                <span>Read full story</span>
                <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 transition-transform group-hover:translate-x-1" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </TooltipProvider>
  );
}, (prevProps, nextProps) => {
  // Custom comparison to prevent unnecessary re-renders
  return prevProps.article.id === nextProps.article.id;
});



LatestArticle.displayName = "LatestArticle";

export default AllBlog;
