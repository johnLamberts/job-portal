import { PaginatedResponse } from "@/models/applicantModels/IPaginatedResponse";
import { applicantApi } from "../axiosInstance";
import { IHiringCompaniesResponse } from "@/models/applicantModels/IHiringCompanies";
import { IHIringCompanyQueryParams } from "@/models/applicantModels/queryModels/IHiringCompanyQueryModel";
import { IJobResponse } from "@/models/clientModels/Job/IJobResponse";
import { IJobQueryParams } from "@/models/applicantModels/queryModels/IJobQueryModel";

export class HiringCompanyService {
  getAllHiringCompanies = async (queryParams: IHIringCompanyQueryParams) => {
    const { data } = await applicantApi.post<
      PaginatedResponse<IHiringCompaniesResponse>
    >("/api/hiring-companies/", queryParams);


    console.log("hiring service", data);

    return data;

  };

  getCompanyDetailsById = async (companyId?: string) => {
    const response = await applicantApi.get<IHiringCompaniesResponse>(
      `/api/hiring-companies/${companyId}`
    );

    return response.data;
  };

  getJobsByCompanyId = async (
    companyId?: string,
    queryParams?: IJobQueryParams
  ) => {
    const { data } = await applicantApi.get<PaginatedResponse<IJobResponse>>(
      `/api/hiring-companies/${companyId}/jobs`,
      { params: queryParams }
    );

    console.log(data);

    return data;
  };

  getFeaturedBannerById = async (
    companyId?: string,
  ) => {
    const { data } = await applicantApi.post(
      `/api/banner/${companyId}/increment-view`,
      null
    );

    return data;
  };
}

export const _hiringCompanyService = new HiringCompanyService();
