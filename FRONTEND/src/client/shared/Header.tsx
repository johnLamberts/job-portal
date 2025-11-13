import React, { ReactNode, useEffect } from "react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { ModeToggle } from "@/components/ui/mode-toggle";

import { useState } from "react";

import { BellRing, ChevronDown, Languages } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

//Signal R
import Notification from "./Notification/Notification";
import { useDispatch, useSelector } from "react-redux";
import { INotificationResponse } from "@/models/Notifications/INotificationResponse";
import { RootState } from "@/redux/store";
import { Badge } from "@/components/ui/badge";
import { useEventStreamNotifications } from "../hooks/useEventStreamNotifications";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { _notificationService } from "@/services/common/NotificationServices";
import { useReactQuerySubscription } from "@/hooks/use-react-query-subscription";

import { setSiteLanguage } from "@/redux/slices/siteLanguageSlice";
import { CN, JP, KR, US } from "country-flag-icons/react/3x2";
import { PageLangSelector } from "@/applicants/shared/Header";

interface INotification {
  category: string;
  content: string;
  id: number;
  title: string;
  description: string;
  getTimeAgo: string;
  unread: string;
  date: string;
  url: string;
}

const languages = [
  { value: "en", text: "English", icon: US },
  { value: "ko", text: "Korean", icon: KR },
  { value: "zh-CN", text: "Chinese", icon: CN },
  { value: "ja", text: "Japanese", icon: JP },
];

// Define the props type if you want to customize it
interface HeaderProps {
  title?: string; // Optional title prop
}

//2025-02-17 : Armand : for notication
// const Header: React.FC<HeaderProps> = ({ title }) => {
//   return (
//     <header className="flex justify-between h-16 shrink-0 items-center gap-2 px-4 border-b border-border">
//       <div className="flex items-center gap-2">
//         <SidebarTrigger className="-ml-1" />
//         {title && <h1 className="text-xl font-bold">{title}</h1>}{" "}
//         {/* Optional title display */}
//       </div>
//       <div className="ml-auto">
//         <ModeToggle />
//       </div>
//     </header>
//   );
// };

const Header: React.FC<HeaderProps> = ({ title }) => {
  const [arr_arrnotifications, setarr_arrnotifications] = useState<
    INotification[]
  >([]);
  const [isNotifCardOpen, setIsNotifCardOpen] = useState(false);
  const [notifCount, setnotifCount] = useState(1);
  const [userToken, setuserToken] = useState(
    localStorage.getItem("accessToken")
  );

  const [isFullWidth, setIsFullWidth] = useState(true);

  const [notifications, setNotifications] = useState<INotificationResponse[]>(
    []
  );

  const [notificationCategory, setNotificationCategory] = useState("All");
  const queryClient = useQueryClient();
  const accessToken = useSelector((state: RootState) => state.auth.accessToken);
  const lang = useSelector((state: RootState) => state.siteLanguage);
  const dispatch = useDispatch();
  const googleTranslateElement = document.querySelector(
    ".goog-te-combo"
  ) as HTMLSelectElement;
  const [selectedLang, isSelectedLang] = useState<
    "en" | "ko" | "zh-CN" | "ja"
  >();
  // console.log("Access token for signal r:", accessToken);

  // Fetch notifications from db
  // const {
  //   data: fetchedNotifications,
  //   isLoading,
  //   error,
  // } = useQuery({
  //   queryFn: () => _notificationService.getClientNotifications(),
  //   queryKey: ["notifs"],
  //   enabled: accessToken != null,
  //   refetchInterval: 5000,
  //   // refetchOnWindowFocus: false,
  // });

  const { data: fetchedNotifications = [] } = useQuery<INotificationResponse[]>(
    {
      queryKey: ["notifs"],
      queryFn: () => _notificationService.getClientNotifications(),
      enabled: false,
      initialData: [],
    }
  );
  useEventStreamNotifications();

  // Set the notification state when the fetched notifications are retrieved
  useEffect(() => {
    if (fetchedNotifications != undefined) {
      setNotifications(fetchedNotifications);
    } else {
    }
  }, [fetchedNotifications]);

  // For subscribing to notification hub (real time)
  // useEffect(() => {
  //   if (!accessToken) return; // Don't connect if no access token

  //   const url = `${notificationApiBaseUrl}/chathub`;
  //   console.log("Url: ", url);
  //   const connection = new signalR.HubConnectionBuilder()
  //     .withUrl(`${notificationApiBaseUrl}/chathub`, {
  //       accessTokenFactory: () => accessToken || "",
  //     })
  //     .withAutomaticReconnect()
  //     .build();

  //   connection
  //     .start()
  //     .then(() => console.log("Connected to signal R!"))
  //     .catch((err: any) => console.error("SingalR Connection Error: ", err));

  //   connection.on("ReceiveNotification", (res: INotificationResponse) => {
  //     console.log(res);
  //     console.log("Current Notifications: ", notifications);
  //     if (res.groupId) {
  //       setNotifications((prevNotifications) => {
  //         return prevNotifications.filter((notif) => {
  //           if (
  //             !(notif.groupId == res.groupId && notif.category == res.category)
  //           ) {
  //             return notif;
  //           }
  //         });
  //       });

  //       // setNotifications((prevNotifications) =>
  //       //   prevNotifications.filter((notif) => {
  //       //     if (
  //       //       notif.groupId != res.groupId &&
  //       //       notif.category == res.category
  //       //     ) {
  //       //       return notif;
  //       //     }
  //       //   })
  //       // );
  //       // setNotifications((prevNotifications) => [res, ...prevNotifications]);
  //       setNotifications((prevNotifications) => {
  //         const updated = [res, ...prevNotifications];
  //         console.log("After Receiving from signal R: ", updated);
  //         return updated;
  //       });

  //       console.log("After Sorting notifications : ", notifications);
  //     } else {
  //       setNotifications((prevNotifications) => [res, ...prevNotifications]);
  //     }

  //     console.log("After Receiving from signal R: ", notifications);
  //   });

  //   return () => {
  //     console.log("Disconnecting SignalR...");
  //     connection.stop();
  //   };
  // }, [accessToken]);

  useReactQuerySubscription<INotificationResponse>({
    stateUpdate: (res) => {
      handleNewNotif(res);
    },
    methodName: "ReceiveNotification",
  });

  useReactQuerySubscription<INotificationResponse>({
    stateUpdate: (res) => {
      handleNewNotif(res);
    },
    methodName: "ReceiveClientNotification",
  });

  const handleNewNotif = (res: INotificationResponse) => {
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

      // setNotifications((prevNotifications) =>
      //   prevNotifications.filter((notif) => {
      //     if (
      //       notif.groupId != res.groupId &&
      //       notif.category == res.category
      //     ) {
      //       return notif;
      //     }
      //   })
      // );
      // setNotifications((prevNotifications) => [res, ...prevNotifications]);
      setNotifications((prevNotifications) => {
        const updated = [res, ...prevNotifications];
        console.log("After Receiving from signal R: ", updated);
        return updated;
      });

      console.log("After Sorting notifications : ", notifications);
    } else {
      setNotifications((prevNotifications) => [res, ...prevNotifications]);
      // queryClient.setQueryData(["notifs"], (prev: INotificationResponse[]) => {
      //   [res, ...prev];
      // });
    }
  };
  // const truncateText = (text, maxLength) => {
  //   if (text.length > maxLength) {
  //     return text.slice(0, maxLength) + "...";
  //   }
  //   return text;
  // };

  const notifCountUnread = () => {
    return 4;
  };

  // Update a notif item's isRead status from the notif list ui
  // const handleUpdateNotificationList = (notifId: number) => {
  //   setNotifications((previousNotifications) =>
  //     previousNotifications.map((notif) =>
  //       notif.id == notifId ? { ...notif, isRead: true } : notif
  //     )
  //   );

  //   // Possible to invalidate queries here in the useQuery
  //   console.log("Updated Notifs: ", notifications);
  // };
  const handleUpdateNotificationList = (notifId: number) => {
    setNotifications((prev) =>
      prev.map((notif) =>
        notif.id == notifId ? { ...notif, isRead: true } : notif
      )
    );
    // queryClient.setQueryData(["notifs"], (prev: INotificationResponse[] = []) =>
    //   prev.map((notif) =>
    //     notif.id === notifId ? { ...notif, isRead: true } : notif
    //   )
    // );
  };
  /*
  Example Trigger Notification
    let setNotif = [{
        "id": 1,
        "category": "Job Alertss",
        "title": "New Applicant for Your Job Posting!",
        "description": "An applicant has applied for your job.",
        "content": "You have a new applicant for the position of Software Engineer.",
        "getTimeAgo": "10 days ago",
        "unread": true,
        "date": "2024-01-10",
        "url": "https://example.com/job/applicant"
    }];
    const channelReceiver = "client";
    SignalRService.connectToUser("JoinPrivateMessage",channelReceiver);
    SignalRService.sendMessage("SendNotHeaderUser",channelReceiver,JSON.stringify(setNotif));
  */
  // useEffect(() => {
  //   SignalRService.startConnection("send-message");
  //   SignalRService.receiveNotHeader((newArr) => {
  //     const parsedData:INotification = JSON.parse(newArr);
  //     setarr_arrnotifications((prevNotifications) => [...prevNotifications, parsedData[0]]);
  //   });
  //   return () => {
  //     SignalRService.stopConnection();
  //   };
  // }, []);

  // const bellBadge = {
  //   marginLeft : "16px",
  //   marginTop: "-30px",
  // };

  // const openNotifContent = () => {
  //   setnotifCount(0)
  // }

  // useEffect(() => {
  //   reloadList.mutate("notificationheader-list");
  // }, [notifCount]);

  // const reloadList = useMutation({
  //   mutationFn: getNotificationHeaderClientList,
  //   onSuccess: (d) => {
  //     let _data = d.data;
  //     if(d.msg != undefined && d.msg != "") {
  //       // if(d.msg == "invalid") {
  //       //   _Message.requestInvalid(d.msg)
  //       // }else if(d.msg == "success"){
  //       //   _Message.requestSuccess(d.msg)
  //       // }
  //     }else {
  //       setarr_arrnotifications(d.data);
  //     }
  //   },
  //   onError: (error:object) => {
  //     console.error(error.status)
  //   },
  // });
  // useEffect(() => {

  // }, [notifCountUnread]);

  useEffect(() => {
    if (googleTranslateElement && selectedLang != undefined) {
      // Change the value of the dropdown in the Google Translate widget
      googleTranslateElement.value = lang.currentLang;
      googleTranslateElement.dispatchEvent(new Event("change"));
    }
    console.log(lang.currentLang);
  }, [lang.currentLang]);
  return (
    <header className="flex justify-between h-16 shrink-0 items-center gap-2 px-4 border-b border-border dark:bg-[#0f1115]">
      <div className="flex justify-between w-full max-w-100 gap-2">
        <SidebarTrigger className="ml-1" />

        <div className="flex items-center gap-x-4">
          <PageLangSelector
            lang={lang.currentLang}
            setLang={(e) => {
              isSelectedLang(e);
              dispatch(setSiteLanguage({ currentLang: e }));
            }}
          />
          <DropdownMenu
            open={isNotifCardOpen}
            onOpenChange={setIsNotifCardOpen}
          >
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="rounded-full text-muted-foreground relative"
              >
                <BellRing size={20} className="" />
                {notifications.filter((notif) => !notif.isRead).length > 0 ? (
                  <Badge
                    variant="destructive"
                    className="py-[1px] px-[4px] text-xs absolute top-[-5px] right-[-5px]"
                  >
                    {notifications.filter((notif) => !notif.isRead).length}
                  </Badge>
                ) : null}
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent
              className="w-[500px] rounded-lg bg-background shadow-sm shadow-accent"
              align="end"
              side="bottom"
            >
              <Notification
                notifications={notifications}
                // notifications={
                //   notificationCategory == "All"
                //     ? notifications
                //     : notifications.filter(
                //         (notif) => notif.category === notificationCategory
                //       )
                // }
                // onChangeCategory={setNotificationCategory}
                onChangeCategory={(val) => console.log("none")}
                onUpdateNotificationList={handleUpdateNotificationList}
                onCloseNotifCard={() => setIsNotifCardOpen(false)}
              />

              {/* <CardFooter>
              <Button className="w-full" variant="outline">
                View All Notifications
              </Button>
            </CardFooter> */}
              {/* </Card> */}
            </DropdownMenuContent>
          </DropdownMenu>
          <ModeToggle />
        </div>
      </div>
    </header>
  );
};

export default Header;
