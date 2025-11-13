import { getLocationFromCode } from "@/helpers/countryCodeFormatter";
import { filterHtmlStringForDisplay } from "@/helpers/stringSanitizer";
import { IArticle } from "@/models/applicantModels/IBlog";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { 
  ArrowRight, 
  Star, 
  Calendar, 
  Clock, 
  User, 
  Sparkles 
} from "lucide-react";
import { ComponentProps, FC, memo, useMemo, useCallback, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ContentPreview } from "./BlogContentPreview";
import { Button } from "@/components/ui/button";

type FeaturedArticleProps = { article: IArticle } & ComponentProps<"div">;

const FeaturedArticle: FC<FeaturedArticleProps> = memo(({ article, ...rest }) => {
    const navigate = useNavigate();
    const [imageLoaded, setImageLoaded] = useState(false);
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

    // Memoize all expensive computations
    const filteredHeader = useMemo(
        () => filterHtmlStringForDisplay(article.header),
        [article.header]
    );

    const formattedDate = useMemo(
        () =>
            new Date(article.createdDate).toLocaleDateString("en-US", {
                month: isMobile ? "short" : "long",
                day: "numeric",
                year: "numeric",
            }),
        [article.createdDate, isMobile]
    );

    const formattedDateLong = useMemo(
        () =>
            new Date(article.createdDate).toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
            }),
        [article.createdDate]
    );

    const articleUrl = useMemo(
        () =>
            `/blog/${getLocationFromCode(article.location)}/${article.category}/${article.id}`,
        [article.location, article.category, article.id]
    );

    // Memoize click handler
    const handleReadMore = useCallback(() => {
        navigate(articleUrl);
    }, [navigate, articleUrl]);

    const handleArticleClick = useCallback(() => {
        navigate(articleUrl);
    }, [navigate, articleUrl]);

    const truncateTitle = (title: string, maxLength: number) => {
        if (title.length <= maxLength) return title;
        return title.slice(0, maxLength) + "...";
    };

    return (
        <TooltipProvider delayDuration={300}>
            <article {...rest} className="relative">
                <div
                    className="group relative flex flex-col lg:flex-row gap-4 sm:gap-6 lg:gap-8 bg-gradient-to-br from-amber-50 via-green-50 to-emerald-50 p-4 sm:p-6 lg:p-8 rounded-2xl hover:shadow-2xl transition-all duration-500 cursor-pointer overflow-hidden border-2 border-amber-200/50 hover:border-amber-300"
                    onClick={handleArticleClick}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleArticleClick();
                        }
                    }}
                >
                    {/* Animated background effect */}
                    <div className="absolute inset-0 bg-gradient-to-r from-amber-100/0 via-amber-100/50 to-amber-100/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                    
                    {/* Sparkle effect in corner */}
                    <Sparkles className="absolute top-4 right-4 w-6 h-6 sm:w-8 sm:h-8 text-amber-400 opacity-50 group-hover:opacity-100 transition-opacity animate-pulse" />

                    {/* Image Section */}
                    <div className="relative w-full lg:w-1/3 flex-shrink-0 overflow-hidden rounded-xl">
                        {!imageLoaded && (
                            <Skeleton className="absolute inset-0 w-full h-[200px] sm:h-[280px] lg:h-[360px]" />
                        )}
                        <img
                            src={article.thumbnail}
                            alt={`Featured article: ${article.title}`}
                            className={`w-full object-cover h-[200px] sm:h-[280px] lg:h-[360px] rounded-xl shadow-lg transition-all duration-500 group-hover:scale-105 group-hover:shadow-2xl ${
                                imageLoaded ? "opacity-100" : "opacity-0"
                            }`}
                            loading="eager"
                            onLoad={() => setImageLoaded(true)}
                        />
                        
                        {/* Image overlay gradient */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-xl" />
                        
                        {/* Category badge on image */}
                        <div className="absolute bottom-3 left-3 bg-primary/90 backdrop-blur-sm text-primary-foreground px-3 py-1.5 rounded-full text-xs sm:text-sm font-semibold shadow-lg transition-transform group-hover:scale-110">
                            {article.category}
                        </div>
                    </div>

                    {/* Content Section */}
                    <div className="relative flex flex-col justify-between w-full lg:w-2/3 space-y-3 sm:space-y-4 z-10">
                        {/* Featured Badge with Star */}
                        <div className="flex items-center gap-3">
                            <Badge
                                className="w-fit px-3 sm:px-4 py-1.5 sm:py-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg hover:shadow-xl hover:from-amber-600 hover:to-orange-600 font-bold tracking-wide text-xs sm:text-sm transition-all duration-300 hover:scale-105 border-0"
                                aria-label="Featured article"
                            >
                                <Star className="w-3 h-3 sm:w-4 sm:h-4 mr-1.5 fill-white animate-pulse" />
                                FEATURED
                            </Badge>
                            
                            {/* Date badge */}
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-background/80 backdrop-blur-sm rounded-full text-xs sm:text-sm text-muted-foreground font-medium shadow-sm">
                                        <Calendar className="w-3.5 h-3.5" />
                                        <time dateTime={article.createdDate}>
                                            {formattedDate}
                                        </time>
                                    </div>
                                </TooltipTrigger>
                                <TooltipContent>
                                    <p>Published on {formattedDateLong}</p>
                                </TooltipContent>
                            </Tooltip>
                        </div>

                        {/* Title */}
                        <div className="space-y-2">
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-foreground group-hover:text-primary transition-colors duration-300 line-clamp-2 leading-tight">
                                        {isMobile && article.title.length > 60
                                            ? truncateTitle(article.title, 60)
                                            : article.title}
                                    </h2>
                                </TooltipTrigger>
                                {isMobile && article.title.length > 60 && (
                                    <TooltipContent className="max-w-xs">
                                        <p>{article.title}</p>
                                    </TooltipContent>
                                )}
                            </Tooltip>

                            {/* Date for mobile - below title */}
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <div className="flex sm:hidden items-center gap-2 text-xs text-muted-foreground">
                                        <Calendar className="w-3.5 h-3.5" />
                                        <time dateTime={article.createdDate}>
                                            {formattedDate}
                                        </time>
                                    </div>
                                </TooltipTrigger>
                                <TooltipContent>
                                    <p>Published on {formattedDateLong}</p>
                                </TooltipContent>
                            </Tooltip>
                        </div>

                        {/* Content Preview */}
                        <div className="relative flex-1">
                            <ContentPreview
                                content={filteredHeader}
                                className="text-sm sm:text-base leading-relaxed text-muted-foreground line-clamp-3 sm:line-clamp-4 lg:line-clamp-5"
                                maxLines={isMobile ? 3 : isTablet ? 4 : 5}
                            />
                            <div className="absolute bottom-0 left-0 right-0 h-6 bg-gradient-to-t from-green-50 to-transparent pointer-events-none" />
                        </div>

                        {/* Metadata & CTA Section */}
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-2">
                            {/* Author & Metadata */}
                            <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs sm:text-sm text-muted-foreground">
                                {article.authorName && (
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <div className="flex items-center gap-2 hover:text-primary transition-colors">
                                                {article.authorPicture ? (
                                                    <img
                                                        src={article.authorPicture}
                                                        alt={article.authorName}
                                                        className="w-6 h-6 sm:w-7 sm:h-7 rounded-full object-cover border-2 border-muted shadow-sm"
                                                        loading="lazy"
                                                    />
                                                ) : (
                                                    <User className="w-4 h-4" />
                                                )}
                                                <span className="font-semibold max-w-[100px] sm:max-w-[150px] truncate">
                                                    {article.authorName}
                                                </span>
                                            </div>
                                        </TooltipTrigger>
                                        <TooltipContent>
                                            <p>By {article.authorName}</p>
                                        </TooltipContent>
                                    </Tooltip>
                                )}

                                {article.minutesRead && (
                                    <>
                                        <span className="text-muted-foreground/50">•</span>
                                        <div className="flex items-center gap-1.5">
                                            <Clock className="w-3.5 h-3.5" />
                                            <span className="whitespace-nowrap">{article.minutesRead} min read</span>
                                        </div>
                                    </>
                                )}

                            </div>

                            {/* Read More Button */}
                            <Button
                                variant="ghost"
                                className="w-fit p-0 h-auto text-primary hover:text-primary/80 hover:bg-transparent font-bold group/btn text-sm sm:text-base"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleReadMore();
                                }}
                                aria-label={`Read full article: ${article.title}`}
                            >
                                <span>Read full story</span>
                                <ArrowRight className="ml-2 h-4 w-4 sm:h-5 sm:w-5 group-hover/btn:translate-x-2 transition-transform duration-300" />
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Featured indicator line */}
                <div className="absolute -left-1 top-0 bottom-0 w-1 bg-gradient-to-b from-amber-500 via-orange-500 to-amber-500 rounded-full opacity-80 group-hover:opacity-100 transition-opacity" />
            </article>
        </TooltipProvider>
    );
}, (prevProps, nextProps) => {
    return prevProps.article.id === nextProps.article.id;
});

FeaturedArticle.displayName = "FeaturedArticle";

export { FeaturedArticle };
