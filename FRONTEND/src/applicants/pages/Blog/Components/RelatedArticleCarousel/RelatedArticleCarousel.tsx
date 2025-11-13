import React, { useMemo, useState, useEffect } from "react";
import { EmblaOptionsType } from "embla-carousel";
import {
  PrevButton,
  NextButton,
  usePrevNextButtons,
} from "./RelatedArticleButtons.tsx";
import useEmblaCarousel from "embla-carousel-react";
import { IArticle } from "@/models/applicantModels/IBlog.ts";
import "./embla.css";
import { RelatedArticleCard } from "../RelatedArticleCard.tsx";
import { Button } from "@/components/ui/button.tsx";
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useMediaQuery } from "react-responsive";

type PropType = {
  slides: IArticle[];
  options?: EmblaOptionsType;
  onNavigate: (location: string, category: string, id: string) => void;
};

const RelatedArticleCarousel: React.FC<PropType> = (props) => {
  const { slides, options, onNavigate } = props;
  const [emblaRef, emblaApi] = useEmblaCarousel(options);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [scrollSnaps, setScrollSnaps] = useState<number[]>([]);

  const isMediumScreen = useMediaQuery({ minWidth: 768 });
  const isLargeScreen = useMediaQuery({ minWidth: 1024 });
  const is2XLScreen = useMediaQuery({ minWidth: 1536 });

  const showButtons = useMemo(() => {
    const slidesCount = slides.length;
    if (is2XLScreen) return slidesCount > 4;
    else if (isLargeScreen && slidesCount <= 3) return false;
    else if (isMediumScreen && slidesCount <= 2) return false;
    else return slidesCount > 1;
  }, [slides.length, isMediumScreen, isLargeScreen, is2XLScreen]);

  const {
    prevBtnDisabled,
    nextBtnDisabled,
    onPrevButtonClick,
    onNextButtonClick,
  } = usePrevNextButtons(emblaApi);

  // Track scroll progress
  useEffect(() => {
    if (!emblaApi) return;

    const onSelect = () => {
      setSelectedIndex(emblaApi.selectedScrollSnap());
    };

    const onInit = () => {
      setScrollSnaps(emblaApi.scrollSnapList());
    };

    emblaApi.on("select", onSelect);
    emblaApi.on("init", onInit);
    emblaApi.on("reInit", onInit);

    onSelect();
    onInit();

    return () => {
      emblaApi.off("select", onSelect);
      emblaApi.off("init", onInit);
      emblaApi.off("reInit", onInit);
    };
  }, [emblaApi]);

  // Calculate visible slides count
  const visibleSlidesCount = useMemo(() => {
    if (is2XLScreen) return 4;
    if (isLargeScreen) return 3;
    if (isMediumScreen) return 2;
    return 1;
  }, [isMediumScreen, isLargeScreen, is2XLScreen]);

  // Show dots only on mobile when buttons are hidden
  const showDots = !isMediumScreen && slides.length > 1;

  return (
    <section className="relative">
      <div className="embla__artc flex items-center gap-2 sm:gap-4 relative group">
        {/* Left Navigation Button */}
        {showButtons && (
          <div className="relative z-10 flex-shrink-0">
            <Button
              variant="outline"
              size="icon"
              className="rounded-full border-2 border-primary/30 text-primary hover:text-primary hover:bg-primary/10 hover:border-primary transition-all duration-300 hover:shadow-lg hover:scale-110 disabled:opacity-30 disabled:hover:scale-100 h-10 w-10 sm:h-12 sm:w-12"
              onClick={onPrevButtonClick}
              disabled={prevBtnDisabled}
              aria-label="Previous articles"
            >
              <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6" />
            </Button>
          </div>
        )}

        {/* Carousel Container */}
        <div className="relative flex-1 overflow-hidden">
          {/* Left gradient fade */}
          {showButtons && !prevBtnDisabled && (
            <div className="absolute left-0 top-0 bottom-0 w-8 sm:w-12 bg-gradient-to-r from-background to-transparent z-10 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          )}

          <div
            className={`embla__artc__viewport ${
              showButtons ? "mx-0" : "mx-auto"
            }`}
            ref={emblaRef}
          >
            <div className="embla__artc__container">
              {slides.map((slide, index) => (
                <div
                  className="embla__artc__slide flex-[0_0_100%] md:flex-[0_0_50%] lg:flex-[0_0_33.333%] 2xl:flex-[0_0_25%] min-w-0"
                  key={slide.id || index}
                >
                  <div className="p-2 h-full">
                    <div className="transition-transform duration-300 hover:scale-[1.02] h-full">
                      <RelatedArticleCard
                        article={slide}
                        onNavigate={onNavigate}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right gradient fade */}
          {showButtons && !nextBtnDisabled && (
            <div className="absolute right-0 top-0 bottom-0 w-8 sm:w-12 bg-gradient-to-l from-background to-transparent z-10 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          )}
        </div>

        {/* Right Navigation Button */}
        {showButtons && (
          <div className="relative z-10 flex-shrink-0">
            <Button
              variant="outline"
              size="icon"
              className="rounded-full border-2 border-primary/30 text-primary hover:text-primary hover:bg-primary/10 hover:border-primary transition-all duration-300 hover:shadow-lg hover:scale-110 disabled:opacity-30 disabled:hover:scale-100 h-10 w-10 sm:h-12 sm:w-12"
              onClick={onNextButtonClick}
              disabled={nextBtnDisabled}
              aria-label="Next articles"
            >
              <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6" />
            </Button>
          </div>
        )}
      </div>

      {/* Pagination Dots - Mobile Only */}
      {showDots && scrollSnaps.length > 1 && (
        <div className="flex justify-center gap-2 mt-4 sm:hidden">
          {scrollSnaps.map((_, index) => {
            const isActive = index === selectedIndex;
            const isAdjacent = Math.abs(index - selectedIndex) === 1;
            
            return (
              <button
                key={index}
                onClick={() => emblaApi?.scrollTo(index)}
                className={`transition-all duration-300 rounded-full ${
                  isActive
                    ? "w-8 h-2 bg-primary"
                    : isAdjacent
                    ? "w-2 h-2 bg-primary/50 hover:bg-primary/70"
                    : "w-1.5 h-1.5 bg-muted hover:bg-muted-foreground/50"
                }`}
                aria-label={`Go to slide ${index + 1}`}
              />
            );
          })}
        </div>
      )}

      {/* Progress Bar - Desktop Only */}
      {showButtons && scrollSnaps.length > 1 && (
        <div className="hidden sm:block mt-4">
          <div className="relative h-1 bg-muted rounded-full overflow-hidden">
            <div
              className="absolute top-0 left-0 h-full bg-primary transition-all duration-300 rounded-full"
              style={{
                width: `${((selectedIndex + 1) / scrollSnaps.length) * 100}%`,
              }}
            />
          </div>
          <div className="flex justify-between mt-2 text-xs text-muted-foreground">
            <span>
              {selectedIndex + 1} of {scrollSnaps.length}
            </span>
            <span>
              Showing {Math.min(visibleSlidesCount, slides.length)} of{" "}
              {slides.length} articles
            </span>
          </div>
        </div>
      )}

      {/* Swipe Hint - Mobile Only */}
      {!showButtons && slides.length > 1 && (
        <div className="flex justify-center mt-3 sm:hidden animate-pulse">
          <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/50 px-3 py-1.5 rounded-full">
            <ArrowLeft className="h-3 w-3" />
            <span>Swipe</span>
            <ArrowRight className="h-3 w-3" />
          </div>
        </div>
      )}
    </section>
  );
};

export default RelatedArticleCarousel;
