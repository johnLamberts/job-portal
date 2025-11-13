import * as React from "react";
import {
  LifeBuoy,
  Send,
  BookText,
  Binoculars,
  MessageCircle,
  Package,
  LandPlot,
  LayoutDashboard,
  Video,
  ScrollText,
  Speech,
  ShoppingCart,
  Star,
  Megaphone,
} from "lucide-react";
import { NavMain } from "./nav-main";
import { NavUser } from "./nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { Link } from "react-router-dom";
//Added by Jason
import { useContext, useEffect, useRef, useState } from "react";
import { MembershipContext } from "../hooks/membershipContext";
import { notificationApiBaseUrl } from "@/services/axiosInstance";
import { suspendClientLogout } from "@/services/admin/hiringcompanies/hirincompanies-service";
import * as signalR from "@microsoft/signalr";
import { Skeleton } from "@/components/ui/skeleton";
const data = {
  user: {
    name: "Unverified",
    email: "m@example.com",
    avatar: "/avatars/shadcn.jpg",
  },
  navMain: [
    {
      title: "Dashboard",
      index: "Dashboard",
      url: "/client/dashboard",
      icon: LayoutDashboard,
    },
    {
      title: "Job Posting",
      url: "#",
      icon: BookText,
      items: [
        {
          title: "Create Job Posting",
          index: "CreateJob",
          url: "/client/create-job-posting",
        },
        {
          title: "Active Job Ad",
          index: "PostedJobs",
          url: "/client/posted-jobs",
        },
        {
          title: "Expired Job Ad",
          index: "PostedJobs",
          url: "/client/expired-jobs",
        },
      ],
    },
    {
      title: "Scout Applicant",
      url: "#",
      icon: Binoculars,
      items: [
        {
          title: "Scout Applicant",
          index: "ScoutApplicant",
          url: "/client/scout-applicants",
        },
        {
          title: "Scout History",
          index: "ScoutApplicant",
          url: "/client/scout-applicants/history",
        },
      ],
    },
    {
      title: "Banner Ads",
      index: "BannerAds",
      url: "/client/manage-banners",
      icon: ScrollText,
    },
    {
      title: "Video Ads",
      index: "VideoAds",
      url: "/client/manage-videos",
      icon: Video,
    },
    // {
    //   title: "Subscriptions",
    //   index: "Subscriptions",
    //   url: "/client/subscriptions",
    //   icon: MonitorCheck,
    // },
    // {
    //   title: "Profile",
    //   index: "MainAccount",
    //   url: "#",
    //   icon: UserRoundPen,
    //   isActive: true,
    //   items: [
    //     {
    //       title: "Main Account",
    //       index: "MainAccount",
    //       url: "/client/main-account",
    //     },
    //     {
    //       title: "Sub Account",
    //       index: "SubAccount",
    //       url: "/client/sub-accounts",
    //     },
    //     {
    //       title: "Reviews",
    //       index: "Reviews",
    //       url: "/client/reviews",
    //     },
    //   ],
    // },
    {
      title: "Messages",
      index: "Messages",
      url: "/client/messages",
      icon: MessageCircle,
    },
    {
      title: "Reviews",
      index: "Reviews",
      url: "/client/reviews",
      icon: Star,
    },
    {
      title: "Announcements",
      index: "Announcements",
      url: "/client/announcements",
      icon: Megaphone,
    },

    {
      title: "Advertising Credits",
      url: "#",
      icon: ShoppingCart,
      items: [
        {
          title: "Choose Your Plan",
          index: "BuyCredits",
          url: "/client/buy-credits",
          icon: LandPlot,
        },
        {
          title: "Credits & Membership",
          index: "Subscriptions",
          url: "/client/subscriptions",
        },
        {
          title: "Consumption History",
          index: "Subscriptions",
          url: "/client/subscriptions/credit-history",
          icon: Package,
        },

        // {
        //   title: "Shop Package",
        //   index: "ShopPackage",
        //   url: "/client/buy-package",
        //   icon: Package,
        // },
        {
          title: "Limited Time Offer!",
          index: "ShopPackage",
          url: "/client/campaign",
          icon: Speech,
        },
        // {
        //   title: "Single Purchase",
        //   index: "SinglePurchase",
        //   url: "/client/single-purchase",
        //   icon: ShoppingCart,
        // },
      ],
    },
  ],
  navSecondary: [
    {
      title: "Support",
      url: "#",
      icon: LifeBuoy,
    },
    {
      title: "Feedback",
      url: "#",
      icon: Send,
    },
  ],
};

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  // const [authorizedPagesServer, setAuthorizedPagesServer] = useState<IAuthorizedPages[]>([]);
  // useEffect(() => {
  //   reloadSidemenu.mutate();
  // }, []);
  // const reloadSidemenu = useMutation({
  //     mutationFn: _pageService.reloadPageModule,
  //     onSuccess: async (responseData) => {
  //       setAuthorizedPagesServer(responseData)
  //     },
  //     onError: (error: AxiosError<{ message: string }>) => {

  //     },
  //   });

  //Added by Jason
  const { membership, clientInfo, isLoading } = useContext(MembershipContext);

  console.log(
    "============================= This is app-side bar ============================="
  );

  console.log(clientInfo);
  console.log("membership", membership);
  // const currentUser = useSelector((state: RootState) => state.auth);
  // const profileInfoNeeded = ["companyLogoUrl", "companyName", "companyEmail"];

  // const {
  // data: clientInfo,
  // isLoading,
  // error,
  // } = useQuery({
  // queryKey: ["clientInfo"],
  // queryFn: () =>
  // _clientProfileService.getMainProfileDyanamically(profileInfoNeeded),
  // enabled: currentUser != undefined,
  // refetchOnWindowFocus: false,
  // });
  const accessToken = useSelector((state: RootState) => state.auth.accessToken);
  const connectionRef = useRef<signalR.HubConnection | null>(null);

  //   Subscribe to any UPDATE events in Applied Applicants
  useEffect(() => {
    if (!accessToken) return; // Don't connect if no access token
    if (connectionRef.current) return; // already connected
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
      .then(() => console.log("Connected to signal R! suspend-hub"))
      .catch((err: any) => console.error("SingalR Connection Error: ", err));

    connection.on("ReceiveClientStatusUpdate", (res) => {
      console.log("After Receiving    from signal R: ", res);

      if (res.isSuspended) {
        suspendClientLogout();
      }
    });

    return () => {
      console.log("Disconnecting SignalR...");
      connection.stop();
    };
  }, [accessToken]);

  const authorizedPages = useSelector(
    (state: RootState) => state.auth.authorizedPages
  );

  const filteredMenus = data.navMain.filter(
    (menuItem) =>
      authorizedPages.find(
        (authPage) =>
          authPage.pageIndex.trim() === menuItem.index ||
          menuItem.items?.find(
            (subMenu) => subMenu.index === authPage.pageIndex.trim()
          )
      ) != undefined
  );
  const filteredSubMenus = filteredMenus.map((filteredMenu) => {
    return {
      ...filteredMenu,
      items: filteredMenu.items?.filter((subMenu) =>
        authorizedPages.find(
          (authPage) => subMenu.index === authPage.pageIndex.trim()
        )
      ),
    };
  });
  // console.log(filteredSubMenus, "filteredSubMenus");

  const getMenuItems = () => {
    // if (currentUser.role == "Client") {
    //   return data.navMain;
    // } else {
    //   return filteredSubMenus;
    // }
    return data.navMain;
  };

  //Added by Jaspon
  const [openWelcome, setOpenWelcome] = useState(false);

  return (
    <Sidebar variant="sidebar" {...props} className="dark:bg-[#0f1115] border-r border-border">
      <SidebarHeader className="p-2 md:p-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <div className="flex flex-col gap-2">
              {isLoading ? (
                <Skeleton className="h-12 w-full bg-muted animate-pulse" />
              ) : (
                <>
                  <span className="font-semibold md:text-lg line-clamp-2">
                    {clientInfo?.companyName || "Company Name"}
                  </span>
                  {clientInfo?.companyForeignName && (
                    <span className="text-xs line-clamp-1">
                      ({clientInfo?.companyForeignName})
                    </span>
                  )}
                  <div className="mt-1">
                    {membership &&
                    membership !== "Undefined" &&
                    membership !== "No Membership" &&
                    membership !== "Be A Premium Member" ? (
                      <div className="flex gap-x-1">
                        {getMembershipBadge(membership)}
                      </div>
                    ) : (
                      <Link
                        to="/client/premium-membership"
                        className="text-xs underline text-muted-foreground hover:text-primary transition-colors"
                        onClick={() => setOpenWelcome(true)}
                      >
                        Be A Premium Member
                      </Link>
                    )}
                  </div>
                </>
              )}
            </div>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <NavMain items={data.navMain} />
      </SidebarContent>

      <SidebarFooter>
        <NavUser user={clientInfo} />
      </SidebarFooter>
    </Sidebar>
  );
}

export const getMembershipBadge = (membershipType: string) => {
  if (membershipType.toLowerCase() == "gold") {
    return (
      <div className="bg-yellow-400 text-neutral-800 px-3 py-1 rounded-xl uppercase">
        <p>Gold Member</p>
      </div>
    );
  }

  if (membershipType.toLowerCase() == "silver") {
    return (
      <div className="bg-gray-200 text-neutral-700 px-3 py-1 rounded-xl uppercase">
        <p>Silver Member</p>
      </div>
    );
  }

  if (membershipType.toLowerCase() == "bronze") {
    return (
      <div className="bg-amber-700 text-white px-3 py-1 rounded-xl uppercase">
        <p>Bronze Member</p>
      </div>
    );
  }
};
