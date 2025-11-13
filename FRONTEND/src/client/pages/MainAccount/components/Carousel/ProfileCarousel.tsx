import { useEffect, useRef } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { useSelector } from "react-redux";
import { useMutation } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { RootState } from "@/redux/store";
import { _clientVideoAdService } from "@/services/client/VideoAdService";

import { usePrevNextButtons } from "./ProfileCarouselButtons";
import { useDotButton, DotButton } from "./ProfileCarouselDotButtons";
import "../embla.css";
import { EmblaOptionsType } from "embla-carousel";

export interface CarouselSlide {
  url: string;
  videoID?: number;
}

interface ProfileCarouselProps {
  slides: CarouselSlide[];
  options?: EmblaOptionsType;
  tagType: "img" | "vid";
  handleChangeImagePreview?: (imgUrl: string) => void;
  /** Optional title for the carousel */
  title?: string;
  /** Optional description below the title */
  subtitle?: string;
}

const ProfileCarousel = ({
  slides,
  options,
  tagType,
  handleChangeImagePreview,
  title,
  subtitle,
}: ProfileCarouselProps) => {
  const [emblaRef, emblaApi] = useEmblaCarousel(options);
  const { selectedIndex } = useDotButton(emblaApi);
  const videoRefs = useRef<HTMLVideoElement[]>([]);

  const isLoggedIn = useSelector((state: RootState) => state.auth.accessToken);
  const role = useSelector((state: RootState) => state.auth.role);

  const incrementViewCount = useMutation({
    mutationFn: _clientVideoAdService.incrementVideoViewCount,
    mutationKey: ["increment-viewcount", "videoid"],
  });

  const { prevBtnDisabled, nextBtnDisabled, onPrevButtonClick, onNextButtonClick } =
    usePrevNextButtons(emblaApi);

  /** 🎬 Handle autoplay and view count increment for video slides */
  useEffect(() => {
    if (!emblaApi || tagType === "img") return;

    const video = videoRefs.current[selectedIndex];
    if (!video) return;

    video.autoplay = true;
    video.currentTime = 0;
    video.play();

    const timer = setTimeout(() => {
      if (isLoggedIn && role === "Applicant" && video.id) {
        incrementViewCount.mutate(Number(video.id));
      }
    }, 5000);

    return () => clearTimeout(timer);
  }, [selectedIndex, emblaApi]);

  return (
    <section className="flex flex-col gap-4 w-full">
     

      {/* 🎠 Carousel Container */}
      <div
        className={cn(
          tagType === "img" ? "embla_photo" : "embla_video",
          "flex gap-4 items-center justify-center"
        )}
      >
        {/* ◀️ Previous Button */}
        <Button
          variant="outline"
          size="icon"
          className="rounded-full border-green-800 text-green-800 hover:text-green-950"
          onClick={onPrevButtonClick}
          disabled={prevBtnDisabled}
        >
          <ArrowLeft />
        </Button>

        {/* 🖼️ Carousel Viewport */}
        <div
          className={cn(
            tagType === "img"
              ? "embla__viewport_photo p-2 rounded-xl h-48"
              : "embla__viewport rounded-xl w-full max-w-3xl"
          )}
          ref={emblaRef}
        >
          <div
            className={cn(
              tagType === "img" ? "embla__container_photo" : "embla__container"
            )}
          >
            {slides.map((slide, index) => (
              <div
                key={index}
                className={cn(
                  tagType === "img" ? "embla__slide_photo" : "embla__slide"
                )}
              >
                {tagType === "img" ? (
                  <img
                    src={slide.url}
                    alt={`Slide ${index + 1}`}
                    className="rounded-lg object-cover h-44 w-64 hover:cursor-pointer shadow-sm"
                    onClick={() =>
                      handleChangeImagePreview?.(slide.url)
                    }
                    onError={(e) =>
                      (e.currentTarget.className += " w-32")
                    }
                  />
                ) : (
                  <video
                    ref={(el) => (videoRefs.current[index] = el!)}
                    src={slide.url}
                    id={slide.videoID?.toString()}
                    className="w-full h-full object-contain rounded-lg shadow-sm"
                    controls
                    muted
                    onPlaying={(e) => {
                      setTimeout(() => {
                        if (emblaApi && !e.currentTarget.ended) {
                          selectedIndex === slides.length - 1
                            ? emblaApi.scrollTo(0)
                            : emblaApi.scrollNext();
                        }
                      }, 30 * 1000);
                    }}
                    onEnded={() => {
                      if (emblaApi) {
                        selectedIndex === slides.length - 1
                          ? emblaApi.scrollTo(0)
                          : emblaApi.scrollNext();
                      }
                    }}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* ▶️ Next Button */}
        <Button
          variant="outline"
          size="icon"
          className="rounded-full border-green-800 text-green-800 hover:text-green-950"
          onClick={onNextButtonClick}
          disabled={nextBtnDisabled}
        >
          <ArrowRight />
        </Button>
      </div>

       {/* 🏷️ Title Section */}
      {(title || subtitle) && (
        <div className="text-center space-y-1 mb-2">
          {title && (
            <h2 className="text-md font-semibold text-green-900 tracking-wide">
              {title}
            </h2>
          )}
          {subtitle && (
            <p className="text-sm text-muted-foreground">{subtitle}</p>
          )}
        </div>
      )}
    </section>
  );
};

export default ProfileCarousel;
