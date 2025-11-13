import {
  ClientProfile,
  ClientRegistrationData,
  ClientSubAccountRegistrationData,
} from "@/models/clientModels/Client";
import { clientApi } from "../axiosInstance";
import "react-toastify/dist/ReactToastify.css";
import { IEmailVerificationRequest } from "@/models/clientModels/EmailVerification/IEmailVerificationRequest";
import { IEmailVerificationResponse } from "@/models/clientModels/EmailVerification/IEmailVerificationResponse";

// export const registerClient = async (data: ClientRegistrationData) => {
//   const response = await clientApi.post<{ message: string }>(
//     "/api/Auth/client-register",
//     data
//   );
//   return response.data;
// };

export const registerClient = async (data: ClientRegistrationData) => {
  const formData = new FormData();

  formData.append("companyName", data.companyName);
  formData.append("industry", data.industry);
  formData.append("companyType", data.companyType);
  formData.append("country", data.country);
  formData.append("companyEmail", data.companyEmail);
  formData.append("password", data.password);
  formData.append("confirmPassword", data.confirmPassword);
  formData.append("personInCharge", data.personInCharge);
  formData.append("countryCode", data.countryCode);
  formData.append("phoneNumber", data.phoneNumber);
  formData.append("companySize", data.companySize);
  formData.append("companyAddress", data.companyAddress);
  formData.append("landline", data.landline);

  if (data.howDoTheyKnowAboutBJP)
    formData.append("howDoTheyKnowAboutBJP", data.howDoTheyKnowAboutBJP);
  if (data.companyDetails)
    formData.append("companyDetails", data.companyDetails);
  if (data.companyWebsite)
    formData.append("companyWebsite", data.companyWebsite);

  if (data.uploadedProfileLogo)
    formData.append("uploadedProfileLogo", data.uploadedProfileLogo);

  if (data.uploadedCoverPhoto)
    formData.append("uploadedCoverPhoto", data.uploadedCoverPhoto);

  if (data.uploadedTinFile)
    formData.append("uploadedTinFile", data.uploadedTinFile);

  if (data.uploadedBusinessPermitFile)
    formData.append("uploadedBusinessPermitFile", data.uploadedBusinessPermitFile);

  if(data.uploadedPoeaFile)
    formData.append("uploadedPoeaFile",data.uploadedPoeaFile);

  const response = await clientApi.post<{ message: string }>(
    "/api/Auth/client-register",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return response.data;
};


export const emailVerification = async (
  email: string,
  companyType: string
): Promise<void> => {
  // localStorage.setItem("companyEmail", email);
  // localStorage.setItem("companyType", companyType);

  const verifyEmailRequest = {
    emailToVerify: email,
    companyType: companyType,
  };

  const response = await clientApi.post(
    `/api/Auth/email-verification`,
    verifyEmailRequest
  );

  return response.data;
};

export const resendEmailVerification = async (request: {
  emailToVerify: string;
}) => {
  const response = await clientApi.post(
    "/api/Auth/resend-email-verification",
    request
  );

  return response.data;
};

export const ValidateEmailVerification = async (
  request: IEmailVerificationRequest
) => {
  const response = await clientApi.post<IEmailVerificationResponse>(
    "/api/Auth/validate-email",
    request
  );

  return response.data;
};

// COMPANY PROFILE
export const getCompanyProfile = async (email: string): Promise<any> => {
  try {
    const response = await clientApi.post(
      "/api/Clients/company-profile",
      email,
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching company profile:", error);
    throw new Error("Unable to fetch company profile");
  }
};

export const registerCompanyProfile = async (
  data: ClientProfile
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
  formData.append("logoFilePath", data.logoFilePath?.name ?? "");
  formData.append("birFilePath", data.birFilePath?.name ?? "");
  formData.append(
    "businessPermitFilePath",
    data.businessPermitFilePath?.name ?? ""
  );
  formData.append("poeaFilePath", data.poeaFilePath?.name ?? "");
  const files = [
    data.logoFilePath,
    data.birFilePath,
    data.businessPermitFilePath,
    data.poeaFilePath,
  ];
  const fileTypes = ["LOGO", "BIR", "BUSINESS PERMIT", "POEA"];

  files.forEach((file, index) => {
    if (file instanceof File) {
      formData.append("files", file, file.name);
      formData.append("fileTypes", fileTypes[index]);
    }
  });

  await clientApi.post("/api/Clients/register-profile", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
      Accept: "application/json",
    },
  });
};

export const savebasicInfo = async (saveData: {
  companyAddress: string;
  phoneNumber: string;
  companySize: string;
  companyEmail: string;
}) => {
  try {
    const response = await clientApi.post("/api/Clients/edit-basic-info", {
      CompanyAddress: saveData.companyAddress,
      PhoneNumber: saveData.phoneNumber,
      CompanySize: saveData.companySize,
      CompanyEmail: saveData.companyEmail,
    });
    if (response.data) {
      const updatedClientDetails = await getCompanyProfile(
        saveData.companyEmail
      );
      return updatedClientDetails;
    }
  } catch (error) {
    throw error;
  }
};
