import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useTranslation } from "@/provider/translation-provider";
import {
  clearJobQueryParams,
  setLanguageOfJobQueryParams,
} from "@/redux/slices/jobQueryParamsSlice";
import { RootState } from "@/redux/store";
import { _applicantJobService } from "@/services/applicant/JobService";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronDown } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

type Props = {};

const JobsPerLanguageCountData = ({}: Props) => {
  const { t } = useTranslation();
  
  const navigate = useNavigate();

  const dispatch = useDispatch();

  // Retrieve the job keyword from redux store (the value came from the Search Input in the Home page)
  const jobKeyWord = useSelector(
    (state: RootState) => state.jobQueryParams.jobName,
  );

  const { data: jobLanguages, isLoading } = useQuery({
    queryFn: () => _applicantJobService.getNoOfJobsPerLanguageData(jobKeyWord),
    queryKey: ["jobLanguageCount", jobKeyWord],
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 5,
  });

  const queryClient = useQueryClient();

  return (
    <div className="relative p-[3px] rounded-xl sm:rounded-2xl bg-primary-gradient bg-clip-padding w-full sm:w-[95%] md:w-[90%] mb-3 shadow-lg hover:shadow-xl transition-shadow duration-300">
      <div className="bg-background rounded-lg sm:rounded-xl px-4 sm:px-5 md:px-6 py-3 sm:py-4 md:py-5">
        <h3 className="text-base sm:text-lg md:text-xl font-bold text-center mb-3 sm:mb-4">
          {t("home.searchBilingualJobsByLanguage")}
        </h3>
        {isLoading && (
          <div className="flex justify-center items-center py-8">
            <Spinner show={isLoading} />
          </div>
        )}
        {jobLanguages && jobLanguages.length != 0 && (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-1 md:grid-cols-1 lg:grid-cols-2 gap-2 sm:gap-3 md:gap-4 my-3 sm:my-4 mb-1">
  {jobLanguages.map((jobLanguage, index) => (
    <div
      key={jobLanguage.languageName}
      onClick={async () => {
        await dispatch(
          setLanguageOfJobQueryParams({
            languageName: jobLanguage.languageName,
          }),
        );
        await queryClient.invalidateQueries({ queryKey: ["jobs"] });
        navigate("/jobs");
      }}
      className="group relative bg-primary-gradient text-primary-foreground text-xs sm:text-sm md:text-base px-3 sm:px-4 py-2.5 sm:py-3 md:py-3.5 rounded-lg sm:rounded-xl flex items-center justify-between gap-2 hover:scale-105 hover:shadow-lg transition-all duration-300 ease-in-out cursor-pointer overflow-hidden"
      style={{
        animation: `fadeInScale 0.4s ease-out ${index * 0.05}s both`
      }}
    >
      <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
      
      {/* Language name - left aligned with truncate */}
      <p className="text-neutral-50 font-bold relative z-10 truncate flex-1 text-left">
        {jobLanguage.languageName}
      </p>
      
      {/* Count badge - right aligned with fixed size */}
      <p className="text-neutral-50 font-semibold relative z-10 bg-white/20 px-2 py-0.5 rounded-full text-xs sm:text-sm flex-shrink-0 min-w-[2rem] text-center">
        ({jobLanguage.count})
      </p>
    </div>
  ))}
</div>
            <div className="flex justify-end mt-2 sm:mt-3">
              {/* {jobLanguages.length > 9 && ( */}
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

        {jobLanguages?.length == 0 && (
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

export default JobsPerLanguageCountData;
