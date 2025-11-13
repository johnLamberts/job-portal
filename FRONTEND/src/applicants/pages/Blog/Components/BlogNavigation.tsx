import { cn } from "@/lib/utils";
import { blogPageRouteParams } from "@/models/adminModels/IBlog";
import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";

const BlogNavigation = () => {
  const navigate = useNavigate();
  const [activeNav, setActiveNav] = useState<string>();
  const { country } = useParams<blogPageRouteParams>();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(false);
  const [isNarrowScreen, setIsNarrowScreen] = useState(false);

  useEffect(() => {
    switch (country) {
      case "philippines":
        setActiveNav("philippines");
        break;
      case "japan":
        setActiveNav("japan");
        break;
      case "korea":
        setActiveNav("korea");
        break;
      case "china":
        setActiveNav("china");
        break;
      default:
        setActiveNav("all");
        break;
    }
  }, [country]);

  // Check scroll position and screen size
  useEffect(() => {
    const checkScroll = () => {
      if (scrollContainerRef.current) {
        const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
        setShowLeftArrow(scrollLeft > 10);
        setShowRightArrow(scrollLeft < scrollWidth - clientWidth - 10);
        setIsNarrowScreen(scrollWidth > clientWidth);
      }
    };

    const handleResize = () => {
      checkScroll();
    };

    checkScroll();
    window.addEventListener("resize", handleResize);
    
    const scrollContainer = scrollContainerRef.current;
    scrollContainer?.addEventListener("scroll", checkScroll);

    return () => {
      window.removeEventListener("resize", handleResize);
      scrollContainer?.removeEventListener("scroll", checkScroll);
    };
  }, []);

  const scroll = (direction: "left" | "right") => {
    if (scrollContainerRef.current) {
      const scrollAmount = 200;
      const newScrollLeft = 
        direction === "left"
          ? scrollContainerRef.current.scrollLeft - scrollAmount
          : scrollContainerRef.current.scrollLeft + scrollAmount;
      
      scrollContainerRef.current.scrollTo({
        left: newScrollLeft,
        behavior: "smooth",
      });
    }
  };

  // Auto-scroll to active item on mount/change
  useEffect(() => {
    if (scrollContainerRef.current && activeNav && isNarrowScreen) {
      const activeElement = scrollContainerRef.current.querySelector(
        `[data-nav="${activeNav}"]`
      ) as HTMLElement;
      
      if (activeElement) {
        const containerWidth = scrollContainerRef.current.clientWidth;
        const elementLeft = activeElement.offsetLeft;
        const elementWidth = activeElement.offsetWidth;
        const scrollPosition = elementLeft - (containerWidth / 2) + (elementWidth / 2);
        
        scrollContainerRef.current.scrollTo({
          left: scrollPosition,
          behavior: "smooth",
        });
      }
    }
  }, [activeNav, isNarrowScreen]);

  return (
    <div className="relative group">
      {/* Left Arrow - appears on hover or when scrollable */}
      {isNarrowScreen && showLeftArrow && (
        <button
          onClick={() => scroll("left")}
          className="absolute left-0 top-0 bottom-0 z-10 bg-gradient-to-r from-background via-background to-transparent w-12 flex items-center justify-start pl-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300 hover:opacity-100"
          aria-label="Scroll left"
        >
          <div className="bg-background border border-muted rounded-full p-1 shadow-md hover:shadow-lg transition-shadow">
            <ChevronLeft size={20} className="text-primary" />
          </div>
        </button>
      )}

      {/* Scrollable Container */}
      <div
        ref={scrollContainerRef}
        className="overflow-x-auto scrollbar-hide -mx-2 px-2 scroll-smooth"
        style={{
          scrollbarWidth: "none",
          msOverflowStyle: "none",
        }}
      >
        <div className="flex gap-4 sm:gap-8 border-b-2 border-b-muted font-semibold text-base sm:text-lg min-w-max">
          <div
            data-nav="all"
            className={cn(
              "text-primary p-2 whitespace-nowrap transition-all duration-300",
              activeNav !== "all"
                ? "relative after:absolute after:bottom-0 after:left-0 after:content-[''] after:border-b-2 after:border-primary after:w-0 after:duration-300 hover:after:w-full hover:cursor-pointer hover:scale-105"
                : "relative after:absolute after:bottom-0 after:left-0 after:content-[''] after:border-b-2 after:border-primary after:w-full after:duration-300 hover:cursor-pointer scale-105",
            )}
            onClick={() => navigate("/blog")}
          >
            All Blogs
          </div>
          <div
            data-nav="philippines"
            className={cn(
              "text-primary p-2 whitespace-nowrap transition-all duration-300",
              activeNav !== "philippines"
                ? "relative after:absolute after:bottom-0 after:left-0 after:content-[''] after:border-b-2 after:border-primary after:w-0 after:duration-300 hover:after:w-full hover:cursor-pointer hover:scale-105"
                : "relative after:absolute after:bottom-0 after:left-0 after:content-[''] after:border-b-2 after:border-primary after:w-full after:duration-300 hover:cursor-pointer scale-105",
            )}
            onClick={() => navigate("/blog/philippines")}
          >
            Philippines
          </div>
          <div
            data-nav="japan"
            className={cn(
              "text-primary p-2 whitespace-nowrap transition-all duration-300",
              activeNav !== "japan"
                ? "relative after:absolute after:bottom-0 after:left-0 after:content-[''] after:border-b-2 after:border-primary after:w-0 after:duration-300 hover:after:w-full hover:cursor-pointer hover:scale-105"
                : "relative after:absolute after:bottom-0 after:left-0 after:content-[''] after:border-b-2 after:border-primary after:w-full after:duration-300 hover:cursor-pointer scale-105",
            )}
            onClick={() => navigate("/blog/japan")}
          >
            Japan
          </div>
          <div
            data-nav="korea"
            className={cn(
              "text-primary p-2 whitespace-nowrap transition-all duration-300",
              activeNav !== "korea"
                ? "relative after:absolute after:bottom-0 after:left-0 after:content-[''] after:border-b-2 after:border-primary after:w-0 after:duration-300 hover:after:w-full hover:cursor-pointer hover:scale-105"
                : "relative after:absolute after:bottom-0 after:left-0 after:content-[''] after:border-b-2 after:border-primary after:w-full after:duration-300 hover:cursor-pointer scale-105",
            )}
            onClick={() => navigate("/blog/korea")}
          >
            Korea
          </div>
          <div
            data-nav="china"
            className={cn(
              "text-primary p-2 whitespace-nowrap transition-all duration-300",
              activeNav !== "china"
                ? "relative after:absolute after:bottom-0 after:left-0 after:content-[''] after:border-b-2 after:border-primary after:w-0 after:duration-300 hover:after:w-full hover:cursor-pointer hover:scale-105"
                : "relative after:absolute after:bottom-0 after:left-0 after:content-[''] after:border-b-2 after:border-primary after:w-full after:duration-300 hover:cursor-pointer scale-105",
            )}
            onClick={() => navigate("/blog/china")}
          >
            China
          </div>
        </div>
      </div>

      {/* Right Arrow - appears on hover or when scrollable */}
      {isNarrowScreen && showRightArrow && (
        <button
          onClick={() => scroll("right")}
          className="absolute right-0 top-0 bottom-0 z-10 bg-gradient-to-l from-background via-background to-transparent w-12 flex items-center justify-end pr-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300 hover:opacity-100"
          aria-label="Scroll right"
        >
          <div className="bg-background border border-muted rounded-full p-1 shadow-md hover:shadow-lg transition-shadow">
            <ChevronRight size={20} className="text-primary" />
          </div>
        </button>
      )}

      {/* Scroll indicator dots (mobile only) */}
      {isNarrowScreen && (
        <div className="flex justify-center gap-1 mt-1 sm:hidden">
          <div
            className={cn(
              "h-1 rounded-full transition-all duration-300",
              !showLeftArrow ? "w-3 bg-primary" : "w-1.5 bg-muted"
            )}
          />
          <div
            className={cn(
              "h-1 rounded-full transition-all duration-300",
              showLeftArrow && showRightArrow ? "w-3 bg-primary" : "w-1.5 bg-muted"
            )}
          />
          <div
            className={cn(
              "h-1 rounded-full transition-all duration-300",
              !showRightArrow ? "w-3 bg-primary" : "w-1.5 bg-muted"
            )}
          />
        </div>
      )}
    </div>
  );
};

export default BlogNavigation;
