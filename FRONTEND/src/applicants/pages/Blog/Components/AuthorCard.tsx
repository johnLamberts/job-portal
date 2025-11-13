import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@mui/material";
import { memo, useState } from "react";
import { ChevronDown, ChevronUp, ArrowRight } from "lucide-react";

interface AuthorCardProps {
    authorName: string;
    authorPicture: string;
    authorDetails: string;
    onViewMore: () => void;
}

export const AuthorCard = memo(({
    authorName,
    authorPicture,
    authorDetails,
    onViewMore
}: AuthorCardProps) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const shouldShowToggle = authorDetails.length > 150;

    return (
        <Card className="my-8 border-2 border-primary/20 bg-gradient-to-br from-muted/30 to-muted/10 overflow-hidden transition-all duration-300 hover:shadow-lg hover:border-primary/40">
            <CardContent className="p-4 sm:p-6">
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6">
                    {/* Author Image */}
                    <div className="relative group">
                        <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        <img
                            src={authorPicture}
                            alt={`${authorName}'s profile picture`}
                            className="relative w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 lg:w-32 lg:h-32 object-cover rounded-full flex-shrink-0 shadow-lg border-4 border-background transition-transform duration-300 group-hover:scale-105"
                            loading="lazy"
                        />
                    </div>

                    {/* Author Info */}
                    <div className="flex flex-col justify-between flex-1 space-y-2 sm:space-y-3 w-full min-w-0">
                        <div className="space-y-1 sm:space-y-2">
                            {/* Author Name */}
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                                <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-primary truncate">
                                    {authorName}
                                </h3>
                                <span className="text-xs sm:text-sm text-muted-foreground italic px-2 py-1 bg-muted/50 rounded-full whitespace-nowrap">
                                    Author
                                </span>
                            </div>

                            {/* Author Details */}
                            <div className="relative">
                                <p 
                                    className={`text-sm sm:text-base text-muted-foreground leading-relaxed transition-all duration-300 ${
                                        !isExpanded && shouldShowToggle ? "line-clamp-2 sm:line-clamp-3" : ""
                                    }`}
                                >
                                    {authorDetails}
                                </p>
                                
                                {/* Expand/Collapse for long text on mobile */}
                                {shouldShowToggle && (
                                    <button
                                        onClick={() => setIsExpanded(!isExpanded)}
                                        className="sm:hidden text-primary text-sm font-medium mt-1 flex items-center gap-1 hover:underline transition-all"
                                    >
                                        {isExpanded ? (
                                            <>
                                                Show less <ChevronUp className="h-4 w-4" />
                                            </>
                                        ) : (
                                            <>
                                                Read more <ChevronDown className="h-4 w-4" />
                                            </>
                                        )}
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* View More Button */}
                        <Button
                            onClick={onViewMore}
                            variant="outline"
                            className="w-full sm:w-fit font-semibold text-primary border-primary hover:bg-primary hover:text-primary-foreground group transition-all duration-300 hover:shadow-md"
                        >
                            <span>More from {authorName}</span>
                            <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                        </Button>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
});

AuthorCard.displayName = "AuthorCard";
