import { CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { AppSidebar } from "@/client/shared/app-sidebar";

// import Header from "@/client/shared/Header";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { INotificationResponse } from "@/models/Notifications/INotificationResponse";
import NotificationCard from "./components/NotificationCard";
import { useMutation } from "@tanstack/react-query";
import { _notificationService } from "@/services/common/NotificationServices";
import { Badge } from "@/components/ui/badge";

type Props = {
  notifications: INotificationResponse[];
  onChangeCategory: (category: string) => void;
  onCloseNotifCard: () => void;
  onUpdateNotificationList: (notifId: number) => void;
};

const Notification = ({
  notifications,
  onChangeCategory,
  onCloseNotifCard,
  onUpdateNotificationList,
}: Props) => {
  const handleUpdateNotifReadStatus = async (notifId: number) => {
    // if notif id is null
    if (notifId == null) {
      onUpdateNotificationList(notifId);
      onCloseNotifCard();
    }

    // Only update status if notif is unread
    const notifToUpdate = notifications.find((notif) => notif.id == notifId);

    if (notifToUpdate != null && !notifToUpdate.isRead) {
      try {
        await updateNotifStatusMutation.mutateAsync(notifId);

        onUpdateNotificationList(notifId);
        onCloseNotifCard();
      } catch (error) {
        console.error("Failed to update notification read status", error);
      }
    } else {
      onCloseNotifCard();
    }
  };

  const updateNotifStatusMutation = useMutation({
    mutationFn: _notificationService.updateNotificationReadStatus,
  });



  const allNotifsCount = notifications.filter((notif) => !notif.isRead).length;
  const newApplicantNotifsCount = notifications.filter(
    (notif) => notif.category == "New Applicant" && !notif.isRead
  ).length;

  const jobAboutToExpiredCount = notifications.filter(
    (notif) => notif.category == "Job Expiry" && !notif.isRead
  ).length;

  const followUpsNotifCount = notifications.filter(
    (notif) => notif.category === "Follow-Up" && !notif.isRead
  ).length;

  const documentStatusNotifCount = notifications.filter(
    (notif) => notif.category === "Offered" && !notif.isRead
  ).length;

  return (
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
          <TabsList className="grid grid-cols-5 w-full rounded-none">
            <TabsTrigger
              value="all"
              onClick={() => onChangeCategory("All")}
              className="relative"
            >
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
            <TabsTrigger
              value="new-applicants"
              onClick={() => onChangeCategory("New Applicant")}
              className="relative"
            >
              Applicants
              {newApplicantNotifsCount != 0 && (
                <Badge
                  variant={"destructive"}
                  className="absolute top-[-15px] right-[10px] px-1 "
                >
                  {newApplicantNotifsCount}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger
              value="job-expiry"
              onClick={() => onChangeCategory("Job Expiry")}
              className="relative"
            >
              Job Expiry
              {jobAboutToExpiredCount != 0 && (
                <Badge
                  variant={"destructive"}
                  className="absolute top-[-15px] right-[10px] px-1 "
                >
                  {jobAboutToExpiredCount}
                </Badge>
              )}
            </TabsTrigger>
            {/* <TabsTrigger
              value="banner-expiry"
              onClick={() => onChangeCategory("Banner Expiry")}
              className="relative"
            >
              Banner Expiry
              {jobAboutToExpiredCount != 0 && (
                <Badge
                  variant={"destructive"}
                  className="absolute top-[-15px] right-[10px] px-1 "
                >
                  {jobAboutToExpiredCount}
                </Badge>
              )}
            </TabsTrigger> */}
            <TabsTrigger
              value="follow-up"
              onClick={() => onChangeCategory("Follow-Up")}
              className="relative"
            >
              Follow ups
              {followUpsNotifCount != 0 && (
                <Badge
                  variant={"destructive"}
                  className="absolute top-[-15px] right-[10px] px-1 "
                >
                  {followUpsNotifCount}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger
              value="verification"
              onClick={() => onChangeCategory("Offered")}
              className="relative"
            >
              Offered
              {documentStatusNotifCount != 0 && (
                <Badge
                  variant={"destructive"}
                  className="absolute top-[-15px] right-[10px] px-1 "
                >
                  {documentStatusNotifCount}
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
                {notifications.map((notif, index) => (
                  <NotificationCard
                    key={index}
                    notification={notif}
                    onUpdateReadStatus={handleUpdateNotifReadStatus}
                  />
                ))}
              </ScrollArea>
            </CardContent>
          </TabsContent>
          <TabsContent value="new-applicants">
            <ScrollArea
              className="h-[calc(100vh-240px)] pr-2"
              viewportRef={null}
            >
              {notifications.length != 0 &&
                notifications
                  .filter((notif) => notif.category === "New Applicant")
                  .map((notif, index) => (
                    <NotificationCard
                      key={index}
                      notification={notif}
                      onUpdateReadStatus={handleUpdateNotifReadStatus}
                    />
                  ))}
            </ScrollArea>
          </TabsContent>

          <TabsContent value="job-expiry">
            <ScrollArea
              className="h-[calc(100vh-240px)] pr-2"
              viewportRef={null}
            >
              {notifications
                .filter((notif) => notif.category === "Job Expiry")
                .map((notif, index) => (
                  <NotificationCard
                    key={index}
                    notification={notif}
                    onUpdateReadStatus={handleUpdateNotifReadStatus}
                  />
                ))}
            </ScrollArea>
          </TabsContent>

          <TabsContent value="follow-up">
            <ScrollArea
              className="h-[calc(100vh-240px)] pr-2"
              viewportRef={null}
            >
              {notifications.length != 0 &&
                notifications
                  .filter((notif) => notif.category === "Follow-Up")
                  .map((notif, index) => (
                    <NotificationCard
                      key={index}
                      notification={notif}
                      onUpdateReadStatus={handleUpdateNotifReadStatus}
                    />
                  ))}
            </ScrollArea>
          </TabsContent>

          <TabsContent value="verification">
            <ScrollArea
              className="h-[calc(100vh-240px)] pr-2"
              viewportRef={null}
            >
              {notifications.length != 0 &&
                notifications
           .filter(
                    (notif) =>
                      notif.category === "Document Status" ||
                      notif.category == "Offered"
                  )                  .map((notif, index) => (
                    <NotificationCard
                      key={index}
                      notification={notif}
                      onUpdateReadStatus={handleUpdateNotifReadStatus}
                    />
                  ))}
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </ScrollArea>

      {/* </CardContent> */}
    </div>
  );
};

export default Notification;
