import { IJobQueryParams } from "@/models/applicantModels/queryModels/IJobQueryModel";
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

const initialState: IJobQueryParams = {
  countryCity: [],
  languages: [],
  employmentType: [],
  jobName: "",
  industry: "",
  keyword: "",
  monthlySalaryRangeCurrency: "",
  monthlySalaryRangeTo: undefined,
  monthlySalaryRangeFrom: undefined,
  pageNumber: 1,
  pageSize: 10,
  sortBy: "",
  sortOrder: "desc",
};

const jobQueryParamsSlice = createSlice({
  name: "jobQueryParams",
  initialState,
  reducers: {
    setJobQueryParameters: (
      state,
      action: PayloadAction<{ updatedQueryParams: IJobQueryParams }>,
    ) => {
      //   state = action.payload.updatedQueryParams;
      return { ...state, ...action.payload.updatedQueryParams };

      //   state.country = action.payload.updatedQueryParams.country;
      //   state.languages = action.payload.updatedQueryParams.languages;
      //   state.employmentType = action.payload.updatedQueryParams.employmentType;
      //   state.jobName = action.payload.updatedQueryParams.jobName;
      //   state.industry = action.payload.updatedQueryParams.industry;
      //   state.monthlySalaryRangeCurrency =
      //     action.payload.updatedQueryParams.monthlySalaryRangeCurrency;
      //   state.monthlySalaryRangeFrom =
      //     action.payload.updatedQueryParams.monthlySalaryRangeFrom;
      //   state.monthlySalaryRangeTo =
      //     action.payload.updatedQueryParams.monthlySalaryRangeTo;
      //   state.pageNumber = action.payload.updatedQueryParams.pageNumber;
      //   state.pageSize = action.payload.updatedQueryParams.pageSize;
      //   state.sortBy = action.payload.updatedQueryParams.sortBy;
      //   state.sortOrder = action.payload.updatedQueryParams.sortOrder;
    },
    setJobNameOfJobQueryParams: (
      state,
      action: PayloadAction<{ joNameKeyword?: string }>,
    ) => {
      return {
        ...initialState,
        jobName: action.payload.joNameKeyword,
      };
    },
    setLanguageOfJobQueryParams: (
      state,
      action: PayloadAction<{ languageName: string }>,
    ) => {
      return {
        ...initialState,
        jobName: state.jobName,
        languages: [action.payload.languageName],
      };
    },
    setCountryCityOfJobQueryParams: (
      state,
      action: PayloadAction<{ countryName: string; cityName: string }>,
    ) => {
      return {
        ...initialState,
        jobName: state.jobName,
        countryCity: [
          {
            city: action.payload.cityName,
            country: action.payload.countryName,
          },
        ],
      };
    },
    clearJobQueryParams: () => {
      return initialState;
    },
  },
});

// export actions
export const {
  setJobQueryParameters,
  setJobNameOfJobQueryParams,
  setLanguageOfJobQueryParams,
  setCountryCityOfJobQueryParams,
  clearJobQueryParams,
} = jobQueryParamsSlice.actions;

//export reducer
export default jobQueryParamsSlice.reducer;
