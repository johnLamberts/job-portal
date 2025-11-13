import { CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { AppSidebar } from "@/client/shared/app-sidebar";

// import Header from "@/client/shared/Header";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { INotificationResponse } from "@/models/Notifications/INotificationResponse";
import NotificationCard from "./components/NotificationCard";

type Props = {
  notifications: INotificationResponse[];
  onChangeCategory: (category: string) => void;
};

const Notification = ({ notifications, onChangeCategory }: Props) => {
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
            <TabsTrigger value="all" onClick={() => onChangeCategory("All")}>
              All
            </TabsTrigger>
            <TabsTrigger
              value="new-applicants"
              onClick={() => onChangeCategory("New Applicant")}
            >
              Applicants
            </TabsTrigger>
            <TabsTrigger
              value="job-expiry"
              onClick={() => onChangeCategory("Job Expiry")}
            >
              Job Expiry
            </TabsTrigger>
            <TabsTrigger
              value="follow-up"
              onClick={() => onChangeCategory("Follow-Up")}
            >
              Follow ups
            </TabsTrigger>
            <TabsTrigger
              value="verification"
              onClick={() => onChangeCategory("Document Status")}
            >
              Offeredasdsad
            </TabsTrigger>
          </TabsList>
          <TabsContent value="all">
            <CardContent className="mt-4 space-y-4 p-0">
              <ScrollArea
                className="h-[calc(100vh-240px)] pr-2"
                viewportRef={null}
              >
                {notifications.map((notif, index) => (
                  <NotificationCard key={index} notification={notif} />
                ))}
              </ScrollArea>
            </CardContent>
          </TabsContent>
          <TabsContent value="new-applicants">
            <ScrollArea
              className="h-[calc(100vh-240px)] pr-2"
              viewportRef={null}
            >
              {notifications.length &&
                notifications
                  .filter((notif) => notif.category === "New Applicant")
                  .map((notif, index) => (
                    <NotificationCard key={index} notification={notif} />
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
                  <NotificationCard key={index} notification={notif} />
                ))}
            </ScrollArea>
          </TabsContent>

          <TabsContent value="follow-up">
            <ScrollArea
              className="h-[calc(100vh-240px)] pr-2"
              viewportRef={null}
            >
              {notifications.length &&
                notifications
                  .filter((notif) => notif.category === "Follow-Up")
                  .map((notif, index) => (
                    <NotificationCard key={index} notification={notif} />
                  ))}
            </ScrollArea>
          </TabsContent>

          <TabsContent value="verification">
            <ScrollArea
              className="h-[calc(100vh-240px)] pr-2"
              viewportRef={null}
            >
              {notifications.length &&
                notifications
                  .filter((notif) => notif.category === "Document Status")
                  .map((notif, index) => (
                    <NotificationCard key={index} notification={notif} />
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
