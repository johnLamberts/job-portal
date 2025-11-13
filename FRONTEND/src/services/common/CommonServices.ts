import {
  CitiesResponse,
  CountriesResponse,
} from "@/models/commonModels/commonModels";
import { applicantApi } from "../axiosInstance";
import { IIinfinitePaginatedResponse } from "@/models/applicantModels/IIinfinitePaginatedResponse";

// Fetch countries
export const getCountries = async ({
  pageSize,
  pageCursor,
  searchVal,
}: {
  pageCursor: number;
  pageSize: number;
  searchVal: string;
}) => {
  const response = await applicantApi.get<
    IIinfinitePaginatedResponse<CountriesResponse>
  >(
    "/api/masters/countries?" +
      new URLSearchParams({
        pageCursor: String(pageCursor),
        pageSize: String(pageSize),
        searchVal,
      }),
  );
  return response.data;
};

// Fetch cities
export const getCities = async () => {
  const response = await applicantApi.get<Array<CitiesResponse>>(
    "/api/masters/cities",
  );

  return response.data;
};

// Fetch cities by country
export const getCitiesByCountry = async (country: string) => {
  const response = await applicantApi.get<Array<CitiesResponse>>(
    "/api/masters/cities/" + country,
  );

  return response.data;
};
