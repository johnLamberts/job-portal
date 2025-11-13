import { type CarouselApi } from "@/components/ui/carousel";

import React, { useMemo, useState } from "react";

import Showcase from "./components/Showcase";
import Footer from "./components/Footer";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import { Link, useNavigate } from "react-router-dom";

import VideoAdCarousel from "./components/VideoAdCarousel/VideoAdCarousel";
// import "/src/pages/Home/components/VideoAdCarousel/embla.css";
import { EmblaOptionsType } from "embla-carousel";

import Announcement from "@/applicants/shared/Announcement";
import JobLanguagesCountData from "./components/JobsPerLanguageCountData";
import JobsPerCountryCountData from "./components/JobsPerCountryCountData";
import { useDispatch, useSelector } from "react-redux";
import { setJobNameOfJobQueryParams } from "@/redux/slices/jobQueryParamsSlice";
import { RootState } from "@/redux/store";
import { useQuery } from "@tanstack/react-query";
import { _clientVideoAdService } from "@/services/client/VideoAdService";
import { ChevronRight } from "lucide-react";
import TopCompanies from "./components/TopCompanies";
import { IVideoAdsResponse } from "@/models/clientModels/VideoManagement/IVideoAdsResponse";
import { useTranslation } from "@/provider/translation-provider";

type Props = {};

const Home = (props: Props) => {
  const { t } = useTranslation();

  const dispatch = useDispatch();
  const [api, setApi] = React.useState<CarouselApi>();
  const [current, setCurrent] = React.useState(0);
  const [count, setCount] = React.useState(0);
  const navigate = useNavigate();

  const OPTIONS: EmblaOptionsType = {};
  const SLIDE_COUNT = 10;
  const SLIDES = Array.from(Array(SLIDE_COUNT).keys());

  const { data: videoAds } = useQuery({
    queryFn: _clientVideoAdService.getVideoAdsForShowcase,
    queryKey: ["videoAds"],
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 5,
  });

  React.useEffect(() => {
    if (!api) {
      return;
    }

    setCount(api.scrollSnapList().length);
    setCurrent(api.selectedScrollSnap() + 1);

    api.on("select", () => {
      setCurrent(api.selectedScrollSnap() + 1);
    });
  }, [api]);

  //const isDesktop = useMediaQuery("(min-width: 768px)");

  const jobNameValueFromJobQueryParams = useSelector(
    (state: RootState) => state.jobQueryParams.jobName
  );

  // Tracks input state
  const [keyWordInput, setKeyWordInput] = useState(
    jobNameValueFromJobQueryParams
  );

  const handleKeywordInputChange = (val: string) => {
    setKeyWordInput(val);
  };

  const handleSearchByKeyword = () => {
    dispatch(setJobNameOfJobQueryParams({ joNameKeyword: keyWordInput }));
  };

   const activeVideoAds = useMemo(() => videoAds?.filter((ad) => {
    const today = new Date();
    const endDate = new Date(ad.endDate);
    return endDate >= today && !ad.isSuspended; 
  }) as any, [videoAds]);


  return (
    <div className="relative h-[2200px] bg-cover bg-center bg-no-repeat ">
      <section className="pt-4">
        <Announcement
          onClose={function (): void {
            throw new Error("Function not implemented.");
          }}
        />
        <div className="container mx-auto grid lg:grid-cols-[3fr_4fr] lg:gap-8 gap-y-5 items-stretch">
          <div className="order-2 lg:order-1 flex flex-col justify-center h-full">
            <div className="flex flex-col items-center">
              <div className="flex justify-center items-center w-[90%] gap-2 mb-4">
                <div className="flex items-center gap-2 flex-grow">
                  <Input
                    value={keyWordInput}
                    onChange={(e) => handleKeywordInputChange(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        handleSearchByKeyword();
                      }
                    }}
                    // className="placeholder-muted-foreground border-primary ring-primary focus-visible:ring-1 focus-visible:border-primary focus-visible:ring-primary"
                    placeholder={t("home.searchJobByKeywords")}
                    // placeholder="(e.g) Software"
                  />

                  <Button className="" onClick={handleSearchByKeyword}>
                    {t("home.search")}
                  </Button>
                </div>
              </div>

              <div className="w-full flex flex-col lg:flex-col md:flex-row md:gap-4">
                <JobLanguagesCountData />
                <JobsPerCountryCountData />
              </div>
            </div>
          </div>

          <div className="order-1 px-2 lg:px-0 lg:order-2 flex items-stretch h-full">
            {videoAds && videoAds.length !== 0 ? (
              <div className="w-full h-full flex items-stretch  lg:h-[670px]">
                <VideoAdCarousel
                  slides={activeVideoAds?.map((va: IVideoAdsResponse) => ({
                    companyId: va.clientInformationId,
                    url: va.videoPath,
                    videoId: va.id,
                    videoThumbnailPath: va.videoThumbnailPath,
                  }))}
                  options={OPTIONS}
                />
              </div>
            ) : (
              <div className="relative h-full lg:h-[450px] flex flex-col justify-between items-start gap-y-4 p-4 lg:py-10 lg:px-4 bg-slate-800 bg-[url(/images/pexels-nastyasensei-66707-335394.jpg)] bg-fixed bg-center bg-no-repeat bg-cover rounded-2xl">
                <h3 className="text-primary-foreground text-lg lg:text-3xl font-bold w-full lg:w-[60%] leading-tight">
                  Speak Two Languages? Speak to More Opportunities!
                </h3>
                <p className="text-gray-300 text-base lg:text-lg">
                  We connect you to companies that value what you bring.
                </p>
                <div className="lg:absolute lg:bottom-10 w-full flex justify-end lg:px-9">
                  <Link
                    className="group flex items-center gap-x-2"
                    to={"/applicant/jobs"}
                  >
                    <button
                      type="button"
                      className="group-hover:border-b border-primary-foreground text-primary-foreground font-semibold text-sm lg:text-xl uppercase"
                    >
                      Find Jobs
                    </button>
                    <ChevronRight className="text-primary-foreground" />
                  </Link>
                </div>
              </div>
    )}
        </div>

          {/* {videoAds?.length == 0 && (
            
          )} */}
        </div>
      </section>

      <Showcase />

      <TopCompanies />

      <Footer />
    </div>
  );
};

export default Home;
