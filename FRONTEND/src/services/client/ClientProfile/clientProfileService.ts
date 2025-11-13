import {
  ClientProfile,
  ICreateCompanyProfile,
} from "@/models/clientModels/Client";
import {
  ICompanyAboutResponse,
  IContactDetailsResponse,
  ICreateUpdateContactDetailRequest,
  IDeleteCompanyPhotoRequest,
  IMainAccountProfileResponse,
  IUpdateCompanyAboutUsRequest,
} from "@/models/clientModels/IClientProfile";
import { clientApi } from "@/services/axiosInstance";
import "react-toastify/dist/ReactToastify.css";

export class ClientProfileService {
  getMainProfile = async () => {
    const response = await clientApi.get<IMainAccountProfileResponse>(
      "/api/profile"
    );
    return response.data;
  };

  getMainProfileDyanamically = async (fields: string[]) => {
    const response = await clientApi.get<IMainAccountProfileResponse>(
      `/api/profile/dynamic?include=${fields.join(",")}`
    );

    return response.data;
  };

  getCompanyDetails = async () => {
    const response = await clientApi.get<IContactDetailsResponse>(
      "/api/profile/contacts"
    );

    return response.data;
  };

  getCompanyAboutUs = async () => {
    const response = await clientApi.get<ICompanyAboutResponse>(
      "/api/profile/about"
    );

    return response.data;
  };

  updateLogo = async (logoToUpload: FormData) => {
    const response = await clientApi.post("/api/profile/logo", logoToUpload, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return response.data;
  };

  updateBackgroundImage = async (bgImageToUpload: FormData) => {
    const response = await clientApi.post(
      "/api/profile/background-photo",
      bgImageToUpload,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );

    return response.data;
  };

  updateCompanyDetails = async (request: ICreateUpdateContactDetailRequest) => {
    const response = await clientApi.put<IContactDetailsResponse>(
      "/api/profile/contacts",
      request
    );

    return response.data;
  };

  updateCompanyAboutUs = async (request: IUpdateCompanyAboutUsRequest) => {
    const response = await clientApi.put<ICompanyAboutResponse>(
      "/api/profile/about",
      request
    );

    return response.data;
  };

  addCompanyPhotos = async (photos: FormData) => {
    const response = await clientApi.post(
      "/api/profile/company-photos",
      photos,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );

    return response.data;
  };

  updateCompanyPhoto = async (updateCompanyPhotoRequest: FormData) => {
    const response = await clientApi.put(
      "/api/profile/company-photos",
      updateCompanyPhotoRequest,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );

    return response.data;
  };

  deleteCompanyPhoto = async (
    deleteCompanyPhotoRequest: IDeleteCompanyPhotoRequest
  ) => {
    const response = await clientApi.delete("/api/profile/company-photos", {
      data: deleteCompanyPhotoRequest,
    });

    return response.data;
  };

  uploadLogoForMembershipShowcase = async (
    uploadedLogoToShowcase: FormData
  ) => {
    const response = await clientApi.post<{ logoForMembershipUrl: string }>(
      "/api/profile/membership-logo/",
      uploadedLogoToShowcase,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );

    return response.data;
  };
}

export const _clientProfileService = new ClientProfileService();

export const registerCompanyProfile = async (
  data: ICreateCompanyProfile
): Promise<void> => {
  const formData = new FormData();

  formData.append("companyName", data.companyName);
  formData.append("industry", data.industry);
  formData.append("country", data.country);
  formData.append("companyEmail", data.companyEmail);
  formData.append("companyDetails", data.companyDetails ?? "");
  formData.append("companySize", data.companySize);
  formData.append("companyAddress", data.companyAddress);
  formData.append("Landline", data.landline);
  formData.append("companyWebsite", data.companyWebsite ?? "");

  // Append files individually
  if (data.uploadedLogoFile)
    formData.append("uploadedLogoFile", data.uploadedLogoFile);
  // if (data.uploadedTinFile)
  //   formData.append("uploadedTinFile", data.uploadedTinFile);
  // if (data.uploadedBusinessPermitFile)
  //   formData.append(
  //     "uploadedBusinessPermitFile",
  //     data.uploadedBusinessPermitFile
  //   );
  // if (data.uploadedPoeaFile)
  //   formData.append("uploadedPoeaFile", data.uploadedPoeaFile);

  const response = await clientApi.post(
    "/api/Clients/register-profile",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
        Accept: "application/json",
      },
    }
  );

  return response.data;
};

export const getCompanyProfile = async (): Promise<ClientProfile> => {
  const response = await clientApi.post("/api/Clients/company-profile");
  return response.data;
};
