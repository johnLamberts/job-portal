import model from "../../../assets/Model.webp";
import { ReactElement } from "react";
import threePeople from "@/assets/Three people 1.webp";
import fourPeopleWithLaptop from "@/assets/Four people with laptop 1.webp";
import twoPeopleWithPuzzle from "@/assets/Two people with puzzle 1.webp";
import girlWithCalculator from "@/assets/Girl with calculator 1.webp";
import threeBoysOneGirl from "@/assets/Three boys with 1 girl 1.webp";
import { PremiumPerks } from "@/applicants/shared/SVG/PremiumPerks";
import { JobAds } from "@/applicants/shared/SVG/JobAds";
import { BilingualTalentScouting } from "@/applicants/shared/SVG/BilingualTalentScouting";
import { DigitalBanners } from "@/applicants/shared/SVG/DigitalBanners";
import { DigitalVideoCom } from "@/applicants/shared/SVG/DigitalVideoCom";
import { InstantMessaging } from "@/applicants/shared/SVG/InstantMessaging";
import GetAQuoteFormDialog from "./components/GetAQuoteFormDialog";
import Footer from "../Home/components/Footer";
import { useMediaQuery } from "react-responsive";
import { useTranslation } from "@/provider/translation-provider";

const AdvertiseWithUs = () => {
  return (
    <>
      <Hero />
      <Content />
      <Advantages />
      <Footer />
    </>
  );
};

const Hero = () => {
  const { t } = useTranslation();
  return (
    <section className="flex flex-col items-center lg:flex-row relative bg-zinc-100 min-h-[600px] pb-8 lg:pb-0">
      <div className="flex justify-center lg:justify-start w-full lg:w-auto">
        <img
          src={model}
          alt=""
          className="object-cover h-[300px] w-[300px] md:h-[400px] md:w-[400px] lg:h-[500px] lg:w-[500px] xl:h-[600px] xl:w-[600px] 2xl:h-[700px] 2xl:w-[700px] bg-transparent lg:absolute bottom-0 lg:-top-[100px] lg:left-0"
        />
      </div>
      <div className="flex flex-col items-center gap-4 lg:gap-8 lg:ml-[500px] xl:ml-[550px] 2xl:ml-[700px] px-4 lg:px-8 xl:px-12 w-full lg:w-auto">
        <p className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl 2xl:text-8xl font-bold text-green-800 text-center drop-shadow-xl">
          {t("advertise.mainTitle")}
        </p>
        <p className="text-sm sm:text-base md:text-lg lg:text-xl xl:text-2xl 2xl:text-3xl text-black text-center drop-shadow-lg w-full lg:w-3/4">
          {t("advertise.mainDescription")}
        </p>
        <p className="text-md sm:text-lg md:text-xl lg:text-2xl xl:text-3xl 2xl:text-4xl text-amber-600 font-semibold italic text-center drop-shadow-lg w-full">
           {t("advertise.personalizedAds")}
        </p>
        <GetAQuoteFormDialog />
      </div>
    </section>
  );
};

const Content = () => {
  const { t } = useTranslation();
  const isSmallScreen = useMediaQuery({ minWidth: 640 });
  const isMediumScreen = useMediaQuery({ minWidth: 768 });
  
  const getImageWidth = () => {
    if (isMediumScreen) return "w-44";
    if (isSmallScreen) return "w-36";
    return "w-28";
  };

  return (
    <section className="flex flex-col items-center mb-8 px-4">
      <p className="text-lg sm:text-xl md:text-2xl lg:text-3xl xl:text-4xl 2xl:text-5xl font-semibold text-green-800 text-center my-8">
                   {t("advertise.easiestWay")}
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 lg:gap-6 xl:gap-8 w-full max-w-7xl">
        <ContentGraphic
          svg={
            <img
              src={threePeople}
              className={`${getImageWidth()} mix-blend-darken`}
              alt="Three people"
            />
          }
          description={t("advertise.largestPool")}
        />
        <ContentGraphic
          svg={
            <img
              src={fourPeopleWithLaptop}
              className={`${getImageWidth()} mix-blend-darken`}
              alt="Four people with laptop"
            />
          }
          description={t("advertise.streamlineHiring")}
        />
        <ContentGraphic
          svg={
            <img
              src={twoPeopleWithPuzzle}
              className={`${getImageWidth()} mix-blend-darken`}
              alt="Two people with puzzle"
            />
          }
          description={t("advertise.hireDomain")}
        />
        <ContentGraphic
          svg={
            <img
              src={girlWithCalculator}
              className={`${getImageWidth()} mix-blend-darken`}
              alt="Girl with calculator"
            />
          }
          description={t("advertise.costEfficient")}
        />
        <ContentGraphic
          svg={
            <img
              src={threeBoysOneGirl}
              className={`${getImageWidth()} mix-blend-darken`}
              alt="Three boys one girl"
            />
          }
          description="Promote and Highlight your company in Bilingual Commnunities"
        />
      </div>
    </section>
  );
};

type ContentGraphic = {
  svg: ReactElement;
  description: string;
};

const ContentGraphic = ({ svg, description }: ContentGraphic) => {
  return (
    <div className="flex flex-col items-center">
      {svg}
      <p className="text-center text-xs sm:text-sm md:text-base w-full max-w-[208px]">{description}</p>
    </div>
  );
};

const Advantages = () => {
  const { t} = useTranslation();
  const isSmallScreen = useMediaQuery({ minWidth: 640 });
  const isMediumScreen = useMediaQuery({ minWidth: 768 });
  
  const getSvgSize = () => {
    if (isMediumScreen) return { height: 100, width: 140 };
    if (isSmallScreen) return { height: 75, width: 110 };
    return { height: 50, width: 80 };
  };

  const svgSize = getSvgSize();

  return (
    <section className="p-4 sm:p-6 md:p-8 space-y-4">
      <p className="text-md sm:text-lg md:text-xl lg:text-2xl xl:text-3xl 2xl:text-4xl font-semibold text-green-800 text-center">
        {t("advertise.unmatchedBenefits")}
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
        <AdvantageGraphic
          svg={
            <PremiumPerks
              svgHeight={svgSize.height}
              svgWidth={svgSize.width}
            />
          }
          title={t("advertise.premiumPerks")}
          description={t("advertise.vipMember")}
        />
        <AdvantageGraphic
          svg={
            <JobAds
              svgHeight={svgSize.height}
              svgWidth={svgSize.width}
            />
          }
          title={t("advertise.jobAdsTitle")}
          description={t("advertise.jobAdsDesc")}
          emphasis="creation of language specific job advertisement."
        />
        <AdvantageGraphic
          svg={
            <BilingualTalentScouting
              svgHeight={svgSize.height}
              svgWidth={svgSize.width}
            />
          }
          title={t("advertise.talentScoutingTitle")}
          description={t("advertise.talentScoutingDesc")}
          emphasis="IT, Technical, Accounting, Finance, Sales, HR, Admin, Engineering, Customer Service, Banking Medical, Leadership, C roles and more."
        />
        <AdvantageGraphic
          svg={
            <DigitalBanners
              svgHeight={svgSize.height}
              svgWidth={svgSize.width}
            />
          }
          title={t("advertise.digitalBannersTitle")}
          description={t("advertise.digitalBannersDesc")}
        />
        <AdvantageGraphic
          svg={
            <DigitalVideoCom
              svgHeight={svgSize.height}
              svgWidth={svgSize.width}
            />
          }
          title={t("advertise.videoCommercialTitle")}
          description={t("advertise.videoCommercialDesc")}
        />
        <AdvantageGraphic
          svg={
            <InstantMessaging
              svgHeight={svgSize.height}
              svgWidth={svgSize.width}
            />
          }
          title={t("advertise.instantMessagingTitle")}
          description={t("advertise.instantMessagingDesc")}
          />
      </div>
    </section>
  );
};

type AdvantageGraphicProps = {
  svg: ReactElement;
  title: string;
  description: string;
  emphasis?: string;
};

const AdvantageGraphic = ({
  svg,
  description,
  title,
  emphasis,
}: AdvantageGraphicProps) => {
  return (
    <div className="flex flex-col p-3 sm:p-4 items-center rounded-lg border-2 border-green-800 hover:scale-[1.02] duration-75 transition-transform">
      <div className="mb-2">{svg}</div>
      <p className="text-green-800 text-sm sm:text-base md:text-lg lg:text-xl xl:text-2xl 2xl:text-3xl text-center font-semibold mb-2">
        {title}
      </p>
      <p className="text-xs sm:text-sm md:text-base text-center">
        {description} <b>{emphasis}</b>
      </p>
    </div>
  );
};

export default AdvertiseWithUs;
