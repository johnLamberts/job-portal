import {
  INewPackagePrice,
  IOldPackagePrice,
  IPackage,
  IPackagePriceMasterDto,
} from "@/models/adminModels/IPackagePriceMaster";
import { QueryParams } from "@/models/adminModels/queryparams";
import { adminApi, clientApi } from "@/services/axiosInstance";

export const getPackagePrice = async (): Promise<IPackagePriceMasterDto[]> => {
  const response = await adminApi.get<IPackagePriceMasterDto[]>(
    "api/package-price-masters"
  );
  return response.data;
};

export const getActivePackages = async () => {
  const response = await clientApi.get<IPackage[]>("api/packages-plan");
  return response.data;
};

export const getPackagePriceHistoryById = async (
  packagePriceId: number,
  queryParams: QueryParams // Make queryParams optional
): Promise<IPackagePriceMasterDto> => {
  try {
    const response = await adminApi.get<IPackagePriceMasterDto>(
      `api/package-price-masters/history/${packagePriceId}`,
      { params: queryParams }
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching package price:", error);
    throw error; // Rethrow error to be handled by caller
  }
};

export const getPackagePriceById = async (packagePriceId: number) => {
  const response = await adminApi.get<IPackagePriceMasterDto>(
    `api/package-price-masters/${packagePriceId}`
  );
  return response.data;
};

export const updatePackagePrice = async (
  newPackagePrice: INewPackagePrice,
  oldPackagePrice: IOldPackagePrice,
  packagePriceId: number
) => {
  const requestBody = { newPackagePrice, oldPackagePrice }; // Send as an object
  console.log(requestBody);
  const response = await adminApi.put(
    `api/package-price-masters/${packagePriceId}`,
    requestBody // Pass as a single object
  );
  console.log(response.data);
  return response.data;
};
export const generateHistoryExcel = async (
  packagePriceId: number,
  type: string,
  monthValidity: string
) => {
  const response = await adminApi.get(
    `api/package-price-masters/generate/${monthValidity}/${type}/${packagePriceId}`,
    {
      responseType: "arraybuffer", // Ensure the response is treated as binary data
    }
  );

  if (response.status !== 200) {
    throw new Error("Failed to generate Excel file");
  }

  return {
    data: response.data, // Binary data (ArrayBuffer)
    headers: response.headers, // Response headers
  };
};
