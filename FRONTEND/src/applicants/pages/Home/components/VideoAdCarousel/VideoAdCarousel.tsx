import React, { useCallback, useEffect, useRef, useState } from "react";
import { EmblaOptionsType } from "embla-carousel";

import useEmblaCarousel from "embla-carousel-react";

import { usePrevNextButtons } from "./VideoAdCarouselButtons";
import { DotButton } from "./VideoAdDotButtons";
import "./embla.css";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { animated, useSpring, useSprings } from "@react-spring/web";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight, Volume2, VolumeOff } from "lucide-react";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { useMutation } from "@tanstack/react-query";
import { _clientVideoAdService } from "@/services/client/VideoAdService";
import { useMediaQuery } from "react-responsive";

interface CarouselSlide {
  companyId: string;
  url: string;
  videoId: number;
  videoThumbnailPath?: string;
}

type PropType = {
  slides: CarouselSlide[];
  options?: EmblaOptionsType;
};

const VideoAdCarousel: React.FC<PropType> = (props) => {
  const isSmallScreen = useMediaQuery({ minWidth: 640 });
  // const isMediumScreen = useMediaQuery({ minWidth: 768 });
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [muted, setMuted] = useState<boolean>(true);
  const { slides, options } = props;
  const [emblaRef, emblaApi] = useEmblaCarousel(options);
  const [emblaThumbsRef, emblaThumbsApi] = useEmblaCarousel({
    containScroll: "keepSnaps",
    dragFree: true,
  });
  const isLoggedIn = useSelector((state: RootState) => state.auth.accessToken);
  const role = useSelector((state: RootState) => state.auth.role);

  const videoRefs = useRef<HTMLVideoElement[]>([]);

  const incrementViewCount = useMutation({
    mutationFn: _clientVideoAdService.incrementVideoViewCount,
    mutationKey: ["increment-viewcount", "videoid"],
    onSuccess: () => {
      // Do something if increment is successful
    },
    onError: () => {
      // Do something if increment failed
    },
  });

  const {
    prevBtnDisabled,
    nextBtnDisabled,
    onPrevButtonClick,
    onNextButtonClick,
  } = usePrevNextButtons(emblaApi);

  const [videoHoverStyles, videoHoverStylesApi] = useSprings(
    slides.length,
    () => ({ from: { scale: 1 } }),
    []
  );

  const [controlSpring, controlSpringApi] = useSpring(
    () => ({ from: { opacity: isSmallScreen ? 0 : 1 } }),
    []
  );

  const AnimatedDotButton = animated(DotButton);

  const navigate = useNavigate();

  const onThumbClick = useCallback(
    (index: number) => {
      if (!emblaApi || !emblaThumbsApi) return;
      emblaApi.scrollTo(index);
    },
    [emblaApi, emblaThumbsApi]
  );

  const onSelect = useCallback(() => {
    if (!emblaApi || !emblaThumbsApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
    emblaThumbsApi.scrollTo(emblaApi.selectedScrollSnap());
  }, [emblaApi, emblaThumbsApi, setSelectedIndex]);

  useEffect(() => {
    if (!emblaApi) return;

    const vid = videoRefs.current[selectedIndex];


    vid.autoplay = true;
    vid.currentTime = 0;
    vid.play();

    videoRefs.current.forEach((v, index) => {
      if (selectedIndex !== index) {
        v.pause();
      }
    });

    const time = setTimeout(() => {
      if (isLoggedIn && role === "Applicant") {
        // Do view count incrementation here
        incrementViewCount.mutate(Number(vid.id));
      } else return;
    }, 5000);
    return () => clearTimeout(time);
  }, [selectedIndex, emblaApi, emblaThumbsApi, videoRefs]);

  useEffect(() => {
  if (!emblaApi) return;
  
  const vid = videoRefs.current[selectedIndex];
  if (vid) {
    vid.muted = muted;
  }
}, [muted, selectedIndex]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on("select", onSelect).on("reInit", onSelect);
  }, [emblaApi, onSelect]);

  return (
    <section
      className="embla relative"
      onMouseEnter={() => {
        if (isSmallScreen) {
          controlSpringApi.start({
            to: {
              // transform: `translateY(0)`,
              opacity: 0.8,
            },
          });
        } else {
          controlSpringApi.set({ opacity: 1 });
        }
      }}
      onMouseLeave={() => {
        if (isSmallScreen) {
          controlSpringApi.start({
            to: {
              // transform: `translateY(-30px)`,
              opacity: 0,
            },
          });
        } else {
          controlSpringApi.set({ opacity: 1 });
        }
      }}
    >
      <div className="embla__viewport bg-background rounded-xl" ref={emblaRef}>
        <div className="embla__container ring-0 shadow-none outline-none border-none">
          {slides.map((slide, index) => (
            <div className="embla__slide " key={index}>
              <div className="relative">
                <video
                  onContextMenu={(e) => e.preventDefault()}
                  onClick={() => navigate(`/companies/${slide.companyId}`)}
                  ref={(el) => (videoRefs.current[index] = el!)}
                  className="h-full w-full object-contain rounded-lg hover:cursor-pointer border-none"
                  // controls
                  id={slide.videoId.toString()}
                  muted={muted}
                  src={slide.url}
                  // src={
                  //   "http://192.168.200.90:7036/clientUploads/b6a7b45c-a387-4c67-b37f-d103fe77a6bd/VideoAds/b6a7b45c-a387-4c67-b37f-d103fe77a6bdVideoAds6cffed29-5acc-488b-b0a6-38e295f544a3_animation17631423.MP4"
                  // }
                  onPlaying={(e) => {
                    setTimeout(() => {
                      if (e.currentTarget?.ended ?? true) return;
                      if (emblaApi) {
                        if (selectedIndex === slides.length - 1) {
                          emblaApi.scrollTo(0);
                        } else {
                          emblaApi.scrollNext();
                        }
                      }
                    }, 30 * 1000);
                  }}
                  onEnded={() => {
                    if (selectedIndex === slides.length - 1) {
                      emblaApi?.scrollTo(0);
                    } else {
                      emblaApi?.scrollNext();
                    }
                  }}
                />
                <animated.div
                  style={controlSpring}
                  className="absolute top-4 right-4 hover:cursor-pointer"
                  onClick={() => {
                    setMuted((prev) => !prev);
                  }}
                >
                  {muted ? <VolumeOff /> : <Volume2 />}
                </animated.div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <animated.div
        style={controlSpring}
        className="w-full absolute bottom-0 embla-thumbs__viewport"
        onDrag={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        ref={emblaThumbsRef}
      >
        <div
          className="embla-thumbs__container space-x-2"
          onDrag={(e) => e.stopPropagation()}
        >
          {videoHoverStyles.map((style, index) => (
            <AnimatedDotButton
              onContextMenu={(e) => e.preventDefault()}
              style={style}
              src={
                slides[index]?.videoThumbnailPath ??
                "https://static.vecteezy.com/system/resources/thumbnails/004/640/252/small_2x/circle-button-play-isolated-on-white-background-vector.jpg"
              }
              onClick={() => onThumbClick(index)}
              onMouseEnter={() => {
                if (!isSmallScreen) return;
                videoHoverStylesApi.current[index].start({
                  to: { scale: 1.1 },
                });
              }}
              onMouseLeave={() => {
                if (!isSmallScreen) return;
                videoHoverStylesApi.current[index].start({
                  to: { scale: 1 },
                });
              }}
              className={cn(
                "h-10 sm:h-14 md:h-16 lg:h-20",
                selectedIndex === index && "border-2 border-green-800",
                "w-16 sm:w-20 md:w-28 lg:w-32 rounded-md hover:cursor-pointer box-border object-cover aspect-video"
              )}
            />
          ))}
        </div>
      </animated.div>
      <animated.div
        style={controlSpring}
        className="flex w-full h-fit justify-between px-4 absolute top-0 bottom-0 my-auto"
      >
        <Button
          variant={"outline"}
          onClick={onPrevButtonClick}
          disabled={prevBtnDisabled}
          className="rounded-full opacity-30 w-8 h-8 border-none"
        >
          <ArrowLeft />
        </Button>
        <Button
          variant={"outline"}
          onClick={onNextButtonClick}
          disabled={nextBtnDisabled}
          className="rounded-full opacity-30 w-8 h-8 border-none"
        >
          <ArrowRight />
        </Button>
        {/* <PrevButton onClick={onPrevButtonClick} disabled={prevBtnDisabled} /> */}
        {/*  <NextButton onClick={onNextButtonClick} disabled={nextBtnDisabled} /> */}
      </animated.div>
    </section>
  );
};

export default VideoAdCarousel;


/**
 * Making some changes on the video ads, however
 */

// interface CarouselSlide {
//   companyId: string;
//   url: string;
//   videoId: number;
//   videoThumbnailPath?: string;
// }

// type PropType = {
//   slides: CarouselSlide[];
//   options?: EmblaOptionsType;
// };

// const VideoAdCarousel: React.FC<PropType> = (props) => {
//   const isSmallScreen = useMediaQuery({ minWidth: 640 });
//   const [selectedIndex, setSelectedIndex] = useState<number>(0);
//   const [muted, setMuted] = useState<boolean>(true);
//   const { slides, options } = props;
//   const [emblaRef, emblaApi] = useEmblaCarousel(options);
//   const [emblaThumbsRef, emblaThumbsApi] = useEmblaCarousel({
//     containScroll: "keepSnaps",
//     dragFree: true,
//   });
//   const isLoggedIn = useSelector((state: RootState) => state.auth.accessToken);
//   const role = useSelector((state: RootState) => state.auth.role);

//   const videoRefs = useRef<HTMLVideoElement[]>([]);

//   const incrementViewCount = useMutation({
//     mutationFn: _clientVideoAdService.incrementVideoViewCount,
//     mutationKey: ["increment-viewcount", "videoid"],
//     onSuccess: () => {
//       // Do something if increment is successful
//     },
//     onError: () => {
//       // Do something if increment failed
//     },
//   });

//   const {
//     prevBtnDisabled,
//     nextBtnDisabled,
//     onPrevButtonClick,
//     onNextButtonClick,
//   } = usePrevNextButtons(emblaApi);

//   const [videoHoverStyles, videoHoverStylesApi] = useSprings(
//     slides.length,
//     () => ({ from: { scale: 1 } }),
//     []
//   );

//   const [controlSpring, controlSpringApi] = useSpring(
//     () => ({ from: { opacity: isSmallScreen ? 0 : 1 } }),
//     []
//   );

//   const AnimatedDotButton = animated(DotButton);

//   const navigate = useNavigate();

//   const onThumbClick = useCallback(
//     (index: number) => {
//       if (!emblaApi || !emblaThumbsApi) return;
//       emblaApi.scrollTo(index);
//     },
//     [emblaApi, emblaThumbsApi]
//   );

//   const onSelect = useCallback(() => {
//     if (!emblaApi || !emblaThumbsApi) return;
//     setSelectedIndex(emblaApi.selectedScrollSnap());
//     emblaThumbsApi.scrollTo(emblaApi.selectedScrollSnap());
//   }, [emblaApi, emblaThumbsApi, setSelectedIndex]);

//   useEffect(() => {
//     if (!emblaApi) return;

//     const vid = videoRefs.current[selectedIndex];
//     vid.autoplay = true;
//     vid.currentTime = 0;
//     vid.play();
//     vid.muted = false;

//     videoRefs.current.forEach((v, index) => {
//       if (selectedIndex !== index) {
//         v.muted = true;
//         v.pause();
//       }
//     });

//     const time = setTimeout(() => {
//       if (isLoggedIn && role === "Applicant") {
//         incrementViewCount.mutate(Number(vid.id));
//       } else return;
//     }, 5000);
//     return () => clearTimeout(time);
//   }, [selectedIndex, emblaApi, emblaThumbsApi, videoRefs]);

//   useEffect(() => {
//     if (!emblaApi) return;
//     onSelect();
//     emblaApi.on("select", onSelect).on("reInit", onSelect);
//   }, [emblaApi, onSelect]);

//   return (
//     <section
//       className="embla relative flex flex-col h-full"
//       onMouseEnter={() => {
//         if (isSmallScreen) {
//           controlSpringApi.start({
//             to: {
//               opacity: 0.8,
//             },
//           });
//         } else {
//           controlSpringApi.set({ opacity: 1 });
//         }
//       }}
//       onMouseLeave={() => {
//         if (isSmallScreen) {
//           controlSpringApi.start({
//             to: {
//               opacity: 0,
//             },
//           });
//         } else {
//           controlSpringApi.set({ opacity: 1 });
//         }
//       }}
//     >
//       <div className="embla__viewport bg-background rounded-xl flex-1" ref={emblaRef}>
//         <div className="embla__container ring-0 shadow-none outline-none border-none h-full">
//           {slides.map((slide, index) => (
//             <div className="embla__slide h-full" key={index}>
//               <div className="relative h-full">
//                 <video
//                   onClick={() => navigate(`/companies/${slide.companyId}`)}
//                   ref={(el) => (videoRefs.current[index] = el!)}
//                   className="h-full w-full object-contain rounded-lg hover:cursor-pointer border-none"
//                   id={slide.videoId.toString()}
//                   muted={muted}
//                   src={slide.url}
//                   onPlaying={(e) => {
//                     setTimeout(() => {
//                       if (e.currentTarget?.ended ?? true) return;
//                       if (emblaApi) {
//                         if (selectedIndex === slides.length - 1) {
//                           emblaApi.scrollTo(0);
//                         } else {
//                           emblaApi.scrollNext();
//                         }
//                       }
//                     }, 30 * 1000);
//                   }}
//                   onEnded={() => {
//                     if (selectedIndex === slides.length - 1) {
//                       emblaApi?.scrollTo(0);
//                     } else {
//                       emblaApi?.scrollNext();
//                     }
//                   }}
//                 />
//                 <animated.div
//                   style={controlSpring}
//                   className="absolute top-4 right-4 hover:cursor-pointer"
//                   onClick={() => setMuted((prev) => !prev)}
//                 >
//                   {muted ? <VolumeOff /> : <Volume2 />}
//                 </animated.div>
//               </div>
//             </div>
//           ))}
//         </div>
//       </div>
//       <animated.div
//         className="w-full absolute -bottom-8 left-0 right-0 embla-thumbs__viewport px-4 z-10 mt-2"
//         onDrag={(e) => {
//           e.preventDefault();
//           e.stopPropagation();
//         }}
//         ref={emblaThumbsRef}
//       >
//         <div
//           className="embla-thumbs__container space-x-2"
//           onDrag={(e) => e.stopPropagation()}
//         >
//           {videoHoverStyles.map((style, index) => (
//             <AnimatedDotButton
//               style={style}
//               src={
//                 slides[index]?.videoThumbnailPath ??
//                 "https://static.vecteezy.com/system/resources/thumbnails/004/640/252/small_2x/circle-button-play-isolated-on-white-background-vector.jpg"
//               }
//               onClick={() => onThumbClick(index)}
//               onMouseEnter={() => {
//                 if (!isSmallScreen) return;
//                 videoHoverStylesApi.current[index].start({
//                   to: { scale: 1.1 },
//                 });
//               }}
//               onMouseLeave={() => {
//                 if (!isSmallScreen) return;
//                 videoHoverStylesApi.current[index].start({
//                   to: { scale: 1 },
//                 });
//               }}
//               className={cn(
//                 "h-10 sm:h-14 md:h-16 lg:h-20",
//                 selectedIndex === index && "border-2 border-green-800",
//                 "w-16 sm:w-20 md:w-28 lg:w-32 rounded-md hover:cursor-pointer box-border object-cover aspect-video"
//               )}
//             />
//           ))}
//         </div>
//       </animated.div>
//       <animated.div
//         style={controlSpring}
//         className="flex w-full h-fit justify-between px-4 absolute top-0 bottom-[80px] my-auto"
//       >
//         <Button
//           variant={"outline"}
//           onClick={onPrevButtonClick}
//           disabled={prevBtnDisabled}
//           className="rounded-full opacity-30 w-8 h-8 border-none"
//         >
//           <ArrowLeft />
//         </Button>
//         <Button
//           variant={"outline"}
//           onClick={onNextButtonClick}
//           disabled={nextBtnDisabled}
//           className="rounded-full opacity-30 w-8 h-8 border-none"
//         >
//           <ArrowRight />
//         </Button>
//       </animated.div>
//     </section>
//   );
// };

// export default VideoAdCarousel;
