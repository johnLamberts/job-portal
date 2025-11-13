import { clientApi } from "../../axiosInstance";

const controller = "/api/Announcement/";
// export const getAnnouncementList = async (): Promise<any> => {
//   try {
//     const response = await adminApi.get(
//       "/api/announcement/get_announcement_list"
//     );
//     return response.data, "Announcemet";
//   } catch (error) {
//     throw new Error("Unable to fetch subaccounts");
//   }
// };
export const getAnnouncementList = async (): Promise<any> => {
  try {
    const response = await clientApi.get("/api/Announcement/announcement-list");
    return response.data;
  } catch (error) {
    throw new Error("Unable to fetch subaccounts");
  }
};
