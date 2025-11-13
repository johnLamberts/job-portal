import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { INotificationResponse } from "@/models/Notifications/INotificationResponse";
import { notificationApiBaseUrl } from "@/services/axiosInstance";

export function useEventStreamNotifications() {
  const queryClient = useQueryClient();
  const accessToken = localStorage.getItem("accessToken");
  useEffect(() => {
    const url = `${notificationApiBaseUrl}/api/notifications/stream?accessToken=${accessToken}`;
    const eventSource = new EventSource(url);

    eventSource.onmessage = (event) => {
      try {
        const data: INotificationResponse[] = JSON.parse(event.data);
        queryClient.setQueryData<INotificationResponse[]>(
          ["notifs"],
          (old = []) => {
            const existingIds = new Set(old.map((n) => n.id));
            const newNotifications = data.filter((n) => !existingIds.has(n.id));
            return [...newNotifications, ...old]; // prepend new ones
          }
        );
      } catch (err) {
        console.error("Invalid SSE data", err);
      }
    };

    return () => {
      eventSource.close();
    };
  }, [queryClient]);
}
