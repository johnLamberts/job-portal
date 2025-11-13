import { ScoutingGuide1 } from "@/applicants/shared/SVG/ScoutingGuide1";
import scoutingGuide2 from "@/assets/Step 2 - Scouting guide.webp";
import { ScoutingGuide3 } from "@/applicants/shared/SVG/ScoutingGuide3";
import { ScoutingGuide4 } from "@/applicants/shared/SVG/ScoutingGuide4";
import step5 from "@/assets/Step 5.webp";
import scout1 from "@/assets/Scout 1.webp";
import step3 from "@/assets/Step 3.webp";
import step1 from "@/assets/Step 1.webp";
import step2 from "@/assets/Step 2.webp";
import step4 from "@/assets/Step 4.webp";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { displayRegisterModal } from "@/redux/slices/registerModalDialogSlice";
import { useSprings, animated } from "@react-spring/web";
import {
  ComponentProps,
  memo,
  ReactElement,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import bottomBg from "@/assets/bottom-bg.webp";
import topBg from "@/assets/top-bg.webp";
import { RootState } from "@/redux/store";
import { useQueryClient } from "@tanstack/react-query";
import { clearJobQueryParams } from "@/redux/slices/jobQueryParamsSlice";
import Footer from "../Home/components/Footer";
import { useMediaQuery } from "react-responsive";
import { useTranslation } from "@/provider/translation-provider";
import { BubbleText } from "@/applicants/shared/SVG/BubbleText";
import { LikeWithHeart } from "@/applicants/shared/SVG/LikeWithHeart";
import { PaperWithCheckIcon } from "@/applicants/shared/SVG/PaperWithCheckIcon";
import { PaperWithMagnifyingGlass } from "@/applicants/shared/SVG/PaperWithMagnifyingGlass";
import { Puzzle1 } from "@/applicants/shared/SVG/Puzzle1";
import { ThreePeopleIcon } from "@/applicants/shared/SVG/ThreePeopleIcon";

export const ApplicantGuideline = () => {
  const role = useSelector((state: RootState) => state.auth.role);

  return (
    <div className="overflow-x-hidden">
      <HeroHeader />
      <PerksSection />
      <Scouting />
      {role !== "Applicant" && <HeroFooter />}
      <Footer />
    </div>
  );
};

const HeroHeader = () => {
  const { t } = useTranslation();
  const isSmallScreen = useMediaQuery({ minWidth: 640 });
  const isMediumScreen = useMediaQuery({ minWidth: 768 });

  const stepsData = [
    {
      svg: step1,
      headerText: "STEP 1",
      description: t("applicantGuide.step1"),
    },
    {
      svg: step2,
      headerText: "STEP 2",
      description: t("applicantGuide.step2"),
    },
    {
      svg: step3,
      headerText: "STEP 3",
      description: t("applicantGuide.step3"),
    },
    {
      svg: step4,
      headerText: "STEP 4",
      description: t("applicantGuide.step4"),
    },
    {
      svg: step5,
      headerText: "STEP 5",
      description: t("applicantGuide.step5"),
    },
  ];

  const [featureStep, setFeatureStep] = useState<number>(0);

  const initSpringVal = useMemo(
    () => (isMediumScreen ? "220px" : isSmallScreen ? "180px" : "140px"),
    [isMediumScreen, isSmallScreen]
  );

  const [springs, springsApi] = useSprings(stepsData.length, () => ({
    from: {
      height: initSpringVal,
      width: initSpringVal,
    },
  }));

  const AnimatedStep = animated(Step);

  const animationConfig = useMemo(
    () => ({
      from: {
        height: isMediumScreen ? "220px" : isSmallScreen ? "180px" : "140px",
        width: isMediumScreen ? "220px" : isSmallScreen ? "180px" : "140px",
      },
      to: {
        height: isMediumScreen ? "240px" : isSmallScreen ? "200px" : "155px",
        width: isMediumScreen ? "240px" : isSmallScreen ? "200px" : "155px",
      },
      reset: {
        height: isMediumScreen ? "220px" : isSmallScreen ? "180px" : "140px",
        width: isMediumScreen ? "220px" : isSmallScreen ? "180px" : "140px",
      },
    }),
    [isMediumScreen, isSmallScreen]
  );

  useEffect(() => {
    const interv = setInterval(() => {
      setFeatureStep((prev) => (prev === 4 ? 0 : prev + 1));

      springsApi.current[featureStep].start({
        from: animationConfig.from,
        to: async (next) => {
          await next(animationConfig.to);
          await next(animationConfig.reset);
        },
      });
    }, 2000);

    return () => clearInterval(interv);
  }, [featureStep, animationConfig, springsApi]);

  useEffect(() => {
    springsApi.stop();
    springsApi.start({
      from: { height: initSpringVal, width: initSpringVal },
      reset: true,
    });
  }, [initSpringVal, springsApi]);

  return (
    <section className="relative w-full">
      <div
        className="absolute inset-0 bg-no-repeat bg-cover opacity-20 bg-[center_bottom] xs:bg-[center_bottom_-24rem] z-[-1]"
        style={{ backgroundImage: `url(${topBg})` }}
        aria-hidden="true"
      />
      <div className="flex flex-col gap-6 items-center w-full px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col gap-3 max-w-6xl w-full">
          <p className="text-2xl md:text-3xl lg:text-4xl xl:text-5xl 2xl:text-6xl text-center font-extrabold text-green-800 drop-shadow-lg">
            {t("applicantGuide.mainTitle")}
          </p>
          <div className="text-sm sm:text-md md:text-lg text-center px-2 space-y-2">
            <p>{t("applicantGuide.mainDescription")}</p>
            <p>{t("applicantGuide.chooseJobs")}</p>
          </div>
          <p className="text-xl sm:text-2xl md:text-3xl xl:text-4xl text-amber-600 font-bold text-center mt-2">
            {t("applicantGuide.stepsTitle")}
          </p>
        </div>

        <div className="w-full flex justify-center items-center py-8">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-6 md:gap-4 lg:gap-6 place-items-center">
            {springs.map((style, index) => (
              <AnimatedStep
                key={index}
                style={style}
                svg={stepsData[index].svg}
                description={stepsData[index].description}
                headerText={stepsData[index].headerText}
              />
            ))}
          </div>
        </div>
        <HeroButtons />
      </div>
    </section>
  );
};

HeroHeader.displayName = "HeroHeader";

type StepProps = ComponentProps<"div"> & {
  svg: string;
  headerText: string;
  description: string;
};

const Step = memo(({ svg, headerText, description, ...rest }: StepProps) => {
  return (
    <div
      className="flex flex-col items-center justify-start gap-3 bg-gradient-to-r from-yellow-200 to-pink-300 rounded-[30%] p-4 w-[140px] h-[140px] sm:w-[180px] sm:h-[180px] md:w-[200px] md:h-[200px] lg:w-[220px] lg:h-[220px]"
      {...rest}
    >
      <Badge className="text-[10px] sm:text-xs px-2 py-0.5 whitespace-nowrap flex-shrink-0">
        {headerText}
      </Badge>

      <div className="flex flex-col items-center justify-center flex-1 gap-2 w-full">
        <div className="flex items-center justify-center w-[60px] h-[60px] sm:w-[80px] sm:h-[80px] md:w-[90px] md:h-[90px]">
          <img
            src={svg}
            className="w-full h-full object-contain mix-blend-darken"
            loading="eager"
            alt={headerText}
          />
        </div>

        <p className="text-[9px] sm:text-[10px] md:text-xs text-center font-bold leading-tight px-1 line-clamp-3">
          {description}
        </p>
      </div>
    </div>
  );
});

Step.displayName = "Step";

const HeroButtons = memo(() => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const queryClient = useQueryClient();
  const auth = useSelector((state: RootState) => state.auth);

  const handleFindJobs = useCallback(async () => {
    dispatch(clearJobQueryParams());
    await queryClient.invalidateQueries({ queryKey: ["jobs"] });
    navigate("/applicant/jobs");
  }, [dispatch, queryClient, navigate]);

  const handleRegister = useCallback(() => {
    dispatch(displayRegisterModal());
  }, [dispatch]);

  return (
    <div className="flex flex-col sm:flex-row gap-4 sm:gap-8 mb-4 w-full max-w-4xl px-4">
      <Button
        className="w-full sm:flex-1 text-xs sm:text-sm md:text-base lg:text-lg xl:text-xl py-5 sm:py-6"
        onClick={handleFindJobs}
      >
        {t("applicantGuide.findJobs")}
      </Button>
      {auth.role !== "Applicant" && (
        <Button
          variant={"outline"}
          className="w-full sm:flex-1 text-xs sm:text-sm md:text-base lg:text-lg xl:text-xl py-5 sm:py-6"
          onClick={handleRegister}
        >
          {t("applicantGuide.createResume")}
        </Button>
      )}
    </div>
  );
});

HeroButtons.displayName = "HeroButtons";

const PerksSection = memo(() => {
  const { t } = useTranslation();

  const PERKS_DATA = [
    {
      icon: <PaperWithCheckIcon svgWidth={30} svgHeight={36} />,
      text: t("applicantGuide.winningResume"),
    },
    {
      icon: <PaperWithMagnifyingGlass svgWidth={30} svgHeight={38} />,
      text: t("applicantGuide.autoRecommend"),
    },
    {
      icon: <ThreePeopleIcon svgWidth={100} svgHeight={109} />,
      text: t("applicantGuide.globalFirms"),
    },
    {
      icon: <BubbleText svgWidth={30} svgHeight={42} />,
      text: t("applicantGuide.dreamCompanies"),
    },
    {
      icon: <Puzzle1 svgWidth={30} svgHeight={36} />,
      text: t("applicantGuide.matchJobs"),
    },
    {
      icon: <LikeWithHeart svgWidth={45} svgHeight={30} />,
      text: t("applicantGuide.saveJobs"),
    },
  ];
  return (
    <section className="mt-6 flex flex-col gap-6 px-4 sm:px-6 lg:px-8 mb-12 w-full">
      <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl text-center font-extrabold text-green-800 px-2">
        {t("applicantGuide.makeEasy")}
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 max-w-7xl mx-auto w-full">
        {PERKS_DATA.map((p, i) => (
          <div
            key={i}
            className="flex flex-col items-center justify-center border-2 border-green-800 rounded-lg py-6 sm:py-8 px-4 bg-white hover:scale-[1.02] transition min-h-[120px] sm:min-h-[140px]"
          >
            <div className="mb-2">{p.icon}</div>
            <p className="text-xs sm:text-sm md:text-base lg:text-lg text-center text-green-800 font-bold">
              {p.text}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
});

PerksSection.displayName = "PerksSection";

const Scouting = memo(() => {
  const { t } = useTranslation();
  const isSmallScreen = useMediaQuery({ minWidth: 640 });
  const isMediumScreen = useMediaQuery({ minWidth: 768 });
  const isLargeScreen = useMediaQuery({ minWidth: 1024 });

  const sizes = useMemo(
    () => getImageSize(isMediumScreen, isSmallScreen),
    [isMediumScreen, isSmallScreen]
  );

  const scoutingGuides = useMemo(
    () => [
      {
        svg: (
          <ScoutingGuide1
            svgWidth={sizes.scouting}
            svgHeight={sizes.scouting}
          />
        ),
        description: t("applicantGuide.scouting1"),
        step: 1,
        reverseOrientation: false,
      },
      {
        svg: (
          <img
            src={scoutingGuide2}
            className="w-12 h-16 xs:w-16 xs:h-20 sm:w-20 sm:h-24 md:w-24 md:h-32 lg:w-28 lg:h-36 xl:w-32 xl:h-40 object-contain mix-blend-darken"
            loading="eager"
            alt="Scouting Guide 2"
          />
        ),
        description: t("applicantGuide.scouting2"),
        step: 2,
        reverseOrientation: true,
      },
      {
        svg: (
          <ScoutingGuide4
            svgWidth={sizes.scouting}
            svgHeight={sizes.scouting}
          />
        ),
        description: t("applicantGuide.scouting3"),
        step: 3,
        reverseOrientation: true,
      },
      {
        svg: (
          <ScoutingGuide3
            svgWidth={sizes.scouting}
            svgHeight={sizes.scouting}
          />
        ),
        description: t("applicantGuide.scouting4"),
        step: 4,
        reverseOrientation: false,
      },
    ],
    [sizes, t]
  );

  const scoutImageSize = useMemo(
    () => (isLargeScreen ? 400 : isMediumScreen ? 300 : isSmallScreen ? 200 : 120),
    [isLargeScreen, isMediumScreen, isSmallScreen]
  );

  const circleSize = useMemo(
    () => (isLargeScreen ? 500 : isMediumScreen ? 400 : isSmallScreen ? 300 : 180),
    [isLargeScreen, isMediumScreen, isSmallScreen]
  );

  return (
    <section className="flex flex-col gap-6 sm:gap-8 md:gap-12 py-8 sm:py-12 md:py-16 relative w-full overflow-hidden lg:p-6 ">
      <div
        className="absolute inset-0 bg-no-repeat bg-cover opacity-20 bg-[center_bottom] xs:bg-[center_bottom_-24rem]"
        style={{ backgroundImage: `url(${bottomBg})` }}
        aria-hidden="true"
      />
      <div className="px-4 sm:px-6 lg:px-8">
        <p className="text-lg sm:text-xl md:text-2xl lg:text-3xl xl:text-4xl 2xl:text-5xl text-center font-bold text-amber-600 px-2">
          {t("applicantGuide.scoutingTitle")}
        </p>
        <p className="text-base sm:text-lg md:text-xl lg:text-2xl xl:text-3xl text-center font-semibold text-green-800 px-2">
          {t("applicantGuide.scoutingSubtitle")}
        </p>
        <p className="text-sm sm:text-base lg:text-lg xl:text-xl text-center text-green-800">
          {t("applicantGuide.scoutingIntro")}
        </p>
      </div>

      <div className="w-full flex justify-center relative px-4 sm:px-6 md:hidden">
        {/* Mobile Layout - Flex Column */}
        <div className="flex flex-col gap-6 w-full max-w-md">
          <div
            className="bg-cyan-100 rounded-full flex justify-center items-center border-4 border-black mx-auto"
            style={{
              width: `${circleSize}px`,
              height: `${circleSize}px`,
            }}
          >
            <img
              src={scout1}
              className="mix-blend-multiply object-contain"
              style={{
                width: `${scoutImageSize}px`,
                height: `${scoutImageSize}px`,
              }}
              width={scoutImageSize}
              height={scoutImageSize}
              loading="lazy"
              alt="Scout"
            />
          </div>
          
          <div className="flex flex-col gap-4">
            {scoutingGuides.map((guide, index) => (
              <ScoutingGuide
                key={index}
                svg={guide.svg}
                description={guide.description}
                step={guide.step}
                reverseOrientation={guide.reverseOrientation}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="w-full justify-center relative px-4 sm:px-6 hidden md:flex">
        {/* Desktop Layout - Original Grid */}
        <div
          className="bg-cyan-100 rounded-full flex justify-center items-center border-8 lg:border-[1rem] border-black"
          style={{
            width: `${circleSize}px`,
            height: `${circleSize}px`,
          }}
        >
          <img
            src={scout1}
            className="mix-blend-multiply object-contain"
            style={{
              width: `${scoutImageSize}px`,
              height: `${scoutImageSize}px`,
            }}
            width={scoutImageSize}
            height={scoutImageSize}
            loading="lazy"
            alt="Scout"
          />
        </div>
        <div
          className="grid grid-cols-2 absolute bottom-0 gap-y-12 lg:gap-y-16 gap-x-24 lg:gap-x-32 xl:gap-x-48 2xl:gap-x-64 z-50"
          style={{
            height: `${circleSize}px`,
          }}
        >
          {scoutingGuides.map((guide, index) => (
            <ScoutingGuide
              key={index}
              svg={guide.svg}
              description={guide.description}
              step={guide.step}
              reverseOrientation={guide.reverseOrientation}
            />
          ))}
        </div>
      </div>
    </section>
  );
});

Scouting.displayName = "Scouting";

type ScoutingGuideProps = {
  svg: React.ReactNode;
  description: string;
  step: number;
  reverseOrientation?: boolean;
};

const ScoutingGuide = memo(
  ({ svg, description, step, reverseOrientation }: ScoutingGuideProps) => {
    const isMediumScreen = useMediaQuery({ minWidth: 768 });

    return (
      <>
        {/* Mobile Layout - Flex Column */}
        <div className="flex md:hidden  flex-col gap-3 w-full items-center">
          <div className="flex-shrink-1 pb-6">{svg}</div>
          
          <div className="flex items-center border-2 border-green-800 rounded-lg min-h-20 sm:min-h-24 w-full relative bg-white text-center p-3 sm:p-4 md:pt-6 sm:pt-6">
            <p className="text-xs sm:text-sm w-full leading-tight">
              {description}
            </p>
            <div
              className="absolute -top-8 sm:-top-8 left-1/2 p-4 -translate-x-1/2 text-lg sm:text-xl font-bold italic bg-yellow-100 rounded-full flex items-center justify-center border-2 border-black w-10 h-10 sm:w-12 sm:h-12"
            >
              {step}
            </div>
          </div>
        </div>

        {/* Desktop Layout - Horizontal with reverseOrientation */}
        <div className={cn(
          "hidden md:flex gap-4 lg:gap-6 w-full items-center",
          reverseOrientation ? "flex-row" : "flex-row-reverse"
        )}>
          <div className="flex-shrink-0">{svg}</div>
          
          <div className="flex items-center border-2 border-green-800 rounded-xl min-h-28 lg:min-h-32 w-full relative bg-white text-center p-5 lg:p-6  md:pt-4 sm:pt-4">
            <p className="text-base lg:text-lg w-full leading-tight">
              {description}
            </p>
            <div
              className={cn(
                "absolute text-2xl lg:text-4xl xl:text-5xl font-bold italic bg-yellow-100 rounded-full flex items-center justify-center border-2 border-black",
                "w-14 h-14 lg:w-16 lg:h-16 xl:w-20 xl:h-20",
                "-top-6 lg:-top-7 xl:-top-12",
                reverseOrientation
                  ? "-left-5 lg:-left-6 xl:-left-8"
                  : "-right-5 lg:-right-6 xl:-right-8"
              )}
            >
              {step}
            </div>
          </div>
        </div>
      </>
    );
  }
);

ScoutingGuide.displayName = "ScoutingGuide";

const HeroFooter = memo(() => {
  const { t } = useTranslation();
  const dispatch = useDispatch();

  const handleRegister = useCallback(() => {
    dispatch(displayRegisterModal());
  }, [dispatch]);

  return (
    <section className="flex flex-col gap-4 py-6 sm:py-8 items-center px-4 sm:px-6 lg:px-8">
      <p className="text-base sm:text-lg md:text-xl lg:text-2xl xl:text-3xl 2xl:text-4xl text-center font-bold text-red-500 max-w-4xl px-2">
        {t("applicantGuide.scoutingCta")}
      </p>
      <Button
        className="w-full max-w-xs sm:max-w-sm md:max-w-md lg:max-w-lg text-sm sm:text-base md:text-lg lg:text-xl xl:text-2xl font-bold py-6 sm:py-8"
        onClick={handleRegister}
      >
        {t("applicantGuide.registerNow")}
      </Button>
    </section>
  );
});

HeroFooter.displayName = "HeroFooter";

export const getImageSize = (
  isMediumScreen: boolean,
  isSmallScreen: boolean
) => ({
  large: isMediumScreen ? 32 : isSmallScreen ? 24 : 16,
  small: isMediumScreen ? 14 : isSmallScreen ? 10 : 6,
  scouting: isMediumScreen ? 150 : isSmallScreen ? 100 : 50,
  scoutingImg: isMediumScreen ? 32 : isSmallScreen ? 24 : 16,
  scoutingImgH: isMediumScreen ? 40 : isSmallScreen ? 32 : 24,
});

export default ApplicantGuideline;
