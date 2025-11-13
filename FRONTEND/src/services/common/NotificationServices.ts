import { INotificationResponse } from "@/models/Notifications/INotificationResponse";
import { adminApi, notificationApi } from "../axiosInstance";

export interface INotificationQuery {
  category: string;
}

export class NotificationService {
  getApplicantNotifications = async (queryParams?: INotificationQuery) => {
    const response = await notificationApi.get<INotificationResponse[]>(
      "/api/notifications",
      { params: queryParams }
    );
    return response.data;
  };

  getClientNotifications = async (queryParams?: INotificationQuery) => {
    const response = await notificationApi.get<INotificationResponse[]>(
      "/api/notifications",
      { params: queryParams }
    );
    return response.data;
  };

  getAdminNotifications = async (queryParams?: INotificationQuery) => {
    const response = await adminApi.get<INotificationResponse[]>(
      "/api/notifications",
      { params: queryParams }
    );
    return response.data;
  };

  updateNotificationReadStatus = async (notifId: number) => {
    const response = await notificationApi.put("/api/notifications", {
      notifIdToUpdate: notifId,
    });

    return response.data;
  };
}

export const _notificationService = new NotificationService();
