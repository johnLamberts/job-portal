import { getAnonymousId } from "@/applicants/pages/Company/utils/anonymous-tracking";
import { logout, refreshAccessToken } from "@/redux/slices/authSlice";
import { store } from "@/redux/store";
import axios, { AxiosInstance } from "axios";
import { toast } from "sonner";
// Utility function to create an Axios instance

const createApiInstance = (baseURL: string): AxiosInstance => {
  const apiInstance = axios.create({
    baseURL,
    // headers: {
    //   "Content-Type": "application/json", // Generalized header
    // },
    // withCredentials: true,
    headers: {
      Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
    },

    timeout: 0,
  });

  // Request Interceptor
  // apiInstance.interceptors.request.use(
  //   (config) => {
  //     // const accessToken = store.getState().auth.accessToken;
  //     const accessToken = localStorage.getItem("accessToken");
  //     if (accessToken) {
  //       // config.headers.Authorization = `Bearer ${accessToken}`;
  //       config.headers.Authorization = `Bearer ${accessToken}`;
  //     }
  //     return config;
  //   },
  //   (error) => Promise.reject(error)
  // );
  apiInstance.interceptors.request.use(
    (config) => {
      // const accessToken = store.getState().auth.accessToken;
      const accessToken = localStorage.getItem("accessToken");
      if (accessToken) {
        // config.headers.Authorization = `Bearer ${accessToken}`;
        config.headers.Authorization = `Bearer ${accessToken}`;
      } else {
        // Anonymous user - set an identifier for anonymous user
        const anonymousUserId = getAnonymousId()


        config.headers['X-Anonymous-User-Id'] = anonymousUserId;
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  // Response Interceptor
  apiInstance.interceptors.response.use(
    (response) => {
      if (response.data.success == false) {
        if (response.data.msg == "Session expired. No sender found. Claims: ") {
          //is session expired
          toast.error("Session Expired, Please Login..");
        }
      }
      return response;
    },
    async (error) => {
      const originalRequest = error.config;
      if (
        error.response?.status === 401 &&
        !originalRequest._retry &&
        store.getState().auth.accessToken
      ) {
        originalRequest._retry = true; // Prevent infinite retry loop

        try {
          const refreshToken = store.getState().auth.refreshToken;
          // Attempt token refresh
          const { data } = await applicantApi.post("/api/Auth/refresh-token", {
            refreshToken,
          });


          // update tokens in redux state
          store.dispatch(refreshAccessToken(data));

          //Retry the original request with the new access token
          originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
          return apiInstance(originalRequest);
        } catch (refreshError) {
          // if refresh fails, log out the user
          store.dispatch(logout());

          // Redirect to home page
          // window.location.href = "/";

          // console.error("Unauthorized - Redirecting to login...");
        }

        // Handle unauthorized globally (e.g., logout or redirect)
      }
      return Promise.reject(error);
    }
  );

  return apiInstance;
};

// Applicant API
export const applicantApiBaseUrl = import.meta.env.VITE_APPLICANT_API_BASE_URL;
// export const applicantApiBaseUrl = "https://localhost:7234";
export const applicantApi = createApiInstance(applicantApiBaseUrl);
console.log(`APPLICANT: Using API URL: ${applicantApiBaseUrl}`);

// Client API
export const clientApiBaseUrl = import.meta.env.VITE_CLIENT_API_BASE_URL;
export const clientApi = createApiInstance(clientApiBaseUrl);
console.log(`CLIENT: Using API URL: ${clientApiBaseUrl}`);

// Admin API
export const adminApiBaseUrl = import.meta.env.VITE_ADMIN_API_BASE_URL;
export const adminApi = createApiInstance(adminApiBaseUrl);
console.log(`ADMIN: Using API URL: ${adminApiBaseUrl}`);

export const notificationApiBaseUrl = import.meta.env
  .VITE_NOTIFICATION_API_BASE_URL;
export const notificationApi = createApiInstance(notificationApiBaseUrl);
console.log(`Notification API: Using API URL: ${notificationApiBaseUrl}`);
