import { IPackagePriceMasterDto } from "@/models/adminModels/IPackagePriceMaster";
import { adminApi } from "@/services/axiosInstance";

export const getPackagePrice = async (): Promise<IPackagePriceMasterDto[]> => {
  const response = await adminApi.get<IPackagePriceMasterDto[]>(
    "api/package-price-masters"
  );
  return response.data;
};

export const getPackagePriceById = async (packagePriceId: number) => {
  const response = await adminApi.get<IPackagePriceMasterDto>(
    `api/package-price-masters/${packagePriceId}`
  );
  return response.data;
};

export const updatePackagePrice = async (data: IPackagePriceMasterDto) => {
  const response = await adminApi.post("api/package-price-masters", data);
  return response.data;
};
