import { applicantApi } from "../axiosInstance";

interface ITermsAndConditionsDisplay {
  title: string;
  content?: string;
}

const convertLang = (lang: string) => {
  switch (lang) {
    case "en":
      lang = "English";
      break;
    case "ja":
      lang = "Japanese";
      break;
    case "ko":
      lang = "Korean";
      break;
    case "zh-CN":
      lang = "Chinese";
      break;
    default:
      lang = "";
      break;
  }
  return lang;
};

// Fetch Terms and Conditions For Applicants
export const getTermsAndConditionsApplicant = async ({
  language,
}: {
  language: string;
}) => {
  const response = await applicantApi.get<ITermsAndConditionsDisplay>(
    "/api/terms-and-conditions/applicant?" +
      new URLSearchParams({
        language: convertLang(language),
      }),
  );
  return response.data;
};

// Fetch Terms and Conditions For Landing Page
export const getTermsAndConditionsLandingPage = async ({
  language,
}: {
  language: string;
}) => {
  const response = await applicantApi.get<ITermsAndConditionsDisplay>(
    "/api/terms-and-conditions/landing-page?" +
      new URLSearchParams({
        language: convertLang(language),
      }),
  );
  return response.data;
};
