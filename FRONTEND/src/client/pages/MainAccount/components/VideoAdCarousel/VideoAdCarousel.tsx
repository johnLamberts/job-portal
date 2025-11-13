import React from "react";
import { EmblaOptionsType } from "embla-carousel";

import useEmblaCarousel from "embla-carousel-react";
import {
  NextButton,
  PrevButton,
  usePrevNextButtons,
} from "./VideoAdCarouselButtons";
import { DotButton, useDotButton } from "../VideoAdDotButtons";
import "./embla.css";

type PropType = {
  slides: number[];
  options?: EmblaOptionsType;
};

const VideoAdCarousel: React.FC<PropType> = (props) => {
  const { slides, options } = props;
  const [emblaRef, emblaApi] = useEmblaCarousel(options);

  const { selectedIndex, scrollSnaps, onDotButtonClick } =
    useDotButton(emblaApi);

  const {
    prevBtnDisabled,
    nextBtnDisabled,
    onPrevButtonClick,
    onNextButtonClick,
  } = usePrevNextButtons(emblaApi);

  return (
    <section className="embla">
      <div
        className="embla__viewport border-4 border-primary rounded-xl"
        ref={emblaRef}
      >
        <div className="embla__container">
          {slides.map((index) => (
            <div className="embla__slide" key={index}>
              <div className="embla__slide__number">
                {" "}
                <video
                  className="h-full w-full object-contain rounded-lg shadow-sm "
                  controls
                  // src="https://www.w3schools.com/html/mov_bbb.mp4"
                  src="/videos/Recruiting Animation Video.mp4"
                  autoPlay={true}
                  muted={true}
                  loop={true}
                  // muted={false}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="embla__controls">
        <div className="embla__buttons">
          <PrevButton onClick={onPrevButtonClick} disabled={prevBtnDisabled} />
          <NextButton onClick={onNextButtonClick} disabled={nextBtnDisabled} />
        </div>

        <div className="embla__dots gap-1">
          {scrollSnaps.map((_, index) => (
            <DotButton
              key={index}
              onClick={() => onDotButtonClick(index)}
              className={"embla__dot".concat(
                index === selectedIndex ? " embla__dot--selected" : ""
              )}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default VideoAdCarousel;
