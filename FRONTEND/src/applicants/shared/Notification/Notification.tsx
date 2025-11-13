import { CardHeader, CardContent, CardTitle } from "@/components/ui/card";

import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { BellRing } from "lucide-react";
import { Button } from "@/components/ui/button";
import { INotificationResponse } from "@/models/Notifications/INotificationResponse";
import { RootState } from "@/redux/store";
import { notificationApiBaseUrl } from "@/services/axiosInstance";
import { _notificationService } from "@/services/common/NotificationServices";
import * as signalR from "@microsoft/signalr";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import NotificationCard from "@/client/shared/Notification/components/NotificationCard";
import { Badge } from "@/components/ui/badge";
import { IPaginatedResponse } from "@/models/clientModels/IPaginatedResponse";
import { IAppliedJobResponse } from "@/models/applicantModels/IAppliedJob";

type Props = {};

const Notification = (props: Props) => {
  const [notifications, setNotifications] = useState<INotificationResponse[]>(
    [],
  );

  const [isOpen, setIsOpen] = useState(false);

  const [notificationCategory, setNotificationCategory] = useState("All");

  const accessToken = useSelector((state: RootState) => state.auth.accessToken);

  // Fetch notifications from db
  const {
    data: fetchedNotifications,
    isLoading,
    error,
  } = useQuery({
    queryFn: () => _notificationService.getApplicantNotifications(),
    queryKey: ["notifs"],
    enabled: accessToken != null,
    refetchOnWindowFocus: false,
  });

  // Derived values
  const allNotifsCount = notifications.filter((notif) => !notif.isRead).length;

  const queryClient = useQueryClient();

  const updatedApplicationStatusCount = notifications.filter(
    (notif) => notif.category == "Updated Application Status" && !notif.isRead,
  ).length;

  // Set the notification state when the fetched notifications are retrieved
  useEffect(() => {
    if (fetchedNotifications != undefined) {
      setNotifications(fetchedNotifications);
    } else {
    }
  }, [fetchedNotifications]);

  // For subscribing to notification hub (real time)
  useEffect(() => {
    if (!accessToken) return; // Don't connect if no access token

    const url = `${notificationApiBaseUrl}/chathub`;
    console.log("Url: ", url);
    const connection = new signalR.HubConnectionBuilder()
      .withUrl(`${notificationApiBaseUrl}/chathub`, {
        accessTokenFactory: () => accessToken || "",
      })
      .withAutomaticReconnect()
      .build();

    connection
      .start()
      .then(() => console.log("Connected to signal R!"))
      .catch((err: any) => console.error("SingalR Connection Error: ", err));

    connection.on("ReceiveNotification", async (res: INotificationResponse) => {
      // console.log(res);
      // console.log("Current Notifications: ", notifications);
      if (res.groupId) {
        setNotifications((prevNotifications) => {
          return prevNotifications.filter((notif) => {
            if (
              !(notif.groupId == res.groupId && notif.category == res.category)
            ) {
              return notif;
            }
          });
        });

        // Invalidate applied job query to get latest status
        await queryClient.invalidateQueries({ queryKey: ["appliedJobs"] });

        setNotifications((prevNotifications) => [res, ...prevNotifications]);
        // console.log("After Sorting notifications : ", notifications);
      } else {
        setNotifications((prevNotifications) => [res, ...prevNotifications]);
      }

      // console.log("After Receiving from signal R: ", notifications);
    });

    return () => {
      // console.log("Disconnecting SignalR...");
      connection.stop();
    };
  }, [accessToken]);

  // Update notification read status
  const handleUpdateNotifReadStatus = async (notifId: number) => {
    // Only update status if notif is unread
    const notifToUpdate = notifications.find((notif) => notif.id == notifId);

    if (notifToUpdate != null && !notifToUpdate.isRead) {
      try {
        await updateNotifStatusMutation.mutateAsync(notifId);

        handleUpdateNotificationList(notifId);
        setIsOpen(false);
      } catch (error) {
        console.error("Failed to update notification read status", error);
      }
    } else {
      setIsOpen(false);
    }
  };

  // Mutation to call api
  const updateNotifStatusMutation = useMutation({
    mutationFn: _notificationService.updateNotificationReadStatus,
  });

  // Update a notif item's isRead status from the notif list ui
  const handleUpdateNotificationList = (notifId: number) => {
    console.log("Notif ID to update:", notifId);
    setNotifications((previousNotifications) =>
      previousNotifications.map((notif) =>
        notif.id == notifId ? { ...notif, isRead: true } : notif,
      ),
    );

    // Possible to invalidate queries here in the useQuery
    console.log("Updated Notifs: ", notifications);
  };

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="rounded-full text-muted-foreground relative"
        >
          <BellRing size={20} className="" />

          {/* Badge count */}
          {notifications.length > 0 && !notifications.some((n) => n.isRead) && (
            <Badge
              variant={"destructive"}
              className="text-[10px] md:text-xs px-[3px] py-[1px] absolute top-[-5px] right-[-3px]"
            >
              {notifications.filter((notif) => !notif.isRead).length}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        className="md:w-[450px] md:h-[calc(100vh-100px)] w-[350px] h-[calc(100vh-200px)]  rounded bg-background shadow-sm shadow-accent"
        align="end"
        side="bottom"
      >
        <div
          // className={`${isFullWidth ? "w-full" : "w-[45%]"} h-[calc(100vh-90px)]`}
          className={`${true ? "w-full" : "w-[45%]"} h-[calc(100vh-90px)]`}
        >
          <ScrollArea className="h-[calc(100vh-100px)]" viewportRef={null}>
            <CardHeader className="border-b border-border">
              <div className="flex justify-between items-center">
                <CardTitle className="text-xl">Notification</CardTitle>
                {/* {isFullWidth ? (
                      <Minimize2
                        size={18}
                        className="text-muted-foreground"
                        onClick={() => {
                          setIsFullWidth(false);
                        }}
                      />
                    ) : (
                      <Scaling
                        size={18}
                        className="text-muted-foreground"
                        onClick={() => {
                          setIsFullWidth(true);
                        }}
                      />
                    )} */}
              </div>
            </CardHeader>
            {/* <CardContent> */}
            <Tabs defaultValue="all" className="">
              <TabsList className="grid grid-cols-2 w-full rounded-none">
                <TabsTrigger value="all" className="relative">
                  All
                  {allNotifsCount != 0 && (
                    <Badge
                      variant={"destructive"}
                      className="absolute top-[-15px] right-[10px] px-1 "
                    >
                      {allNotifsCount}
                    </Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="applied-jobs" className="relative">
                  Applied Jobs
                  {updatedApplicationStatusCount != 0 && (
                    <Badge
                      variant={"destructive"}
                      className="absolute top-[-15px] right-[10px] px-1 "
                    >
                      {updatedApplicationStatusCount}
                    </Badge>
                  )}
                </TabsTrigger>
              </TabsList>
              <TabsContent value="all">
                <CardContent className="mt-4 space-y-4 p-0">
                  <ScrollArea
                    className="h-[calc(100vh-240px)] pr-2"
                    viewportRef={null}
                  >
                    {notifications.length != 0 ? (
                      notifications.map((notif, index) => (
                        <NotificationCard
                          key={index}
                          notification={notif}
                          onUpdateReadStatus={handleUpdateNotifReadStatus}
                        />
                      ))
                    ) : (
                      <div className="text-muted-foreground text-sm h-full flex justify-center items-center italic">
                        No new notifications
                      </div>
                    )}
                  </ScrollArea>
                </CardContent>
              </TabsContent>
              <TabsContent value="applied-jobs">
                <CardContent className="mt-4 space-y-4 p-0">
                  <ScrollArea
                    className="h-[calc(100vh-240px)] pr-2"
                    viewportRef={null}
                  >
                    {notifications.length != 0 &&
                    notifications.filter(
                      (notif) =>
                        notif.category === "Updated Application Status",
                    ).length != 0 ? (
                      notifications
                        .filter(
                          (notif) =>
                            notif.category === "Updated Application Status",
                        )
                        .map((notif, index) => (
                          <NotificationCard
                            key={index}
                            notification={notif}
                            onUpdateReadStatus={handleUpdateNotifReadStatus}
                          />
                        ))
                    ) : (
                      <div className="text-muted-foreground text-sm h-full flex justify-center items-center italic">
                        No new notifications
                      </div>
                    )}
                  </ScrollArea>
                </CardContent>
              </TabsContent>
            </Tabs>
          </ScrollArea>

          {/* </CardContent> */}
        </div>
        {/* </Card> */}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default Notification;
