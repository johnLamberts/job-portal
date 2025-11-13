import RecommendedJobs from "./components/RecommendedJobs";
import { useNavigate } from "react-router-dom";

import { useState } from "react";
import { IJobQueryParams } from "@/models/applicantModels/queryModels/IJobQueryModel";
import AppliedJobsCountCard from "./components/AppliedJobsCountCard";
import SavedJobsCountCard from "./components/SavedJobsCountCard";

type Props = {};

const Dashboard = (props: Props) => {
  const navigate = useNavigate();

  const [jobQueryParams, setJobQueryParams] = useState<IJobQueryParams>({
    languages: [],
    employmentType: [],
    jobName: "",
    industry: "",
    monthlySalaryRangeCurrency: "",
    monthlySalaryRangeTo: undefined,
    monthlySalaryRangeFrom: undefined,
    pageNumber: 1,
    pageSize: 15,
    sortBy: "",
    sortOrder: "desc",
  });

  const handleFilterChange = (updatedQueryFilters: IJobQueryParams) => {
    setJobQueryParams(updatedQueryFilters);
  };

  const handleSearch = () => {
    console.log("Searching with filters:", jobQueryParams);
    // Call API or filter results here
  };

  const handleRefetchSavedJobCount = () => {
    //do a damn logic here
  };

  return (
    <div className="md:max-h-[calc(100vh-260px)] max-h-[calc(100vh-220px)] container mx-auto mt-3 ">
      {/* <div className="flex justify-center items-center mb-3">
        <SearchInput
          categoryType={"jobs"}
          queryFilters={jobQueryParams}
          onChangeFilterInputs={handleFilterChange}
          onSearch={handleSearch}
        />
      </div> */}

      <div className="flex justify-center">
        <div className="w-[90%] space-y-1">
          <div className="">
            <h3 className="text-xl text-primary font-bold">Dashboard</h3>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-dashboard-grid md:gap-7 gap-2">
            <div>
              <RecommendedJobs />
            </div>
            <div className="max-[1023px]:row-start-1 relative z-0">
              <div className="flex flex-row md:flex-wrap lg:flex-col  gap-4">
                {/* <div className=" p-[2px] w-full h-fit rounded-xl">
                  <ScoutCountCard />
                </div> */}

                <div className=" p-[2px] w-full h-fit rounded-xl">
                  <AppliedJobsCountCard />
                </div>

                <div className="p-[2px] w-full h-fit rounded-xl">
                  <SavedJobsCountCard
                    onRefetchSavedJobsCount={handleRefetchSavedJobCount}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
