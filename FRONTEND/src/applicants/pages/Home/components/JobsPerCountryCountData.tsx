import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useTranslation } from "@/provider/translation-provider";
import {
  clearJobQueryParams,
  setCountryCityOfJobQueryParams,
} from "@/redux/slices/jobQueryParamsSlice";
import { RootState } from "@/redux/store";
import { _applicantJobService } from "@/services/applicant/JobService";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronDown } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useMediaQuery } from "react-responsive";
import { useNavigate } from "react-router-dom";

type Props = {};

const JobsPerCountryCountData = ({}: Props) => {
  const { t } = useTranslation();
  const isLargeScreen = useMediaQuery({ minWidth: 1024 });
  const navigate = useNavigate();

  const dispatch = useDispatch();

  const queryClient = useQueryClient();

  // Retrieve the job keyword from redux store (the value came from the Search Input in the Home page)
  const jobKeyWord = useSelector(
    (state: RootState) => state.jobQueryParams.jobName,
  );

  const { data: jobsPerCountryData, isLoading } = useQuery({
    queryFn: () => _applicantJobService.getNoOfJobsPerCountryData(jobKeyWord),
    queryKey: ["jobsPerCountryCount", jobKeyWord],
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 5,
  });

  return (
    <div className="relative p-[3px] rounded-xl sm:rounded-2xl bg-primary-gradient bg-clip-padding w-full sm:w-[95%] md:w-[90%] mb-3 shadow-lg hover:shadow-xl transition-shadow duration-300">
      <div className="bg-background rounded-lg sm:rounded-xl px-4 sm:px-5 md:px-6 py-3 sm:py-4 md:py-5 h-full">
        <h3 className="text-base sm:text-lg md:text-xl font-bold text-center mb-3 sm:mb-4">
           {t("home.searchBilingualJobsByCountry")}
        </h3>

        {isLoading && (
          <div className="flex justify-center items-center py-8">
            <Spinner show={isLoading} />
          </div>
        )}

        {jobsPerCountryData && jobsPerCountryData.length != 0 && (
          <>
            <div className="grid lg:grid-cols-2 xs:grid-cols-1 sm:grid-cols-1 gap-2 sm:gap-3 my-3 mb-1">
              {jobsPerCountryData.map((jobsPerCountry, index) => (
                <div
                  key={jobsPerCountry.countryName}
                  onClick={async () => {
                    await dispatch(
                      setCountryCityOfJobQueryParams({
                        countryName: jobsPerCountry.countryName,
                        cityName: "",
                      }),
                    );
                    await queryClient.invalidateQueries({ queryKey: ["jobs"] });
                    navigate("/jobs");
                  }}
                  className="group relative bg-primary-gradient text-primary-foreground text-xs sm:text-sm md:text-base px-3 sm:px-4 py-2 sm:py-2.5 md:py-3 rounded-lg sm:rounded-xl flex flex-wrap justify-between items-center hover:scale-105 hover:shadow-lg transition-all duration-300 ease-in-out cursor-pointer overflow-hidden"
                  style={{
                    animation: `fadeInScale 0.4s ease-out ${index * 0.05}s both`
                  }}
                >
      <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
      <p className="text-neutral-50 font-bold relative z-10 truncate flex-1 text-left">
                    {jobsPerCountry.countryName}
                  </p>{" "}
      <p className="text-neutral-50 font-semibold relative z-10 bg-white/20 px-2 py-0.5 rounded-full text-xs sm:text-sm flex-shrink-0 min-w-[2rem] text-center">
                    ({jobsPerCountry.count})
                  </p>
                </div>
              ))}
            </div>
            <div className="flex justify-end mt-2 sm:mt-3">
              {/* {jobsPerCountryData.length > 9 && ( */}
              <Button
                variant="link"
                className="text-primary font-semibold text-sm sm:text-base hover:scale-105 transition-transform duration-200"
                onClick={async () => {
                  await dispatch(clearJobQueryParams());
                  await queryClient.invalidateQueries({ queryKey: ["jobs"] });
                  navigate("/applicant/jobs");
                }}
              >
                View More <ChevronDown className="w-4 h-4 sm:w-5 sm:h-5" />
              </Button>
              {/* )} */}
            </div>
          </>
        )}

        {jobsPerCountryData?.length == 0 && (
          <div className="flex justify-center items-center py-8 text-gray-500 text-sm sm:text-base">Job not found.</div>
        )}
      </div>
      
      <style>{`
        @keyframes fadeInScale {
          from {
            opacity: 0;
            transform: scale(0.9) translateY(10px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
      `}</style>
    </div>
  );
};

export default JobsPerCountryCountData;
